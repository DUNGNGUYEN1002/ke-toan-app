// ===== PARTNERS — Khách hàng / Nhà cung cấp hợp nhất =====
// Mỗi đối tác có 2 cờ: isCustomer + isSupplier.
// Tích cả 2 -> đối tác vừa là KH vừa là NCC, có nút bù trừ công nợ.

let _partnerFilter = 'all'; // all | customer | supplier | dual

function renderPartners(){
  const allCount   = AppData.partners.length;
  const cusCount   = getCustomers().length;
  const supCount   = getSuppliers().length;
  const dualCount  = getDualPartners().length;

  document.getElementById('pageContent').innerHTML = `
  <div class="page-inner">
    <div class="card">
      <div class="card-header" style="border-bottom:none;padding-bottom:0">
        <span class="card-title">Danh sách đối tác</span>
        <button class="btn btn-primary btn-sm" onclick="openPartnerModal(null)"><i class="fas fa-plus"></i> Thêm đối tác</button>
      </div>
      <div class="pt-tabs">
        <button class="pt-tab ${_partnerFilter==='all'?'active':''}"      onclick="setPartnerFilter('all')"><i class="fas fa-users"></i> Tất cả <span class="pt-count">${allCount}</span></button>
        <button class="pt-tab ${_partnerFilter==='customer'?'active':''}" onclick="setPartnerFilter('customer')"><i class="fas fa-user-tie"></i> Khách hàng <span class="pt-count">${cusCount}</span></button>
        <button class="pt-tab ${_partnerFilter==='supplier'?'active':''}" onclick="setPartnerFilter('supplier')"><i class="fas fa-truck"></i> Nhà cung cấp <span class="pt-count">${supCount}</span></button>
        <button class="pt-tab ${_partnerFilter==='dual'?'active':''}"     onclick="setPartnerFilter('dual')"><i class="fas fa-arrows-left-right"></i> KH + NCC (bù trừ) <span class="pt-count">${dualCount}</span></button>
      </div>
      <div class="card-body" style="padding:14px 18px;border-top:1px solid var(--border-light);display:flex;justify-content:space-between;align-items:center">
        <div class="misa-search" style="min-width:280px">
          <i class="fas fa-search"></i>
          <input id="partnerSearch" placeholder="Tìm theo MST, mã, tên, SĐT..." oninput="filterPartners(this.value)"/>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr>
            <th>Mã</th>
            <th>MST</th>
            <th>Tên đối tác</th>
            <th>Điện thoại</th>
            <th style="text-align:center">Vai trò</th>
            <th class="num">Phải thu</th>
            <th class="num">Phải trả</th>
            <th class="num">Công nợ ròng</th>
            <th style="width:140px;text-align:center">Thao tác</th>
          </tr></thead>
          <tbody id="partners-tbody">${renderPartnerRows(getFilteredPartners())}</tbody>
        </table>
      </div>
    </div>
  </div>`;

  // Inject CSS đặc thù 1 lần
  injectPartnersCSS();
}

function setPartnerFilter(f){ _partnerFilter=f; renderPartners(); }

function getFilteredPartners(){
  if(_partnerFilter==='customer') return getCustomers();
  if(_partnerFilter==='supplier') return getSuppliers();
  if(_partnerFilter==='dual')     return getDualPartners();
  return AppData.partners;
}

function renderPartnerRows(list){
  if(!list.length){
    return `<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--text-muted)">
      <i class="fas fa-inbox" style="font-size:32px;display:block;margin-bottom:8px;opacity:.3"></i>
      Không có đối tác nào
    </td></tr>`;
  }
  return list.map(p=>{
    let role='';
    if(p.isCustomer && p.isSupplier) role='<span class="badge-pill pt-badge-both">KH + NCC</span>';
    else if(p.isCustomer)            role='<span class="badge-pill badge-info">Khách hàng</span>';
    else if(p.isSupplier)            role='<span class="badge-pill badge-warning">Nhà cung cấp</span>';

    const r=p.receivable||0, pay=p.payable||0, net=r-pay;
    const netColor = net>0?'var(--success)':(net<0?'var(--danger)':'var(--text-muted)');
    const netLabel = net>0?'Phải thu':(net<0?'Phải trả':'Cân bằng');
    const isDual = p.isCustomer && p.isSupplier;

    return `<tr>
      <td style="font-weight:700;color:var(--primary)">${p.code}</td>
      <td>${p.taxCode||'—'}</td>
      <td style="font-weight:500">
        ${p.name}
        ${p.note?`<div style="font-size:11px;color:var(--text-muted);margin-top:2px">${p.note}</div>`:''}
      </td>
      <td>${p.phone||'—'}</td>
      <td style="text-align:center">${role}</td>
      <td class="num" style="color:${r>0?'var(--success)':'var(--text-muted)'}">${r>0?fmtMoney(r):'—'}</td>
      <td class="num" style="color:${pay>0?'var(--danger)':'var(--text-muted)'}">${pay>0?fmtMoney(pay):'—'}</td>
      <td class="num">
        <div style="font-weight:600;color:${netColor}">${fmtMoney(Math.abs(net))}</div>
        <div style="font-size:11px;color:var(--text-muted)">${netLabel}</div>
      </td>
      <td style="text-align:center;white-space:nowrap">
        ${isDual?`<button class="act-btn act-clear" onclick="clearDebt('${p.id}')" title="Bù trừ công nợ"><i class="fas fa-arrows-rotate"></i></button>`:''}
        <button class="act-btn" onclick="openPartnerModal('${p.id}')" title="Sửa"><i class="fas fa-edit"></i></button>
        <button class="act-btn" onclick="CloneModule.showMenu(event,'partner','${p.id}')" title="Nhân bản" style="color:#9b59b6"><i class="fas fa-copy"></i></button>
        <button class="act-btn danger" onclick="deletePartner('${p.id}')" title="Xóa"><i class="fas fa-trash"></i></button>
      </td>
    </tr>`;
  }).join('');
}

function filterPartners(q){
  q=(q||'').toLowerCase();
  const list=getFilteredPartners().filter(p=>
    (p.code||'').toLowerCase().includes(q) ||
    (p.taxCode||'').toLowerCase().includes(q) ||
    (p.name||'').toLowerCase().includes(q) ||
    (p.phone||'').toLowerCase().includes(q)
  );
  const tb=document.getElementById('partners-tbody');
  if(tb) tb.innerHTML=renderPartnerRows(list);
}

function deletePartner(id){
  if(!confirm('Xóa đối tác này?')) return;
  AppData.partners=AppData.partners.filter(p=>p.id!==id);
  renderPartners();
  showToast('Đã xóa','success');
}

// ============================================================
// MODAL THÊM/SỬA ĐỐI TÁC — giao diện như ảnh user gửi
// ============================================================
function openPartnerModal(id){
  const p = id ? AppData.partners.find(x=>x.id===id) : null;
  const isEdit = !!p;
  const d = p || {
    id:null, code:nextPartnerCode(), type:'organization',
    taxCode:'', businessRegNo:'', name:'', phone:'', website:'', address:'',
    group:'', saleStaff:'', isInternal:false,
    isCustomer:true, isSupplier:false,
    contactTitle:'', contactName:'', contactEmail:'', contactPhone:'',
    invoiceName:'', invoiceEmail:'', invoicePhone:'',
    legalRep:'',
    bankAcc:'', bankName:'', bankBranch:'',
    payTerm:30, creditLimit:0,
    shipAddress:'', note:'', receivable:0, payable:0
  };

  openModal(`
  <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal pt-modal">
      <div class="modal-header pt-modal-header">
        <h3 style="flex-shrink:0">Thông tin khách hàng</h3>
        <div class="pt-header-row">
          <label class="pt-radio"><input type="radio" name="pType" value="organization" ${d.type==='organization'?'checked':''}/> Tổ chức</label>
          <label class="pt-radio"><input type="radio" name="pType" value="individual"   ${d.type==='individual'?'checked':''}/> Cá nhân</label>
          <label class="pt-check"><input type="checkbox" id="pIsSupplier" ${d.isSupplier?'checked':''}/> Là nhà cung cấp</label>
          <label class="pt-check"><input type="checkbox" id="pIsCustomer" ${d.isCustomer?'checked':''}/> Là khách hàng</label>
          <button class="modal-close" onclick="closeModal()">×</button>
        </div>
      </div>

      <div class="modal-body">
        <!-- Hàng 1: MST / ĐVQHNS / Mã KH / Điện thoại -->
        <div class="pt-row pt-row-4">
          <div class="pt-field">
            <label>Mã số thuế / CCCD chủ hộ</label>
            <div class="pt-input-icon">
              <input id="pTaxCode" value="${d.taxCode}" placeholder="Nhập MST..."/>
              <button class="pt-icon-btn" onclick="onLookupTaxCode()" title="Tra cứu thông tin từ MST"><i class="fas fa-search"></i></button>
            </div>
          </div>
          <div class="pt-field">
            <label>Mã số ĐVQHNS</label>
            <input id="pBusinessRegNo" value="${d.businessRegNo}"/>
          </div>
          <div class="pt-field">
            <label>Mã khách hàng <span class="pt-req">*</span></label>
            <input id="pCode" value="${d.code}"/>
          </div>
          <div class="pt-field">
            <label>Điện thoại</label>
            <input id="pPhone" value="${d.phone}"/>
          </div>
        </div>

        <!-- Hàng 2: Tên KH / Website -->
        <div class="pt-row pt-row-2">
          <div class="pt-field">
            <label>Tên khách hàng <span class="pt-req">*</span></label>
            <input id="pName" value="${d.name.replace(/"/g,'&quot;')}"/>
          </div>
          <div class="pt-field">
            <label>Website</label>
            <input id="pWebsite" value="${d.website}"/>
          </div>
        </div>

        <!-- Hàng 3: Địa chỉ / Nhóm KH + NV BH + Nội bộ -->
        <div class="pt-row pt-row-2">
          <div class="pt-field">
            <label>Địa chỉ</label>
            <textarea id="pAddress" rows="3" placeholder="VD: Số 82 Duy Tân, Dịch Vọng Hậu, Cầu Giấy, Hà Nội">${d.address}</textarea>
          </div>
          <div>
            <div class="pt-field">
              <label>Nhóm khách hàng</label>
              <input id="pGroup" value="${d.group}" placeholder="VD: KH thân thiết"/>
            </div>
            <div class="pt-field" style="margin-top:8px">
              <label>Nhân viên bán hàng</label>
              <input id="pSaleStaff" value="${d.saleStaff}"/>
            </div>
            <label class="pt-check" style="margin-top:8px">
              <input type="checkbox" id="pIsInternal" ${d.isInternal?'checked':''}/> Là Đối tượng nội bộ
            </label>
          </div>
        </div>

        <!-- Tabs -->
        <div class="pt-tabs2">
          <button class="pt-tab2 active" data-tab="t-contact"  onclick="switchPartnerTab(event,'t-contact')">Thông tin liên hệ</button>
          <button class="pt-tab2"        data-tab="t-payment"  onclick="switchPartnerTab(event,'t-payment')">Điều khoản thanh toán</button>
          <button class="pt-tab2"        data-tab="t-bank"     onclick="switchPartnerTab(event,'t-bank')">Tài khoản ngân hàng</button>
          <button class="pt-tab2"        data-tab="t-ship"     onclick="switchPartnerTab(event,'t-ship')">Địa chỉ khác</button>
          <button class="pt-tab2"        data-tab="t-note"     onclick="switchPartnerTab(event,'t-note')">Ghi chú</button>
          <button class="pt-tab2"        data-tab="t-extra"    onclick="switchPartnerTab(event,'t-extra')">Thông tin bổ sung</button>
        </div>

        <div class="pt-tab-pane active" id="t-contact">
          <div class="pt-row pt-row-2">
            <div>
              <div style="font-weight:600;font-size:13px;margin-bottom:8px">Người liên hệ</div>
              <div class="pt-row-inline">
                <select id="pcTitle" style="max-width:90px">
                  <option value="">Xưng hô</option>
                  <option value="Anh" ${d.contactTitle==='Anh'?'selected':''}>Anh</option>
                  <option value="Chị" ${d.contactTitle==='Chị'?'selected':''}>Chị</option>
                  <option value="Ông" ${d.contactTitle==='Ông'?'selected':''}>Ông</option>
                  <option value="Bà" ${d.contactTitle==='Bà'?'selected':''}>Bà</option>
                </select>
                <input id="pcName" placeholder="Họ và tên" value="${d.contactName}"/>
              </div>
              <input id="pcEmail" placeholder="Email" value="${d.contactEmail}" style="margin-top:8px"/>
              <input id="pcPhone" placeholder="Số điện thoại" value="${d.contactPhone}" style="margin-top:8px"/>
            </div>
            <div>
              <div style="font-weight:600;font-size:13px;margin-bottom:8px">Người nhận hóa đơn điện tử</div>
              <input id="picName" placeholder="Họ và tên" value="${d.invoiceName}"/>
              <input id="picEmail" placeholder='Email (Ngăn cách nhiều email bởi dấu chấm phẩy ";")' value="${d.invoiceEmail}" style="margin-top:8px"/>
              <input id="picPhone" placeholder="Số điện thoại" value="${d.invoicePhone}" style="margin-top:8px"/>
            </div>
          </div>
          <div class="pt-field" style="margin-top:12px">
            <label>Đại diện theo PL</label>
            <input id="pLegalRep" value="${d.legalRep}" placeholder="Đại diện theo PL"/>
          </div>
        </div>

        <div class="pt-tab-pane" id="t-payment">
          <div class="pt-row pt-row-2">
            <div class="pt-field">
              <label>Hạn thanh toán (ngày)</label>
              <input id="pPayTerm" type="number" value="${d.payTerm||0}" min="0"/>
            </div>
            <div class="pt-field">
              <label>Hạn mức công nợ</label>
              <input id="pCreditLimit" type="number" value="${d.creditLimit||0}"/>
            </div>
          </div>
        </div>

        <div class="pt-tab-pane" id="t-bank">
          <div class="pt-row pt-row-3">
            <div class="pt-field"><label>Số TK ngân hàng</label><input id="pBankAcc" value="${d.bankAcc||''}"/></div>
            <div class="pt-field"><label>Tên ngân hàng</label><input id="pBankName" value="${d.bankName||''}"/></div>
            <div class="pt-field"><label>Chi nhánh</label><input id="pBankBranch" value="${d.bankBranch||''}"/></div>
          </div>
        </div>

        <div class="pt-tab-pane" id="t-ship">
          <div class="pt-field">
            <label>Địa chỉ giao hàng</label>
            <textarea id="pShipAddress" rows="3">${d.shipAddress||''}</textarea>
          </div>
        </div>

        <div class="pt-tab-pane" id="t-note">
          <div class="pt-field">
            <label>Ghi chú</label>
            <textarea id="pNote" rows="4" placeholder="Ghi chú thêm">${d.note||''}</textarea>
          </div>
        </div>

        <div class="pt-tab-pane" id="t-extra">
          <div class="pt-row pt-row-2">
            <div class="pt-field">
              <label>Số dư phải thu đầu kỳ</label>
              <input id="pReceivable" type="number" value="${d.receivable||0}"/>
            </div>
            <div class="pt-field">
              <label>Số dư phải trả đầu kỳ</label>
              <input id="pPayable" type="number" value="${d.payable||0}"/>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-light" onclick="closeModal()">Hủy</button>
        ${!isEdit?`<button class="btn btn-outline" onclick="savePartner(true)"><i class="fas fa-plus"></i> Cất và Thêm</button>`:''}
        <button class="btn btn-primary" onclick="savePartner(false${isEdit?`,'${d.id}'`:''})">
          <i class="fas fa-save"></i> ${isEdit?'Cập nhật':'Cất'}
        </button>
      </div>
    </div>
  </div>`);
}

function switchPartnerTab(ev, tabId){
  document.querySelectorAll('.pt-tab-pane').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.pt-tab2').forEach(t=>t.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  ev.currentTarget.classList.add('active');
}

// ===== Tra cứu MST =====
async function onLookupTaxCode(){
  const input = document.getElementById('pTaxCode');
  const code = (input.value||'').trim();
  if(!code){ showToast('Vui lòng nhập MST trước khi tra cứu','warning'); return; }

  const btn = input.parentElement.querySelector('.pt-icon-btn');
  const origHtml = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
  btn.disabled = true;

  try{
    const info = await lookupTaxCode(code);
    if(!info){
      showToast('Không tìm thấy thông tin doanh nghiệp với MST này. Kiểm tra lại MST hoặc nhập thủ công.','error');
      return;
    }
    if(info.name)    getEl('pName').value = info.name;
    if(info.address) getEl('pAddress').value = info.address;
    if(info.phone && !getEl('pPhone').value) getEl('pPhone').value = info.phone;
    if(info.legalRep) getEl('pLegalRep').value = info.legalRep;
    const src = info._source==='local' ? 'dữ liệu mẫu' : (info._source||'API');
    showToast(`Đã tải thông tin từ ${src}`,'success');
  }catch(e){
    showToast('Lỗi tra cứu (kiểm tra kết nối mạng)','error');
  }finally{
    btn.innerHTML = origHtml;
    btn.disabled = false;
  }
}

// ===== Lưu đối tác =====
function savePartner(addAnother=false, editId=null){
  const isCustomer = getEl('pIsCustomer').checked;
  const isSupplier = getEl('pIsSupplier').checked;
  if(!isCustomer && !isSupplier){
    showToast('Phải chọn ít nhất 1 vai trò: Khách hàng hoặc Nhà cung cấp','warning');
    return;
  }

  const code = getEl('pCode').value.trim();
  const name = getEl('pName').value.trim();
  if(!code || !name){
    showToast('Vui lòng nhập Mã và Tên đối tác','warning');
    return;
  }

  const obj = {
    id: editId || ('PT'+Date.now()),
    code,
    type: document.querySelector('input[name="pType"]:checked')?.value || 'organization',
    taxCode: getEl('pTaxCode').value.trim(),
    businessRegNo: getEl('pBusinessRegNo').value.trim(),
    name,
    phone: getEl('pPhone').value.trim(),
    website: getEl('pWebsite').value.trim(),
    address: getEl('pAddress').value.trim(),
    group: getEl('pGroup').value.trim(),
    saleStaff: getEl('pSaleStaff').value.trim(),
    isInternal: getEl('pIsInternal').checked,
    isCustomer, isSupplier,
    contactTitle: getEl('pcTitle')?.value || '',
    contactName:  getEl('pcName')?.value.trim() || '',
    contactEmail: getEl('pcEmail')?.value.trim() || '',
    contactPhone: getEl('pcPhone')?.value.trim() || '',
    invoiceName:  getEl('picName')?.value.trim() || '',
    invoiceEmail: getEl('picEmail')?.value.trim() || '',
    invoicePhone: getEl('picPhone')?.value.trim() || '',
    legalRep: getEl('pLegalRep')?.value.trim() || '',
    bankAcc: getEl('pBankAcc')?.value.trim() || '',
    bankName: getEl('pBankName')?.value.trim() || '',
    bankBranch: getEl('pBankBranch')?.value.trim() || '',
    payTerm: parseFloat(getEl('pPayTerm')?.value)||0,
    creditLimit: parseFloat(getEl('pCreditLimit')?.value)||0,
    shipAddress: getEl('pShipAddress')?.value.trim() || '',
    note: getEl('pNote')?.value.trim() || '',
    receivable: parseFloat(getEl('pReceivable')?.value)||0,
    payable: parseFloat(getEl('pPayable')?.value)||0,
  };

  if(editId){
    const i = AppData.partners.findIndex(p=>p.id===editId);
    if(i>=0) AppData.partners[i] = obj;
    closeModal();
    renderPartners();
    showToast('Đã cập nhật đối tác','success');
  }else{
    AppData.partners.push(obj);
    closeModal();
    showToast('Đã thêm đối tác','success');
    if(addAnother){
      setTimeout(()=>openPartnerModal(null),150);
    }else{
      renderPartners();
    }
  }
}

// ============================================================
// BÙ TRỪ CÔNG NỢ - cho đối tác vừa là KH vừa là NCC
// ============================================================
function clearDebt(partnerId){
  const p = AppData.partners.find(x=>x.id===partnerId);
  if(!p || !(p.isCustomer && p.isSupplier)) return;

  const r = p.receivable||0, pay = p.payable||0;
  const offset = Math.min(r, pay);
  if(offset<=0){ showToast('Không có công nợ để bù trừ','info'); return; }

  openModal(`
  <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal">
      <div class="modal-header">
        <h3><i class="fas fa-arrows-rotate" style="color:var(--primary)"></i> Bù trừ công nợ</h3>
        <button class="modal-close" onclick="closeModal()">×</button>
      </div>
      <div class="modal-body">
        <div style="background:var(--bg);padding:12px 14px;border-radius:6px;margin-bottom:14px">
          <div style="font-weight:600">${p.name}</div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px">MST: ${p.taxCode||'—'} | Mã: ${p.code}</div>
        </div>
        <table class="data-table" style="margin-bottom:14px">
          <tr><td>Phải thu (TK 131)</td><td class="num" style="color:var(--success);font-weight:600">${fmtMoney(r)}</td></tr>
          <tr><td>Phải trả (TK 331)</td><td class="num" style="color:var(--danger);font-weight:600">${fmtMoney(pay)}</td></tr>
          <tr style="background:var(--primary-light)"><td><b>Số tiền bù trừ</b></td><td class="num" style="color:var(--primary);font-weight:700;font-size:15px">${fmtMoney(offset)}</td></tr>
        </table>
        <div style="background:var(--primary-light);padding:10px 12px;border-radius:6px;font-family:monospace;font-size:13px;margin-bottom:14px">
          <b>Bút toán:</b> Nợ TK 331 / Có TK 131 = <b>${fmtMoney(offset)}</b>
        </div>
        <div class="form-row">
          <label class="form-label">Ngày bù trừ</label>
          <input class="form-control" id="clearDate" value="${today()}"/>
        </div>
        <div class="form-row">
          <label class="form-label">Diễn giải</label>
          <input class="form-control" id="clearDesc" value="Bù trừ công nợ ${p.name.substring(0,40)}"/>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-light" onclick="closeModal()">Hủy</button>
        <button class="btn btn-primary" onclick="confirmClearDebt('${partnerId}',${offset})"><i class="fas fa-check"></i> Xác nhận bù trừ</button>
      </div>
    </div>
  </div>`);
}

function confirmClearDebt(partnerId, offset){
  const p = AppData.partners.find(x=>x.id===partnerId);
  if(!p) return;
  p.receivable = (p.receivable||0) - offset;
  p.payable    = (p.payable||0)    - offset;

  AppData.transactions.push({
    id:'BT'+String(AppData.transactions.length+1).padStart(3,'0'),
    type:'payment',
    date: getEl('clearDate').value || today(),
    description: getEl('clearDesc').value || ('Bù trừ công nợ '+p.name),
    account:'331',
    amount: offset,
    partner: p.name,
  });

  closeModal();
  renderPartners();
  showToast(`Đã bù trừ ${fmtMoney(offset)} cho ${p.name}`,'success');
}

// ============================================================
// CSS đặc thù module Partners (inject 1 lần)
// ============================================================
function injectPartnersCSS(){
  if(document.getElementById('partners-css')) return;
  const css = document.createElement('style');
  css.id='partners-css';
  css.textContent = `
  .pt-tabs{display:flex;gap:0;padding:0 18px;border-bottom:1px solid var(--border-light);margin-top:8px}
  .pt-tab{display:flex;align-items:center;gap:7px;padding:10px 16px;background:none;border:none;color:var(--text-muted);font-size:13.5px;font-weight:500;cursor:pointer;border-bottom:2px solid transparent;transition:all .15s}
  .pt-tab:hover{color:var(--primary)}
  .pt-tab.active{color:var(--primary);border-bottom-color:var(--primary)}
  .pt-count{background:var(--bg);padding:1px 7px;border-radius:10px;font-size:11px;color:var(--text-muted)}
  .pt-tab.active .pt-count{background:var(--primary-light);color:var(--primary)}
  .pt-badge-both{background:#ede9fe;color:#5b21b6}
  .act-btn{background:none;border:1px solid var(--border);width:30px;height:30px;border-radius:5px;color:var(--text-muted);cursor:pointer;margin:0 1px;font-size:12px;transition:all .15s}
  .act-btn:hover{background:var(--bg);color:var(--primary);border-color:var(--primary)}
  .act-btn.danger:hover{color:var(--danger);border-color:var(--danger)}
  .act-btn.act-clear{color:var(--primary);border-color:var(--primary);background:var(--primary-light)}
  .act-btn.act-clear:hover{background:var(--primary);color:#fff}

  .misa-search{position:relative}
  .misa-search i{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--text-muted);font-size:13px}
  .misa-search input{padding:8px 12px 8px 32px;border:1.5px solid var(--border);border-radius:7px;font-size:13.5px;width:100%;outline:none;transition:all .2s;font-family:var(--font)}
  .misa-search input:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgba(30,95,168,.1)}

  /* Partner modal */
  .pt-modal{max-width:920px}
  .pt-modal-header{display:flex;align-items:center;gap:14px;padding:14px 20px}
  .pt-header-row{display:flex;align-items:center;gap:14px;flex:1;justify-content:flex-end;flex-wrap:wrap}
  .pt-radio,.pt-check{display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;color:var(--text);user-select:none}
  .pt-radio input,.pt-check input{cursor:pointer}
  .pt-row{display:grid;gap:14px;margin-bottom:12px}
  .pt-row-2{grid-template-columns:1fr 1fr}
  .pt-row-3{grid-template-columns:1fr 1fr 1fr}
  .pt-row-4{grid-template-columns:1fr 1fr 1fr 1fr}
  .pt-row-inline{display:grid;grid-template-columns:90px 1fr;gap:8px}
  .pt-field label{display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:4px}
  .pt-field input,.pt-field select,.pt-field textarea,.pt-tab-pane input,.pt-tab-pane select,.pt-tab-pane textarea{
    width:100%;padding:7px 10px;border:1.5px solid var(--border);border-radius:6px;font-size:13.5px;color:var(--text);outline:none;transition:all .2s;background:#fff;font-family:var(--font)
  }
  .pt-field input:focus,.pt-field textarea:focus,.pt-tab-pane input:focus,.pt-tab-pane textarea:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgba(30,95,168,.1)}
  .pt-req{color:var(--danger)}
  .pt-input-icon{position:relative}
  .pt-input-icon input{padding-right:36px}
  .pt-icon-btn{position:absolute;right:3px;top:50%;transform:translateY(-50%);background:none;border:none;width:28px;height:28px;border-radius:4px;color:var(--text-muted);cursor:pointer;font-size:13px;transition:all .15s}
  .pt-icon-btn:hover{background:var(--primary-light);color:var(--primary)}
  .pt-icon-btn:disabled{opacity:.5;cursor:not-allowed}

  .pt-tabs2{display:flex;border-bottom:1.5px solid var(--border);margin:14px 0 14px;gap:0;flex-wrap:wrap}
  .pt-tab2{padding:9px 14px;background:none;border:none;color:var(--text-muted);font-size:13px;font-weight:500;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1.5px;transition:all .15s;font-family:var(--font)}
  .pt-tab2:hover{color:var(--primary)}
  .pt-tab2.active{color:var(--primary);border-bottom-color:var(--primary)}
  .pt-tab-pane{display:none}
  .pt-tab-pane.active{display:block}

  @media(max-width:768px){
    .pt-row-2,.pt-row-3,.pt-row-4{grid-template-columns:1fr}
    .pt-modal-header{flex-direction:column;align-items:stretch}
    .pt-header-row{justify-content:flex-start}
  }
  `;
  document.head.appendChild(css);
}

// ============================================================
// LEGACY shims - giữ để các module cũ không lỗi
// ============================================================
function renderCustomers(){ _partnerFilter='customer'; renderPartners(); }
function renderSuppliers(){ _partnerFilter='supplier'; renderPartners(); }
function openCustModal(id){ openPartnerModal(id); }
function openSuppModal(id){ openPartnerModal(id); }
function delCust(id){ deletePartner(id); }
function delSupp(id){ deletePartner(id); }
