// ===== UTILS.JS =====
function fmtMoney(n){
  if(!n&&n!==0)return'0';
  return Math.round(n).toLocaleString('vi-VN');
}
function fmtNum(n,d=5){
  if(!n&&n!==0)return'0';
  return Number(n).toLocaleString('vi-VN',{minimumFractionDigits:d>2?2:d,maximumFractionDigits:d});
}
function today(){
  const d=new Date();
  return`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
}
function todayFull(){
  const d=new Date();
  return`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
}
function setEl(id,val){const e=document.getElementById(id);if(e)e.textContent=val;}
function getEl(id){return document.getElementById(id);}

function showToast(msg,type='info',duration=3500){
  const icons={success:'fa-check-circle',error:'fa-exclamation-circle',warning:'fa-exclamation-triangle',info:'fa-info-circle'};
  const t=document.createElement('div');
  t.className=`toast toast-${type}`;
  t.innerHTML=`<i class="fas ${icons[type]||icons.info}"></i><span>${msg}</span>`;
  document.getElementById('toastContainer').appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transform='translateX(20px)';t.style.transition='all .3s';setTimeout(()=>t.remove(),300);},duration);
}

function openModal(html){
  const c=document.getElementById('modalContainer');
  c.innerHTML=html;
  document.body.style.overflow='hidden';
}
function closeModal(){
  document.getElementById('modalContainer').innerHTML='';
  document.body.style.overflow='';
}

function parseNum(s){return parseFloat(String(s).replace(/\./g,'').replace(',','.'))||0;}

// ===== TRA CỨU MST — Gọi API thật với fallback =====
// Thứ tự ưu tiên: VietQR.io (chính thức, miễn phí) -> thongtindoanhnghiep.co -> Local DB
// Cả hai đều hỗ trợ CORS, gọi trực tiếp từ trình duyệt được.

var TAX_CODE_DB = {
  '0300100001': {name:'Công ty CP XYZ',                                 address:'12 Nguyễn Huệ, Q1, TP.HCM',                                phone:'028 3838 1234', legalRep:'Trần Văn B'},
  '0300200002': {name:'Công ty TNHH DEF',                               address:'45 Lê Lợi, Q1, TP.HCM',                                    phone:'028 3939 5678', legalRep:'Lê Thị C'},
  '0301683166': {name:'CÔNG TY TNHH MTV THƯƠNG MẠI THẢM MINH QUANG',   address:'466-470 Lý Thái Tổ, P.10, Q.10, TP.HCM',                   phone:'028 3812 3456', legalRep:'Nguyễn Minh'},
  '0300100006': {name:'CÔNG TY TNHH SẢN XUẤT VẢI PHƯỚC THÀNH',         address:'12 Nguyễn Văn Bảo, Gò Vấp, TP.HCM',                        phone:'028 3895 7890', legalRep:'Phước'},
  '0310123456': {name:'Công ty TNHH Văn phòng phẩm Minh Châu',         address:'56 Hoàng Diệu, Q4, TP.HCM',                                phone:'028 3777 8888', legalRep:'Châu'},
  '0506070809': {name:'Công ty CP Thiết bị Văn phòng Hà Nội',          address:'88 Trần Duy Hưng, Cầu Giấy, Hà Nội',                       phone:'024.7654.3210', legalRep:'Phạm Thị Dung'},
  '0123456789': {name:'Công ty TNHH ABC Việt Nam',                     address:'123 Đường ABC, P.Bến Nghé, Q.1, TP.HCM',                   phone:'028.1234.5678', legalRep:'Nguyễn Văn An'},
  '0102030405': {name:'Công ty TNHH MTV Vận tải Phương Nam',           address:'Lô A12, KCN Sóng Thần I, Dĩ An, Bình Dương',               phone:'0274.123.456',  legalRep:'Lê Hoàng Cường'},
  '0301234567': {name:'Công ty TNHH Thương mại và DV Sao Mai',         address:'45 Nguyễn Huệ, Quận 1, TP.HCM',                            phone:'028.3822.1234', legalRep:'Vũ Thị Mai'},
};

// Nguồn 1: VietQR.io (CORS-friendly, không cần API key)
async function _lookupVietQR(code){
  const ctrl = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(), 8000);
  try{
    const res = await fetch(`https://api.vietqr.io/v2/business/${encodeURIComponent(code)}`, {signal:ctrl.signal});
    if(!res.ok) return null;
    const j = await res.json();
    if(j && j.code === '00' && j.data){
      return {
        name: j.data.name || '',
        address: j.data.address || '',
        phone: j.data.phone || '',
        legalRep: j.data.legalRep || ''
      };
    }
    return null;
  }catch(e){ return null; }
  finally{ clearTimeout(timer); }
}

// Nguồn 2: thongtindoanhnghiep.co (có CORS, trả nhiều field hơn)
async function _lookupTTDN(code){
  const ctrl = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(), 8000);
  try{
    const res = await fetch(`https://thongtindoanhnghiep.co/api/company/${encodeURIComponent(code)}`, {signal:ctrl.signal});
    if(!res.ok) return null;
    const j = await res.json();
    if(j && (j.Title || j.TitleEn)){
      return {
        name: j.Title || j.TitleEn || '',
        address: j.Address || '',
        phone: j.Phone || '',
        legalRep: j.OwnerName || ''
      };
    }
    return null;
  }catch(e){ return null; }
  finally{ clearTimeout(timer); }
}

async function lookupTaxCode(taxCode){
  const code = (taxCode||'').trim();
  if(!code) return null;

  // 1) Local DB trước (instant cho các MST mẫu)
  if(TAX_CODE_DB[code]) return {...TAX_CODE_DB[code], _source:'local'};

  // Validate format
  if(!/^\d{10}(-\d{3})?$/.test(code)) return null;

  // 2) Gọi VietQR.io
  let info = await _lookupVietQR(code);
  if(info && info.name){ info._source = 'vietqr.io'; return info; }

  // 3) Fallback thongtindoanhnghiep.co
  info = await _lookupTTDN(code);
  if(info && info.name){ info._source = 'thongtindoanhnghiep.co'; return info; }

  // 4) Không có gì → null (caller sẽ thông báo "không tìm thấy")
  return null;
}

// Sinh mã đối tác kế tiếp dạng KL + số
function nextPartnerCode(){
  const codes=AppData.partners.map(p=>p.code).filter(c=>/^KL\d+$/.test(c));
  let max=572;
  codes.forEach(c=>{const n=parseInt(c.substring(2),10); if(n>max)max=n;});
  return 'KL'+(max+1);
}

// Helpers cho hệ thống tài khoản (cây phân cấp)
function getAccountByCode(code){ return AppData.accounts.find(a=>a.code===code); }
function getAccountLevel(account){
  let level=0, cur=account;
  while(cur && cur.parent){ level++; cur=getAccountByCode(cur.parent); }
  return level;
}
