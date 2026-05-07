// ===== ACCOUNTS — Hệ thống tài khoản theo TT133/2016/TT-BTC =====
function renderAccounts(){
  injectAccountsCSS();
  document.getElementById('pageContent').innerHTML = `
  <div class="page-inner">
    <div class="acc-banner">
      <div class="acc-banner-icon"><i class="fas fa-info-circle"></i></div>
      <div>
        <div style="font-weight:600;color:var(--primary)">Hệ thống tài khoản theo Thông tư 133/2016/TT-BTC</div>
        <div style="font-size:12.5px;color:var(--text-muted)">Áp dụng cho doanh nghiệp nhỏ và vừa. Tổng cộng <b>${AppData.accounts.length} tài khoản</b> tổng hợp & chi tiết.</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Danh mục tài khoản kế toán</span>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          <div class="misa-search" style="min-width:240px">
            <i class="fas fa-search"></i>
            <input id="accSearch" placeholder="Tìm theo mã/tên TK..." oninput="filterAccountsList()"/>
          </div>
          <select class="form-control" id="accFilterType" style="min-width:160px;padding:7px 10px;font-size:13.5px" onchange="filterAccountsList()">
            <option value="">Tất cả loại</option>
            <option value="asset">Tài sản</option>
            <option value="liability">Nợ phải trả</option>
            <option value="equity">Vốn chủ sở hữu</option>
            <option value="revenue">Doanh thu</option>
            <option value="expense">Chi phí</option>
            <option value="other">Khác</option>
          </select>
          <button class="btn btn-primary btn-sm" onclick="openAccModal(null)"><i class="fas fa-plus"></i> Thêm TK</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr>
            <th style="width:140px">Mã TK</th>
            <th>Tên tài khoản</th>
            <th style="width:160px">Loại</th>
            <th style="width:200px">Nhóm cha</th>
            <th class="num" style="width:200px">Số dư đầu kỳ</th>
            <th style="width:80px;text-align:center">Thao tác</th>
          </tr></thead>
          <tbody id="acc-tbody">${renderAccountsGrouped()}</tbody>
        </table>
      </div>
    </div>
  </div>`;
}

const ACC_GROUPS = {
  '1':'LOẠI 1 — TÀI SẢN NGẮN HẠN',
  '2':'LOẠI 2 — TÀI SẢN DÀI HẠN',
  '3':'LOẠI 3 — NỢ PHẢI TRẢ',
  '4':'LOẠI 4 — VỐN CHỦ SỞ HỮU',
  '5':'LOẠI 5 — DOANH THU',
  '6':'LOẠI 6 — CHI PHÍ SẢN XUẤT KINH DOANH',
  '7':'LOẠI 7 — THU NHẬP KHÁC',
  '8':'LOẠI 8 — CHI PHÍ KHÁC',
  '9':'LOẠI 9 — XÁC ĐỊNH KẾT QUẢ KINH DOANH',
};
const TYPE_LABEL = {asset:'Tài sản',liability:'Nợ phải trả',equity:'Vốn chủ sở hữu',revenue:'Doanh thu',expense:'Chi phí',other:'Khác'};
const TYPE_BADGE = {asset:'badge-info',liability:'badge-warning',equity:'badge-success',revenue:'badge-success',expense:'badge-danger',other:'badge-gray'};

function renderAccountsGrouped(){
  let html='';
  Object.keys(ACC_GROUPS).forEach(g=>{
    const list = AppData.accounts.filter(a=>a.code.startsWith(g));
    if(!list.length) return;
    html += `<tr class="acc-group-row"><td colspan="6">${ACC_GROUPS[g]}</td></tr>`;
    list.forEach(a=>{ html += renderAccountRow(a); });
  });
  return html;
}

function renderAccountRow(a){
  const lvl = getAccountLevel(a);
  return `<tr>
    <td class="acc-code level-${lvl}">${a.code}</td>
    <td>${a.name}</td>
    <td><span class="badge-pill ${TYPE_BADGE[a.type]||'badge-gray'}">${TYPE_LABEL[a.type]||a.type}</span></td>
    <td style="font-size:12px;color:var(--text-muted)">${a.parent||'—'}</td>
    <td class="num" style="font-weight:${a.balance?'600':'400'};color:${a.balance>=0?'var(--success)':'var(--danger)'}">${a.balance?fmtMoney(Math.abs(a.balance)):'—'}</td>
    <td style="text-align:center"><button class="act-btn" onclick="openAccModal('${a.code}')"><i class="fas fa-edit"></i></button></td>
  </tr>`;
}

function filterAccountsList(){
  const q = (getEl('accSearch')?.value || '').toLowerCase();
  const type = getEl('accFilterType')?.value || '';
  const tbody = document.getElementById('acc-tbody');
  if(!q && !type){ tbody.innerHTML = renderAccountsGrouped(); return; }
  const list = AppData.accounts.filter(a=>{
    const okQ = !q || a.code.toLowerCase().includes(q) || a.name.toLowerCase().includes(q);
    const okT = !type || a.type===type;
    return okQ && okT;
  });
  tbody.innerHTML = list.map(renderAccountRow).join('') || `<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--text-muted)">Không tìm thấy tài khoản</td></tr>`;
}

function openAccModal(code){
  const a = code ? AppData.accounts.find(x=>x.code===code) : null;
  openModal(`
  <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-header">
        <h3>${a?'Chỉnh sửa tài khoản':'Thêm tài khoản mới'}</h3>
        <button class="modal-close" onclick="closeModal()">×</button>
      </div>
      <div class="modal-body">
        <div class="form-row col-2">
          <div><label class="form-label">Mã tài khoản</label><input class="form-control" id="ac-code" value="${a?a.code:''}"/></div>
          <div><label class="form-label">Loại</label>
            <select class="form-control" id="ac-type">
              <option value="asset"     ${!a||a.type==='asset'    ?'selected':''}>Tài sản</option>
              <option value="liability" ${a&&a.type==='liability' ?'selected':''}>Nợ phải trả</option>
              <option value="equity"    ${a&&a.type==='equity'    ?'selected':''}>Vốn chủ sở hữu</option>
              <option value="revenue"   ${a&&a.type==='revenue'   ?'selected':''}>Doanh thu</option>
              <option value="expense"   ${a&&a.type==='expense'   ?'selected':''}>Chi phí</option>
              <option value="other"     ${a&&a.type==='other'     ?'selected':''}>Khác</option>
            </select>
          </div>
        </div>
        <div class="form-row"><label class="form-label">Tên tài khoản</label><input class="form-control" id="ac-name" value="${a?a.name:''}"/></div>
        <div class="form-row col-2">
          <div><label class="form-label">TK cha</label><input class="form-control" id="ac-parent" value="${a?(a.parent||''):''}" placeholder="Để trống nếu là TK cấp 1"/></div>
          <div><label class="form-label">Số dư đầu kỳ</label><input class="form-control" id="ac-bal" type="number" value="${a?a.balance:0}"/></div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-light" onclick="closeModal()">Hủy</button>
        <button class="btn btn-primary" onclick="saveAcc('${code||''}')"><i class="fas fa-save"></i> Lưu</button>
      </div>
    </div>
  </div>`);
}

function saveAcc(code){
  const obj = {
    code: getEl('ac-code').value.trim(),
    name: getEl('ac-name').value.trim(),
    type: getEl('ac-type').value,
    parent: getEl('ac-parent').value.trim() || null,
    balance: parseFloat(getEl('ac-bal').value)||0,
  };
  if(!obj.code || !obj.name){ showToast('Vui lòng nhập Mã và Tên TK','warning'); return; }
  if(code){
    const i = AppData.accounts.findIndex(a=>a.code===code);
    if(i>=0) AppData.accounts[i] = obj;
  }else{
    if(AppData.accounts.some(a=>a.code===obj.code)){ showToast('Mã TK đã tồn tại','error'); return; }
    AppData.accounts.push(obj);
  }
  closeModal();
  renderAccounts();
  showToast('Lưu thành công','success');
}

function injectAccountsCSS(){
  if(document.getElementById('accounts-css')) return;
  const css = document.createElement('style');
  css.id = 'accounts-css';
  css.textContent = `
  .acc-banner{display:flex;gap:14px;align-items:center;padding:14px 18px;background:var(--primary-light);border:1px solid #c8d9f5;border-left:4px solid var(--primary);border-radius:var(--radius);margin-bottom:16px}
  .acc-banner-icon{width:40px;height:40px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--primary);font-size:18px;flex-shrink:0}
  .acc-group-row td{background:var(--bg);font-weight:700;color:var(--text);font-size:12px;letter-spacing:.4px;padding:10px 14px}
  .acc-code{font-weight:700;color:var(--primary);font-family:'Plus Jakarta Sans',sans-serif}
  .acc-code.level-0{padding-left:14px}
  .acc-code.level-1{padding-left:32px;color:#3b82f6}
  .acc-code.level-2{padding-left:50px;color:#6b7a8d;font-weight:600}
  .acc-code.level-3{padding-left:68px;color:#94a3b8;font-weight:500}
  `;
  document.head.appendChild(css);
}
