// ===== SALES MODULE — Bán hàng (Đơn đặt hàng / Chứng từ bán hàng / Hóa đơn) =====
// Cấu trúc giống MISA:
//   Tab 1: Đơn đặt hàng (PO) → từ đơn → "Lập chứng từ bán hàng"
//   Tab 2: Chứng từ bán hàng (NTTK) → 3 checkbox sinh ra: PXK / Hóa đơn / Phiếu thu
//   Tab 3: Hóa đơn (giữ tương thích, list các HĐ đã sinh ra)
// Mọi dropdown lấy list từ Danh mục:
//   - Mã KH:    AppData.partners (filter isCustomer)
//   - Mã hàng:  CategoriesModule DATA['hang-hoa']
//   - Kho:      CategoriesModule DATA['kho']
//   - TK tiền/doanh thu/kho: AppData.accounts
// ============================================================

let _salesTab = 'voucher'; // 'order' | 'voucher' | 'invoice'

function renderSales(){
  injectSalesCSS();
  document.getElementById('pageContent').innerHTML = `
  <div class="page-inner">
    <div class="card">
      <div class="sales-tabs">
        <button class="sales-tab ${_salesTab==='order'?'active':''}"   onclick="setSalesTab('order')"><i class="fas fa-clipboard-list"></i> Đơn đặt hàng <span class="sales-cnt">${AppData.salesOrders.length}</span></button>
        <button class="sales-tab ${_salesTab==='voucher'?'active':''}" onclick="setSalesTab('voucher')"><i class="fas fa-file-invoice"></i> Chứng từ bán hàng <span class="sales-cnt">${AppData.salesVouchers.length}</span></button>
        <button class="sales-tab ${_salesTab==='invoice'?'active':''}" onclick="setSalesTab('invoice')"><i class="fas fa-file-invoice-dollar"></i> Hóa đơn GTGT <span class="sales-cnt">${AppData.invoices.length}</span></button>
      </div>
      <div id="sales-pane">${renderSalesPane()}</div>
    </div>
  </div>`;
}

function setSalesTab(t){ _salesTab=t; renderSales(); }

function renderSalesPane(){
  if(_salesTab==='order')   return renderOrdersList();
  if(_salesTab==='voucher') return renderVouchersList();
  return renderInvoicesList();
}

// ============================================================
// HELPERS dùng chung
// ============================================================
function _getHangHoaList(){
  // Lấy từ CategoriesModule nếu có, fallback empty
  try{
    const dm = CategoriesModule && CategoriesModule._getRows ? CategoriesModule._getRows('hang-hoa') : null;
    if(dm && dm.length) return dm;
  }catch(e){}
  // Fallback: cho phép gõ tay
  return [
    {ma:'VAI001',ten:'Vải polyester 300D',dvt:'m2',giaBan:150000,thueSuat:'10'},
    {ma:'VAI002',ten:'Vải cotton trắng',  dvt:'m2',giaBan:120000,thueSuat:'10'},
    {ma:'TP001', ten:'Thảm nylon 5mm',    dvt:'m2',giaBan:450000,thueSuat:'10'},
  ];
}

function _getKhoList(){
  try{
    const dm = CategoriesModule && CategoriesModule._getRows ? CategoriesModule._getRows('kho') : null;
    if(dm && dm.length) return dm.map(k=>k.ten);
  }catch(e){}
  return ['Kho chính','Kho phụ','Kho thành phẩm','Kho nguyên liệu'];
}

function _accountOptions(filter){
  return AppData.accounts.filter(filter).map(a=>`<option value="${a.code}">${a.code} - ${a.name}</option>`).join('');
}

function _nextSalesId(prefix, list){
  const nums = list.map(x=>parseInt((x.id||'').replace(prefix,''))||0);
  const max  = nums.length ? Math.max(...nums) : 0;
  return prefix + String(max + 1).padStart(5, '0');
}

// ============================================================
// TAB 1: ĐƠN ĐẶT HÀNG
// ============================================================
const ORDER_STATUS = {
  'chua-thuc-hien':'Chưa thực hiện',
  'cua-thuc-hien':'Đang thực hiện',
  'cho-giao':'Chờ giao hàng',
  'da-giao':'Đã giao hàng',
  'huy':'Đã hủy',
};

function renderOrdersList(){
  const rows = AppData.salesOrders.map(o=>{
    const total = (o.items||[]).reduce((s,it)=>s + (it.thanhTien||0) + (it.tienThue||0), 0);
    return `<tr>
      <td><a href="#" onclick="openOrderForm('${o.id}');return false;" style="color:var(--primary);font-weight:600">${o.id}</a></td>
      <td>${o.date}</td>
      <td>${o.customerCode||''}</td>
      <td style="font-weight:500">${o.customerName||''}</td>
      <td>${o.deliveryDate||'—'}</td>
      <td><span class="badge-pill badge-info">${ORDER_STATUS[o.status]||o.status}</span></td>
      <td class="num" style="font-weight:600">${fmtMoney(total)}</td>
      <td class="text-center" style="white-space:nowrap">
        ${o.voucherId
          ? `<span class="badge-pill badge-success" title="Đã lập CT ${o.voucherId}"><i class="fas fa-check"></i> ${o.voucherId}</span>`
          : `<button class="btn btn-primary btn-sm" onclick="createVoucherFromOrder('${o.id}')"><i class="fas fa-file-export"></i> Lập chứng từ BH</button>`}
        <button class="act-btn" onclick="openOrderForm('${o.id}')" title="Sửa"><i class="fas fa-edit"></i></button>
        <button class="act-btn" onclick="CloneModule.showMenu(event,'sale-order','${o.id}')" title="Nhân bản" style="color:#9b59b6"><i class="fas fa-copy"></i></button>
        <button class="act-btn danger" onclick="deleteOrder('${o.id}')" title="Xóa"><i class="fas fa-trash"></i></button>
      </td>
    </tr>`;
  }).join('') || `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text-muted)"><i class="fas fa-inbox" style="font-size:32px;display:block;margin-bottom:8px;opacity:.3"></i>Chưa có đơn đặt hàng</td></tr>`;

  return `
    <div class="sales-toolbar">
      <div class="misa-search" style="min-width:280px"><i class="fas fa-search"></i><input placeholder="Tìm theo số đơn, khách hàng..."/></div>
      <button class="btn btn-primary btn-sm" onclick="openOrderForm(null)"><i class="fas fa-plus"></i> Thêm đơn đặt hàng</button>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>
          <th style="width:120px">Số đơn</th>
          <th style="width:110px">Ngày</th>
          <th style="width:100px">Mã KH</th>
          <th>Tên khách hàng</th>
          <th style="width:120px">Hạn giao</th>
          <th style="width:140px">Tình trạng</th>
          <th class="num" style="width:160px">Tổng tiền</th>
          <th class="text-center" style="width:280px">Thao tác</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function openOrderForm(id){
  const o = id ? AppData.salesOrders.find(x=>x.id===id) : null;
  const isEdit = !!o;
  const d = o ? JSON.parse(JSON.stringify(o)) : {
    id: _nextSalesId('PO', AppData.salesOrders),
    date: today(),
    customerCode:'', customerName:'', taxCode:'', address:'',
    saleStaff:'', payTerm:30, deliveryDate:'', status:'chua-thuc-hien',
    currency:'VND', note:'',
    items:[{ma:'',ten:'',dvt:'',soLuong:1,donGia:0,thanhTien:0,thueSuat:10,tienThue:0}],
    voucherId:null
  };
  _editingOrder = d;

  openModal(`
  <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal sales-modal">
      <div class="modal-header">
        <h3><i class="fas fa-clipboard-list"></i> ${isEdit?'Sửa':'Thêm'} đơn đặt hàng — ${d.id}</h3>
        <button class="modal-close" onclick="closeModal()">×</button>
      </div>
      <div class="modal-body">
        <div class="sales-row sales-row-4">
          <div class="sales-field">
            <label>Mã khách hàng</label>
            <select id="o-custCode" onchange="onOrderCustChange()">
              <option value="">-- Chọn KH --</option>
              ${getCustomers().map(c=>`<option value="${c.code}" ${d.customerCode===c.code?'selected':''}>${c.code} - ${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="sales-field">
            <label>Tên khách hàng</label>
            <input id="o-custName" value="${d.customerName||''}" readonly style="background:var(--bg)"/>
          </div>
          <div class="sales-field">
            <label>Số đơn hàng</label>
            <input id="o-id" value="${d.id}"/>
          </div>
          <div class="sales-field">
            <label>Ngày đơn hàng</label>
            <input id="o-date" value="${d.date}"/>
          </div>
        </div>
        <div class="sales-row sales-row-3">
          <div class="sales-field">
            <label>Mã số thuế</label>
            <input id="o-tax" value="${d.taxCode||''}" readonly style="background:var(--bg)"/>
          </div>
          <div class="sales-field" style="grid-column:span 2">
            <label>Địa chỉ</label>
            <input id="o-addr" value="${d.address||''}" readonly style="background:var(--bg)"/>
          </div>
        </div>
        <div class="sales-row sales-row-3">
          <div class="sales-field">
            <label>Hạn giao hàng</label>
            <input id="o-deliv" value="${d.deliveryDate||''}" placeholder="DD/MM/YYYY"/>
          </div>
          <div class="sales-field">
            <label>Tình trạng đơn hàng</label>
            <select id="o-status">
              ${Object.entries(ORDER_STATUS).map(([k,v])=>`<option value="${k}" ${d.status===k?'selected':''}>${v}</option>`).join('')}
            </select>
          </div>
          <div class="sales-field">
            <label>Số ngày được nợ</label>
            <input id="o-payTerm" type="number" value="${d.payTerm||0}" min="0"/>
          </div>
        </div>
        <div class="sales-field">
          <label>Diễn giải</label>
          <input id="o-note" value="${d.note||''}"/>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;margin:14px 0 8px">
          <div style="font-weight:600">Hàng tiền</div>
          <button class="btn btn-light btn-sm" onclick="addOrderItem()"><i class="fas fa-plus"></i> Thêm dòng</button>
        </div>
        <div class="table-wrap">
          <table class="data-table sales-items">
            <thead><tr>
              <th style="width:36px">#</th>
              <th style="width:140px">Mã hàng</th>
              <th>Tên hàng</th>
              <th style="width:60px">ĐVT</th>
              <th class="num" style="width:90px">Số lượng</th>
              <th class="num" style="width:130px">Đơn giá</th>
              <th class="num" style="width:140px">Thành tiền</th>
              <th class="num" style="width:60px">% Thuế</th>
              <th class="num" style="width:130px">Tiền thuế</th>
              <th style="width:40px"></th>
            </tr></thead>
            <tbody id="o-items">${renderOrderItems(d.items)}</tbody>
            <tfoot id="o-foot">${renderOrderFoot(d.items)}</tfoot>
          </table>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-light" onclick="closeModal()">Hủy</button>
        <button class="btn btn-primary" onclick="saveOrder('${id||''}')"><i class="fas fa-save"></i> ${isEdit?'Cập nhật':'Cất'}</button>
      </div>
    </div>
  </div>`);
}

let _editingOrder = null;

function onOrderCustChange(){
  const code = getEl('o-custCode').value;
  const c = AppData.partners.find(p=>p.code===code);
  if(!c){ getEl('o-custName').value=''; getEl('o-tax').value=''; getEl('o-addr').value=''; return; }
  getEl('o-custName').value = c.name;
  getEl('o-tax').value = c.taxCode||'';
  getEl('o-addr').value = c.address||'';
}

function renderOrderItems(items){
  const hh = _getHangHoaList();
  return items.map((it,i)=>{
    const opts = hh.map(h=>`<option value="${h.ma}" data-ten="${h.ten||''}" data-dvt="${h.dvt||''}" data-gia="${h.giaBan||0}" data-thue="${h.thueSuat||10}" ${it.ma===h.ma?'selected':''}>${h.ma} - ${h.ten}</option>`).join('');
    return `<tr>
      <td>${i+1}</td>
      <td><select class="oi-sel" onchange="onOrderItemChange(${i},this)"><option value="">--</option>${opts}</select></td>
      <td><input class="oi-input" data-f="ten" value="${it.ten||''}" oninput="updateOrderItem(${i},'ten',this.value)"/></td>
      <td><input class="oi-input" data-f="dvt" value="${it.dvt||''}" oninput="updateOrderItem(${i},'dvt',this.value)" style="width:55px"/></td>
      <td><input class="oi-input num" type="number" value="${it.soLuong||0}" oninput="updateOrderItem(${i},'soLuong',+this.value);recalcOrderItem(${i})"/></td>
      <td><input class="oi-input num" type="number" value="${it.donGia||0}" oninput="updateOrderItem(${i},'donGia',+this.value);recalcOrderItem(${i})"/></td>
      <td class="num" id="oi-tt-${i}">${fmtMoney(it.thanhTien||0)}</td>
      <td><input class="oi-input num" type="number" value="${it.thueSuat||0}" oninput="updateOrderItem(${i},'thueSuat',+this.value);recalcOrderItem(${i})"/></td>
      <td class="num" id="oi-tax-${i}">${fmtMoney(it.tienThue||0)}</td>
      <td><button class="act-btn danger" onclick="delOrderItem(${i})"><i class="fas fa-times"></i></button></td>
    </tr>`;
  }).join('');
}

function renderOrderFoot(items){
  const tt = items.reduce((s,it)=>s+(it.thanhTien||0),0);
  const tx = items.reduce((s,it)=>s+(it.tienThue||0),0);
  return `<tr style="background:var(--bg);font-weight:600">
    <td colspan="6" class="text-right">Tổng tiền hàng / Thuế / Thanh toán</td>
    <td class="num">${fmtMoney(tt)}</td>
    <td></td>
    <td class="num">${fmtMoney(tx)}</td>
    <td></td>
  </tr>
  <tr style="background:var(--primary-light);font-weight:700">
    <td colspan="6" class="text-right">Tổng cộng</td>
    <td colspan="3" class="num" style="color:var(--primary);font-size:15px">${fmtMoney(tt+tx)}</td>
    <td></td>
  </tr>`;
}

function addOrderItem(){
  _editingOrder.items.push({ma:'',ten:'',dvt:'',soLuong:1,donGia:0,thanhTien:0,thueSuat:10,tienThue:0});
  refreshOrderItems();
}
function delOrderItem(i){
  _editingOrder.items.splice(i,1);
  if(!_editingOrder.items.length) _editingOrder.items.push({ma:'',ten:'',dvt:'',soLuong:1,donGia:0,thanhTien:0,thueSuat:10,tienThue:0});
  refreshOrderItems();
}
function updateOrderItem(i,f,v){ _editingOrder.items[i][f]=v; }

function onOrderItemChange(i,sel){
  const opt = sel.options[sel.selectedIndex];
  if(!opt || !opt.value){ _editingOrder.items[i].ma=''; refreshOrderItems(); return; }
  _editingOrder.items[i].ma = opt.value;
  _editingOrder.items[i].ten = opt.dataset.ten || '';
  _editingOrder.items[i].dvt = opt.dataset.dvt || '';
  _editingOrder.items[i].donGia = parseFloat(opt.dataset.gia)||0;
  _editingOrder.items[i].thueSuat = parseFloat(opt.dataset.thue)||0;
  recalcOrderItem(i);
  refreshOrderItems();
}

function recalcOrderItem(i){
  const it = _editingOrder.items[i];
  it.thanhTien = (it.soLuong||0) * (it.donGia||0);
  it.tienThue  = Math.round(it.thanhTien * (it.thueSuat||0) / 100);
  const tt = getEl('oi-tt-'+i); if(tt) tt.textContent = fmtMoney(it.thanhTien);
  const tx = getEl('oi-tax-'+i); if(tx) tx.textContent = fmtMoney(it.tienThue);
  const f = getEl('o-foot'); if(f) f.innerHTML = renderOrderFoot(_editingOrder.items);
}
function refreshOrderItems(){
  getEl('o-items').innerHTML = renderOrderItems(_editingOrder.items);
  getEl('o-foot').innerHTML  = renderOrderFoot(_editingOrder.items);
}

function saveOrder(id){
  const d = _editingOrder;
  d.id = getEl('o-id').value.trim();
  d.date = getEl('o-date').value.trim();
  d.customerCode = getEl('o-custCode').value;
  d.customerName = getEl('o-custName').value;
  d.taxCode = getEl('o-tax').value;
  d.address = getEl('o-addr').value;
  d.deliveryDate = getEl('o-deliv').value;
  d.status = getEl('o-status').value;
  d.payTerm = parseFloat(getEl('o-payTerm').value)||0;
  d.note = getEl('o-note').value;
  if(!d.id || !d.customerCode){ showToast('Vui lòng chọn khách hàng','warning'); return; }

  if(id){
    const i = AppData.salesOrders.findIndex(x=>x.id===id);
    if(i>=0) AppData.salesOrders[i] = d;
  }else{
    AppData.salesOrders.unshift(d);
  }
  closeModal();
  renderSales();
  showToast(id?'Đã cập nhật đơn hàng':'Đã tạo đơn đặt hàng','success');
}

function deleteOrder(id){
  if(!confirm('Xóa đơn đặt hàng '+id+'?')) return;
  AppData.salesOrders = AppData.salesOrders.filter(x=>x.id!==id);
  renderSales();
  showToast('Đã xóa','success');
}

// ============================================================
// LẬP CHỨNG TỪ BÁN HÀNG TỪ ĐƠN ĐẶT HÀNG
// ============================================================
function createVoucherFromOrder(orderId){
  const o = AppData.salesOrders.find(x=>x.id===orderId);
  if(!o) return;
  if(o.voucherId){ showToast('Đơn hàng đã có CT bán hàng '+o.voucherId,'warning'); return; }
  // Mở form CT bán hàng với prefill từ đơn
  openVoucherForm(null, o);
}

// ============================================================
// TAB 2: CHỨNG TỪ BÁN HÀNG (chính - như ảnh MISA)
// ============================================================
function renderVouchersList(){
  const rows = AppData.salesVouchers.map(v=>{
    const total = (v.items||[]).reduce((s,it)=>s+(it.thanhTien||0)+(it.tienThue||0),0);
    return `<tr>
      <td><a href="#" onclick="openVoucherForm('${v.id}');return false;" style="color:var(--primary);font-weight:600">${v.id}</a></td>
      <td>${v.date}</td>
      <td>${v.customerCode||''}</td>
      <td style="font-weight:500">${v.customerName||''}</td>
      <td>${v.payMethod==='ngay'? 'Thu ngay':'Chưa thu'}</td>
      <td class="text-center">
        ${v.linkedPX? `<span class="badge-pill badge-info" title="PXK">PXK ✓</span> ` :''}
        ${v.linkedHD? `<span class="badge-pill badge-success" title="HĐ">HĐ ✓</span> ` :''}
        ${v.linkedPT? `<span class="badge-pill badge-warning" title="Phiếu thu">PT ✓</span> ` :''}
      </td>
      <td class="num" style="font-weight:600">${fmtMoney(total)}</td>
      <td class="text-center">
        <button class="act-btn" onclick="openVoucherForm('${v.id}')" title="Sửa"><i class="fas fa-edit"></i></button>
        <button class="act-btn" onclick="CloneModule.showMenu(event,'sale-voucher','${v.id}')" title="Nhân bản" style="color:#9b59b6"><i class="fas fa-copy"></i></button>
        <button class="act-btn danger" onclick="deleteVoucher('${v.id}')" title="Xóa"><i class="fas fa-trash"></i></button>
      </td>
    </tr>`;
  }).join('') || `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--text-muted)"><i class="fas fa-inbox" style="font-size:32px;display:block;margin-bottom:8px;opacity:.3"></i>Chưa có chứng từ bán hàng. Tạo từ đơn đặt hàng hoặc bấm "Thêm chứng từ".</td></tr>`;

  return `
    <div class="sales-toolbar">
      <div class="misa-search" style="min-width:280px"><i class="fas fa-search"></i><input placeholder="Tìm theo số CT, khách hàng..."/></div>
      <button class="btn btn-primary btn-sm" onclick="openVoucherForm(null)"><i class="fas fa-plus"></i> Thêm chứng từ BH</button>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>
          <th style="width:140px">Số CT</th>
          <th style="width:110px">Ngày</th>
          <th style="width:100px">Mã KH</th>
          <th>Tên khách hàng</th>
          <th style="width:120px">Thanh toán</th>
          <th class="text-center" style="width:200px">Sinh chứng từ</th>
          <th class="num" style="width:160px">Tổng tiền</th>
          <th class="text-center" style="width:120px">Thao tác</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

let _editingVoucher = null;

function openVoucherForm(id, fromOrder){
  const v = id ? AppData.salesVouchers.find(x=>x.id===id) : null;
  const isEdit = !!v;

  let d;
  if(v){
    d = JSON.parse(JSON.stringify(v));
  } else if(fromOrder){
    d = {
      id: _nextSalesId('NTTK', AppData.salesVouchers),
      date: today(),
      orderId: fromOrder.id,
      customerCode: fromOrder.customerCode,
      customerName: fromOrder.customerName,
      taxCode: fromOrder.taxCode,
      address: fromOrder.address,
      payMethod:'sau', // sau | ngay
      payVia:'chuyen-khoan', // tien-mat | chuyen-khoan
      tkTien:'1121',
      tkDoanhThu:'5111',
      tkCongNo:'131',
      kho: _getKhoList()[0]||'Kho chính',
      tkKho:'156',
      tkGiaVon:'632',
      reason: 'Bán hàng theo đơn '+fromOrder.id,
      kiemPXK:true,
      lapHD:true,
      thuTienNgay:false,
      items: fromOrder.items.map(it=>({
        ma:it.ma, ten:it.ten, dvt:it.dvt, kho:_getKhoList()[0]||'Kho chính',
        soLuong:it.soLuong, donGia:it.donGia,
        thanhTien:it.thanhTien, thueSuat:it.thueSuat, tienThue:it.tienThue
      })),
    };
  } else {
    d = {
      id: _nextSalesId('NTTK', AppData.salesVouchers),
      date: today(),
      orderId: null,
      customerCode:'', customerName:'', taxCode:'', address:'',
      payMethod:'sau',
      payVia:'chuyen-khoan',
      tkTien:'1121', tkDoanhThu:'5111', tkCongNo:'131',
      kho: _getKhoList()[0]||'Kho chính',
      tkKho:'156', tkGiaVon:'632',
      reason:'Thu tiền bán hàng',
      kiemPXK:true, lapHD:true, thuTienNgay:false,
      items:[{ma:'',ten:'',dvt:'',kho:_getKhoList()[0]||'Kho chính',soLuong:1,donGia:0,thanhTien:0,thueSuat:10,tienThue:0}],
    };
  }
  _editingVoucher = d;

  openModal(`
  <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
    <div class="modal sales-modal">
      <div class="modal-header">
        <h3><i class="fas fa-file-invoice"></i> ${isEdit?'Sửa':'Thêm'} chứng từ bán hàng — ${d.id}</h3>
        <button class="modal-close" onclick="closeModal()">×</button>
      </div>
      <div class="modal-body">
        <div class="voucher-toolbar">
          <label class="pt-radio"><input type="radio" name="vPayMethod" value="sau" ${d.payMethod==='sau'?'checked':''}/> Chưa thu tiền</label>
          <label class="pt-radio"><input type="radio" name="vPayMethod" value="ngay" ${d.payMethod==='ngay'?'checked':''} onchange="onPayMethodChange()"/> Thu tiền ngay</label>
          <label class="pt-radio" style="display:none" id="payViaWrap">
            <select id="v-payVia" style="margin-left:8px">
              <option value="chuyen-khoan" ${d.payVia==='chuyen-khoan'?'selected':''}>Chuyển khoản</option>
              <option value="tien-mat" ${d.payVia==='tien-mat'?'selected':''}>Tiền mặt</option>
            </select>
          </label>
          <span style="flex:1"></span>
          <label class="pt-check"><input type="checkbox" id="v-kiemPXK" ${d.kiemPXK?'checked':''}/> Kiêm phiếu xuất kho</label>
          <label class="pt-check"><input type="checkbox" id="v-lapHD" ${d.lapHD?'checked':''}/> Lập kèm hóa đơn</label>
        </div>

        <div class="sales-row sales-row-3">
          <div class="sales-field">
            <label>Mã khách hàng</label>
            <select id="v-custCode" onchange="onVoucherCustChange()">
              <option value="">-- Chọn KH --</option>
              ${getCustomers().map(c=>`<option value="${c.code}" ${d.customerCode===c.code?'selected':''}>${c.code} - ${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="sales-field" style="grid-column:span 2">
            <label>Tên khách hàng</label>
            <input id="v-custName" value="${d.customerName||''}" readonly style="background:var(--bg)"/>
          </div>
        </div>
        <div class="sales-row sales-row-3">
          <div class="sales-field" style="grid-column:span 2">
            <label>Địa chỉ</label>
            <input id="v-addr" value="${d.address||''}" readonly style="background:var(--bg)"/>
          </div>
          <div class="sales-field">
            <label>Ngày hạch toán</label>
            <input id="v-date" value="${d.date}"/>
          </div>
        </div>
        <div class="sales-row sales-row-3">
          <div class="sales-field">
            <label>Số chứng từ</label>
            <input id="v-id" value="${d.id}"/>
          </div>
          <div class="sales-field">
            <label>TK tiền (khi thu)</label>
            <select id="v-tkTien">${_accountOptions(a=>a.code.startsWith('111')||a.code.startsWith('112')).replace(`value="${d.tkTien}"`,`value="${d.tkTien}" selected`)}</select>
          </div>
          <div class="sales-field">
            <label>TK công nợ (TK 131)</label>
            <select id="v-tkCN">${AppData.accounts.filter(a=>a.code.startsWith('131')).map(a=>`<option value="${a.code}" ${d.tkCongNo===a.code?'selected':''}>${a.code} - ${a.name}</option>`).join('')}</select>
          </div>
        </div>
        <div class="sales-field">
          <label>Lý do thu / Diễn giải</label>
          <input id="v-reason" value="${d.reason||''}"/>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;margin:14px 0 8px">
          <div style="font-weight:600">Hàng tiền</div>
          <button class="btn btn-light btn-sm" onclick="addVoucherItem()"><i class="fas fa-plus"></i> Thêm dòng</button>
        </div>
        <div class="table-wrap">
          <table class="data-table sales-items">
            <thead><tr>
              <th style="width:36px">#</th>
              <th style="width:130px">Mã hàng</th>
              <th>Tên hàng</th>
              <th style="width:120px">Kho</th>
              <th style="width:80px">TK kho</th>
              <th style="width:80px">TK DT</th>
              <th style="width:50px">ĐVT</th>
              <th class="num" style="width:80px">SL</th>
              <th class="num" style="width:120px">Đơn giá</th>
              <th class="num" style="width:130px">Thành tiền</th>
              <th class="num" style="width:55px">% Thuế</th>
              <th class="num" style="width:120px">Tiền thuế</th>
              <th style="width:36px"></th>
            </tr></thead>
            <tbody id="v-items">${renderVoucherItems(d.items, d)}</tbody>
            <tfoot id="v-foot">${renderVoucherFoot(d.items)}</tfoot>
          </table>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-light" onclick="closeModal()">Hủy</button>
        <button class="btn btn-primary" onclick="saveVoucher('${id||''}')"><i class="fas fa-save"></i> ${isEdit?'Cập nhật':'Cất'}</button>
      </div>
    </div>
  </div>`);

  // sync hiển thị radio thu tiền ngay
  setTimeout(onPayMethodChange,0);
}

function onPayMethodChange(){
  const v = document.querySelector('input[name="vPayMethod"]:checked')?.value;
  const wrap = getEl('payViaWrap');
  if(wrap) wrap.style.display = (v==='ngay')?'inline-flex':'none';
}

function onVoucherCustChange(){
  const code = getEl('v-custCode').value;
  const c = AppData.partners.find(p=>p.code===code);
  if(!c){ getEl('v-custName').value=''; getEl('v-addr').value=''; return; }
  getEl('v-custName').value = c.name;
  getEl('v-addr').value = c.address||'';
}

function renderVoucherItems(items, d){
  const hh = _getHangHoaList();
  const khoList = _getKhoList();
  return items.map((it,i)=>{
    const opts = hh.map(h=>`<option value="${h.ma}" data-ten="${h.ten||''}" data-dvt="${h.dvt||''}" data-gia="${h.giaBan||0}" data-thue="${h.thueSuat||10}" ${it.ma===h.ma?'selected':''}>${h.ma} - ${h.ten}</option>`).join('');
    const khoOpts = khoList.map(k=>`<option value="${k}" ${it.kho===k?'selected':''}>${k}</option>`).join('');
    return `<tr>
      <td>${i+1}</td>
      <td><select class="oi-sel" onchange="onVoucherItemChange(${i},this)"><option value="">--</option>${opts}</select></td>
      <td><input class="oi-input" value="${it.ten||''}" oninput="updateVoucherItem(${i},'ten',this.value)"/></td>
      <td><select onchange="updateVoucherItem(${i},'kho',this.value)">${khoOpts}</select></td>
      <td><input class="oi-input" value="156" readonly style="background:var(--bg);width:60px"/></td>
      <td><input class="oi-input" value="5111" readonly style="background:var(--bg);width:60px"/></td>
      <td><input class="oi-input" value="${it.dvt||''}" oninput="updateVoucherItem(${i},'dvt',this.value)" style="width:45px"/></td>
      <td><input class="oi-input num" type="number" value="${it.soLuong||0}" oninput="updateVoucherItem(${i},'soLuong',+this.value);recalcVoucherItem(${i})"/></td>
      <td><input class="oi-input num" type="number" value="${it.donGia||0}" oninput="updateVoucherItem(${i},'donGia',+this.value);recalcVoucherItem(${i})"/></td>
      <td class="num" id="vi-tt-${i}">${fmtMoney(it.thanhTien||0)}</td>
      <td><input class="oi-input num" type="number" value="${it.thueSuat||0}" oninput="updateVoucherItem(${i},'thueSuat',+this.value);recalcVoucherItem(${i})"/></td>
      <td class="num" id="vi-tax-${i}">${fmtMoney(it.tienThue||0)}</td>
      <td><button class="act-btn danger" onclick="delVoucherItem(${i})"><i class="fas fa-times"></i></button></td>
    </tr>`;
  }).join('');
}

function renderVoucherFoot(items){
  const tt = items.reduce((s,it)=>s+(it.thanhTien||0),0);
  const tx = items.reduce((s,it)=>s+(it.tienThue||0),0);
  return `<tr style="background:var(--bg);font-weight:600">
    <td colspan="9" class="text-right">Tổng tiền hàng / Thuế</td>
    <td class="num">${fmtMoney(tt)}</td>
    <td></td>
    <td class="num">${fmtMoney(tx)}</td>
    <td></td>
  </tr>
  <tr style="background:var(--primary-light);font-weight:700">
    <td colspan="9" class="text-right">Tổng thanh toán</td>
    <td colspan="3" class="num" style="color:var(--primary);font-size:15px">${fmtMoney(tt+tx)}</td>
    <td></td>
  </tr>`;
}

function addVoucherItem(){
  _editingVoucher.items.push({ma:'',ten:'',dvt:'',kho:_getKhoList()[0]||'Kho chính',soLuong:1,donGia:0,thanhTien:0,thueSuat:10,tienThue:0});
  refreshVoucherItems();
}
function delVoucherItem(i){
  _editingVoucher.items.splice(i,1);
  if(!_editingVoucher.items.length) _editingVoucher.items.push({ma:'',ten:'',dvt:'',kho:_getKhoList()[0]||'Kho chính',soLuong:1,donGia:0,thanhTien:0,thueSuat:10,tienThue:0});
  refreshVoucherItems();
}
function updateVoucherItem(i,f,v){ _editingVoucher.items[i][f]=v; }

function onVoucherItemChange(i,sel){
  const opt = sel.options[sel.selectedIndex];
  if(!opt || !opt.value){ _editingVoucher.items[i].ma=''; refreshVoucherItems(); return; }
  _editingVoucher.items[i].ma = opt.value;
  _editingVoucher.items[i].ten = opt.dataset.ten || '';
  _editingVoucher.items[i].dvt = opt.dataset.dvt || '';
  _editingVoucher.items[i].donGia = parseFloat(opt.dataset.gia)||0;
  _editingVoucher.items[i].thueSuat = parseFloat(opt.dataset.thue)||0;
  recalcVoucherItem(i);
  refreshVoucherItems();
}

function recalcVoucherItem(i){
  const it = _editingVoucher.items[i];
  it.thanhTien = (it.soLuong||0) * (it.donGia||0);
  it.tienThue  = Math.round(it.thanhTien * (it.thueSuat||0) / 100);
  const tt = getEl('vi-tt-'+i); if(tt) tt.textContent = fmtMoney(it.thanhTien);
  const tx = getEl('vi-tax-'+i); if(tx) tx.textContent = fmtMoney(it.tienThue);
  const f = getEl('v-foot'); if(f) f.innerHTML = renderVoucherFoot(_editingVoucher.items);
}
function refreshVoucherItems(){
  getEl('v-items').innerHTML = renderVoucherItems(_editingVoucher.items, _editingVoucher);
  getEl('v-foot').innerHTML  = renderVoucherFoot(_editingVoucher.items);
}

function saveVoucher(id){
  const d = _editingVoucher;
  d.id = getEl('v-id').value.trim();
  d.date = getEl('v-date').value.trim();
  d.customerCode = getEl('v-custCode').value;
  d.customerName = getEl('v-custName').value;
  d.address = getEl('v-addr').value;
  d.tkTien = getEl('v-tkTien').value;
  d.tkCongNo = getEl('v-tkCN').value;
  d.payMethod = document.querySelector('input[name="vPayMethod"]:checked')?.value || 'sau';
  d.payVia = getEl('v-payVia')?.value || 'chuyen-khoan';
  d.reason = getEl('v-reason').value;
  d.kiemPXK = getEl('v-kiemPXK').checked;
  d.lapHD   = getEl('v-lapHD').checked;
  d.thuTienNgay = (d.payMethod==='ngay');
  if(!d.customerCode){ showToast('Vui lòng chọn khách hàng','warning'); return; }
  const validItems = d.items.filter(it=>it.ma && it.soLuong>0);
  if(!validItems.length){ showToast('Vui lòng thêm ít nhất 1 hàng hóa','warning'); return; }
  d.items = validItems;

  // Lưu chứng từ
  if(id){
    const i = AppData.salesVouchers.findIndex(x=>x.id===id);
    if(i>=0) AppData.salesVouchers[i] = d;
  }else{
    AppData.salesVouchers.unshift(d);
  }

  // Liên kết với đơn đặt hàng nguồn (nếu có)
  if(d.orderId){
    const o = AppData.salesOrders.find(x=>x.id===d.orderId);
    if(o){ o.voucherId = d.id; o.status='cho-giao'; }
  }

  // Tự sinh chứng từ liên quan (chỉ khi tạo mới)
  const created = [];
  if(!id){
    // 1) Phiếu xuất kho
    if(d.kiemPXK){
      try{
        const px = WarehouseModule.xuatTuBanHang({
          id: d.id, ngay: d.date, khachHang: d.customerName,
          hangHoa: d.items
        });
        if(px){ d.linkedPX = px.id; created.push({type:'PXK', id:px.id, page:'warehouse'}); }
      }catch(e){ console.warn('Lỗi sinh PXK:',e); }
    }
    // 2) Hóa đơn GTGT
    if(d.lapHD){
      const tt = d.items.reduce((s,it)=>s+(it.thanhTien||0),0);
      const tx = d.items.reduce((s,it)=>s+(it.tienThue||0),0);
      const hd = {
        id: 'HD'+String(AppData.invoices.length+1).padStart(3,'0'),
        date: d.date,
        customer: d.customerName,
        tax: d.taxCode||'',
        amount: tt, vat: tx, total: tt+tx,
        status: d.thuTienNgay ? 'Đã thanh toán' : 'Chưa thanh toán',
        sourceVoucher: d.id
      };
      AppData.invoices.unshift(hd);
      d.linkedHD = hd.id;
      created.push({type:'HĐ', id:hd.id, page:'sales',tab:'invoice'});
    }
    // 3) Phiếu thu (nếu thu tiền ngay)
    if(d.thuTienNgay){
      const tt = d.items.reduce((s,it)=>s+(it.thanhTien||0)+(it.tienThue||0),0);
      const pt = {
        id: 'PT'+String(AppData.transactions.length+1).padStart(3,'0'),
        type:'receipt', date: d.date,
        description: d.reason || ('Thu tiền bán hàng '+d.id),
        account: d.tkTien,
        amount: tt,
        partner: d.customerName,
        sourceVoucher: d.id
      };
      AppData.transactions.unshift(pt);
      d.linkedPT = pt.id;
      created.push({type:'Phiếu thu', id:pt.id, page:'transactions'});
    }
  }

  closeModal();
  renderSales();
  if(created.length){
    showToast(`Đã tạo CT bán hàng ${d.id} kèm ${created.length} chứng từ liên quan`, 'success', 5000);
    showLinkedVouchersToast(d.id, created);
  } else {
    showToast(id?'Đã cập nhật chứng từ bán hàng':'Đã tạo chứng từ bán hàng','success');
  }
}

function showLinkedVouchersToast(voucherId, list){
  const c = document.getElementById('toastContainer');
  if(!c) return;
  const t = document.createElement('div');
  t.className = 'toast toast-info';
  t.style.minWidth='320px';
  t.innerHTML = `
    <i class="fas fa-link"></i>
    <div>
      <div style="font-weight:600;margin-bottom:4px">Chứng từ ${voucherId} đã sinh:</div>
      ${list.map(x=>`<div style="font-size:12.5px;line-height:1.7"><a href="#" onclick="navigate('${x.page}');${x.tab?`setSalesTab('${x.tab}');`:''}return false;" style="color:var(--primary);font-weight:500"><i class="fas fa-arrow-right"></i> ${x.type}: ${x.id}</a></div>`).join('')}
    </div>`;
  c.appendChild(t);
  setTimeout(()=>{ t.style.opacity='0'; t.style.transform='translateX(20px)'; t.style.transition='all .3s'; setTimeout(()=>t.remove(),300); },8000);
}

function deleteVoucher(id){
  if(!confirm('Xóa chứng từ bán hàng '+id+'?')) return;
  AppData.salesVouchers = AppData.salesVouchers.filter(x=>x.id!==id);
  renderSales();
  showToast('Đã xóa','success');
}

// ============================================================
// TAB 3: HÓA ĐƠN GTGT (giữ tương thích, gọi lại renderInvList)
// ============================================================
function renderInvoicesList(){
  const cls={'Chưa thanh toán':'badge-warning','Đã thanh toán':'badge-success','Quá hạn':'badge-danger'};
  const rows = AppData.invoices.map(h=>`<tr>
    <td style="font-weight:600;color:var(--primary)">${h.id}</td>
    <td>${h.date}</td>
    <td>${h.customer}</td>
    <td>${h.tax||'—'}</td>
    <td class="num">${fmtMoney(h.amount)}</td>
    <td class="num">${fmtMoney(h.vat)}</td>
    <td class="num" style="font-weight:700">${fmtMoney(h.total)}</td>
    <td><span class="badge-pill ${cls[h.status]||'badge-gray'}">${h.status}</span></td>
    <td>${h.sourceVoucher? `<span class="badge-pill badge-info" title="Từ CT ${h.sourceVoucher}"><i class="fas fa-link"></i> ${h.sourceVoucher}</span>` : '<span style="color:var(--text-muted)">—</span>'}</td>
    <td class="text-center"><button class="act-btn" onclick="openInvModal('${h.id}')"><i class="fas fa-edit"></i></button><button class="act-btn danger" onclick="deleteInv('${h.id}')"><i class="fas fa-trash"></i></button></td>
  </tr>`).join('') || `<tr><td colspan="10" style="text-align:center;padding:40px;color:var(--text-muted)"><i class="fas fa-inbox" style="font-size:32px;display:block;margin-bottom:8px;opacity:.3"></i>Chưa có hóa đơn</td></tr>`;

  return `
    <div class="sales-toolbar">
      <div class="misa-search" style="min-width:280px"><i class="fas fa-search"></i><input placeholder="Tìm hóa đơn..."/></div>
      <button class="btn btn-primary btn-sm" onclick="openInvModal(null)"><i class="fas fa-plus"></i> Tạo hóa đơn</button>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr>
          <th>Số HĐ</th><th>Ngày</th><th>Khách hàng</th><th>MST</th>
          <th class="num">Tiền hàng</th><th class="num">Thuế VAT</th><th class="num">Tổng cộng</th>
          <th>Trạng thái</th><th>Nguồn</th><th class="text-center">Thao tác</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function deleteInv(id){
  if(!confirm('Xóa hóa đơn '+id+'?'))return;
  AppData.invoices=AppData.invoices.filter(h=>h.id!==id);
  renderSales();
  showToast('Đã xóa!','success');
}

function openInvModal(id){
  const h=id?AppData.invoices.find(x=>x.id===id):null;
  openModal(`<div class="modal-overlay" onclick="if(event.target===this)closeModal()"><div class="modal"><div class="modal-header"><h3>${h?'Chỉnh sửa hóa đơn':'Tạo hóa đơn mới'}</h3><button class="modal-close" onclick="closeModal()">×</button></div><div class="modal-body">
    <div class="form-row col-2"><div><label class="form-label">Ngày hóa đơn</label><input class="form-control" id="i-date" value="${h?h.date:today()}" /></div>
    <div><label class="form-label">Trạng thái</label><select class="form-control" id="i-status"><option ${!h||h.status==='Chưa thanh toán'?'selected':''}>Chưa thanh toán</option><option ${h&&h.status==='Đã thanh toán'?'selected':''}>Đã thanh toán</option><option ${h&&h.status==='Quá hạn'?'selected':''}>Quá hạn</option></select></div></div>
    <div class="form-row"><label class="form-label">Khách hàng</label>
      <select class="form-control" id="i-cust" onchange="onInvCustChange()">
        <option value="">-- Chọn khách hàng --</option>
        ${getCustomers().map(c=>`<option value="${c.code}" data-name="${c.name.replace(/"/g,'&quot;')}" data-tax="${c.taxCode||''}" ${h&&h.customer===c.name?'selected':''}>${c.code} - ${c.name}</option>`).join('')}
      </select>
    </div>
    <div class="form-row"><label class="form-label">Mã số thuế</label><input class="form-control" id="i-tax" value="${h?h.tax:''}" /></div>
    <div class="form-row col-2"><div><label class="form-label">Tiền hàng</label><input class="form-control" id="i-amt" type="number" value="${h?h.amount:''}" oninput="calcInvVat()" /></div>
    <div><label class="form-label">Thuế VAT (10%)</label><input class="form-control" id="i-vat" type="number" value="${h?h.vat:''}" readonly /></div></div>
    <div class="form-row"><label class="form-label">Tổng cộng</label><input class="form-control" id="i-total" type="number" value="${h?h.total:''}" readonly style="font-weight:700;color:var(--primary)" /></div>
  </div><div class="modal-footer"><button class="btn btn-light" onclick="closeModal()">Hủy</button><button class="btn btn-primary" onclick="saveInv('${id||''}')">Lưu</button></div></div></div>`);
}

function onInvCustChange(){
  const sel = getEl('i-cust');
  const opt = sel.options[sel.selectedIndex];
  if(!opt || !opt.value){ return; }
  if(opt.dataset.tax) getEl('i-tax').value = opt.dataset.tax;
}

function calcInvVat(){const a=parseFloat(getEl('i-amt').value)||0;const v=Math.round(a*.1);getEl('i-vat').value=v;getEl('i-total').value=a+v;}
function saveInv(id){
  const a=parseFloat(getEl('i-amt').value)||0;const v=parseFloat(getEl('i-vat').value)||0;
  const sel = getEl('i-cust'); const opt = sel.options[sel.selectedIndex];
  const custName = opt?.dataset.name || sel.value;
  const obj={id:id||'HD'+String(AppData.invoices.length+5).padStart(3,'0'),date:getEl('i-date').value,customer:custName,tax:getEl('i-tax').value,amount:a,vat:v,total:a+v,status:getEl('i-status').value};
  if(id){const i=AppData.invoices.findIndex(h=>h.id===id);if(i>=0)AppData.invoices[i]=obj;}else AppData.invoices.unshift(obj);
  closeModal();renderSales();showToast('Lưu hóa đơn thành công!','success');
}

// ============================================================
// LEGACY shim - app.js cũ có thể vẫn gọi renderInvoices()
// ============================================================
function renderInvoices(){ _salesTab='invoice'; renderSales(); }

// ============================================================
// CSS
// ============================================================
function injectSalesCSS(){
  if(document.getElementById('sales-css')) return;
  const css = document.createElement('style');
  css.id = 'sales-css';
  css.textContent = `
  .sales-tabs{display:flex;gap:0;padding:0 18px;border-bottom:1px solid var(--border);margin-top:0;background:#fafbfc}
  .sales-tab{display:flex;align-items:center;gap:7px;padding:12px 18px;background:none;border:none;color:var(--text-muted);font-size:14px;font-weight:500;cursor:pointer;border-bottom:2px solid transparent;transition:all .15s;font-family:var(--font)}
  .sales-tab:hover{color:var(--primary)}
  .sales-tab.active{color:var(--primary);border-bottom-color:var(--primary);background:#fff}
  .sales-cnt{background:var(--bg);padding:1px 7px;border-radius:10px;font-size:11px;color:var(--text-muted)}
  .sales-tab.active .sales-cnt{background:var(--primary-light);color:var(--primary)}
  .sales-toolbar{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid var(--border-light);gap:10px;flex-wrap:wrap}
  .sales-modal{max-width:1200px}
  .sales-row{display:grid;gap:14px;margin-bottom:12px}
  .sales-row-2{grid-template-columns:1fr 1fr}
  .sales-row-3{grid-template-columns:1fr 1fr 1fr}
  .sales-row-4{grid-template-columns:1fr 1fr 1fr 1fr}
  .sales-field label{display:block;font-size:12.5px;font-weight:600;color:#374151;margin-bottom:4px}
  .sales-field input,.sales-field select,.sales-field textarea{
    width:100%;padding:7px 10px;border:1.5px solid var(--border);border-radius:6px;font-size:13.5px;color:var(--text);outline:none;transition:all .2s;background:#fff;font-family:var(--font)
  }
  .sales-field input:focus,.sales-field select:focus,.sales-field textarea:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgba(30,95,168,.1)}
  .voucher-toolbar{display:flex;align-items:center;gap:14px;padding:10px 14px;background:var(--primary-light);border-radius:6px;margin-bottom:14px;flex-wrap:wrap}
  .sales-items th,.sales-items td{padding:6px 8px;font-size:12.5px}
  .sales-items input,.sales-items select{padding:5px 7px;border:1px solid var(--border);border-radius:4px;font-size:12.5px;outline:none;background:#fff;font-family:var(--font);width:100%}
  .sales-items input:focus,.sales-items select:focus{border-color:var(--primary)}
  .sales-items input.num{text-align:right}
  .text-right{text-align:right}
  .text-center{text-align:center}
  @media(max-width:768px){
    .sales-row-2,.sales-row-3,.sales-row-4{grid-template-columns:1fr}
  }
  `;
  document.head.appendChild(css);
}
