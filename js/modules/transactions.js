// ===== TRANSACTIONS =====
function renderTransactions(){
  document.getElementById('pageContent').innerHTML=`
  <div class="page-inner">
    <div class="card">
      <div class="card-header">
        <span class="card-title">Phiếu thu / Chi</span>
        <div style="display:flex;gap:8px">
          <select class="form-control" style="width:160px;padding:6px 10px;font-size:13px" onchange="filterTrans(this.value)">
            <option value="">Tất cả loại</option><option value="receipt">Phiếu thu</option><option value="payment">Phiếu chi</option>
          </select>
          <button class="btn btn-primary btn-sm" onclick="openTransModal(null)"><i class="fas fa-plus"></i> Thêm mới</button>
        </div>
      </div>
      <div class="card-body" style="padding:0">
        <div class="table-wrap"><table class="data-table" id="trans-table">
          <thead><tr><th>Mã phiếu</th><th>Loại</th><th>Ngày</th><th>Mô tả</th><th>Tài khoản</th><th>Đối tác</th><th class="num">Số tiền</th><th>Thao tác</th></tr></thead>
          <tbody id="trans-body">${renderTransRows(AppData.transactions)}</tbody>
        </table></div>
      </div>
    </div>
  </div>`;
}
function renderTransRows(list){
  return list.map(t=>`<tr>
    <td style="font-weight:600;color:var(--primary)">${t.id}</td>
    <td><span class="badge-pill ${t.type==='receipt'?'badge-success':'badge-danger'}">${t.type==='receipt'?'Phiếu thu':'Phiếu chi'}</span></td>
    <td>${t.date}</td><td>${t.description}</td>
    <td style="font-weight:500">${t.account}</td><td>${t.partner}</td>
    <td class="num" style="font-weight:600;color:${t.type==='receipt'?'var(--success)':'var(--danger)'}">${t.type==='receipt'?'+':'-'}${fmtMoney(t.amount)}</td>
    <td><button class="act-btn" onclick="openTransModal('${t.id}')"><i class="fas fa-edit"></i></button><button class="act-btn danger" onclick="deleteTrans('${t.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`).join('');
}
function filterTrans(type){
  const list=type?AppData.transactions.filter(t=>t.type===type):AppData.transactions;
  document.getElementById('trans-body').innerHTML=renderTransRows(list);
}
function deleteTrans(id){
  if(!confirm('Xóa phiếu '+id+'?'))return;
  AppData.transactions=AppData.transactions.filter(t=>t.id!==id);
  renderTransactions();showToast('Đã xóa!','success');
}
function openTransModal(id){
  const t=id?AppData.transactions.find(x=>x.id===id):null;
  const isNew=!t;
  const nextId=t?t.id:(AppData.transactions.filter(x=>x.type==='receipt').length>AppData.transactions.filter(x=>x.type==='payment').length?'PC':'PT')+String(Date.now()).slice(-3);
  openModal(`<div class="modal-overlay" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-header"><h3>${isNew?'Tạo phiếu mới':'Chỉnh sửa phiếu'}</h3><button class="modal-close" onclick="closeModal()">×</button></div><div class="modal-body">
    <div class="form-row col-2"><div><label class="form-label">Loại phiếu</label><select class="form-control" id="f-type"><option value="receipt" ${!t||t.type==='receipt'?'selected':''}>Phiếu thu</option><option value="payment" ${t&&t.type==='payment'?'selected':''}>Phiếu chi</option></select></div>
    <div><label class="form-label">Ngày</label><input class="form-control" id="f-date" value="${t?t.date:today()}" /></div></div>
    <div class="form-row"><label class="form-label">Mô tả</label><input class="form-control" id="f-desc" value="${t?t.description:''}" /></div>
    <div class="form-row col-2"><div><label class="form-label">Tài khoản</label><select class="form-control" id="f-acc"><option value="111" ${!t||t.account==='111'?'selected':''}>111 - Tiền mặt</option><option value="112" ${t&&t.account==='112'?'selected':''}>112 - Ngân hàng</option></select></div>
    <div><label class="form-label">Số tiền</label><input class="form-control" id="f-amt" type="number" value="${t?t.amount:''}" /></div></div>
    <div class="form-row"><label class="form-label">Đối tác</label><input class="form-control" id="f-partner" value="${t?t.partner:''}" /></div>
  </div><div class="modal-footer"><button class="btn btn-light" onclick="closeModal()">Hủy</button><button class="btn btn-primary" onclick="saveTrans('${id||''}')">Lưu</button></div></div></div>`);
}
function saveTrans(id){
  const obj={id:id||'PT'+String(Date.now()).slice(-3),type:getEl('f-type').value,date:getEl('f-date').value,description:getEl('f-desc').value,account:getEl('f-acc').value,amount:parseFloat(getEl('f-amt').value)||0,partner:getEl('f-partner').value};
  if(id){const i=AppData.transactions.findIndex(t=>t.id===id);if(i>=0)AppData.transactions[i]=obj;}
  else AppData.transactions.unshift(obj);
  closeModal();renderTransactions();showToast('Lưu thành công!','success');
}
