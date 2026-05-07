// ===== NHÂN BẢN (DUPLICATE) — dùng chung cho tất cả phân hệ =====
// Logic giống MISA: copy toàn bộ dữ liệu, sinh số mới, reset trạng thái,
// giữ nguyên nội dung để user chỉnh sửa trước khi lưu.

var CloneModule = (function(){

  // Sinh số chứng từ mới (tăng số cuối)
  function nextId(list, prefix){
    if (!list || list.length===0) return prefix+'00001';
    var nums = list.map(function(v){
      var id = v.id||v.soChungTu||v.ma||'';
      var m = id.match(/(\d+)$/);
      return m ? parseInt(m[1]) : 0;
    });
    var max = Math.max.apply(null, nums);
    return prefix + ('00000'+(max+1)).slice(-5);
  }

  // Ngày hôm nay dạng dd/mm/yyyy
  function todayStr(){
    var d = new Date();
    return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear();
  }

  // Deep clone helper
  function deepClone(obj){ return JSON.parse(JSON.stringify(obj)); }

  // ============================================================
  // NHÂN BẢN TỪNG PHÂN HỆ
  // ============================================================

  // --- MUA HÀNG: Chứng từ NK ---
  function cloneNK(id){
    var src = (AppData.purchaseVouchers||[]).find(function(v){return v.id===id;});
    if (!src){ showToast('Không tìm thấy chứng từ '+id, 'error'); return; }
    var clone = deepClone(src);
    clone.id = nextId(AppData.purchaseVouchers, 'NK');
    clone.ngayCT = todayStr();
    clone.ngayHT = todayStr();
    clone.daGhiSo = false;
    clone.thanhToan = 'Chưa thanh toán';
    clone.paymentDoc = null;
    clone.chiPhiMuaHang = (clone.chiPhiMuaHang||[]).map(function(c){
      return Object.assign({}, c, {daPhanBo:false, voucherId:null});
    });
    AppData.purchaseVouchers = AppData.purchaseVouchers||[];
    AppData.purchaseVouchers.unshift(clone);
    showToast('Đã nhân bản → '+clone.id+'. Đang mở để chỉnh sửa...', 'success');
    if(typeof PurchaseModule!=='undefined'){
      // Đảm bảo trang purchase đã render trước khi mở form
      if(typeof navigate==='function') navigate('purchase');
      setTimeout(function(){ PurchaseModule.openNK(clone.id); }, 50);
    }
  }

  // --- MUA HÀNG: Đơn mua hàng ---
  function cloneDMH(id){
    var src = (AppData.purchases||[]).find(function(v){return v.id===id;});
    if (!src){ showToast('Không tìm thấy đơn '+id, 'error'); return; }
    var clone = deepClone(src);
    clone.id = nextId(AppData.purchases, 'DMH');
    clone.ngay = todayStr();
    clone.tinhTrang = 'Đang thực hiện';
    AppData.purchases = AppData.purchases||[];
    AppData.purchases.unshift(clone);
    showToast('Đã nhân bản → '+clone.id+'. Đang mở để chỉnh sửa...', 'success');
    if(typeof PurchaseModule!=='undefined'){
      if(typeof navigate==='function') navigate('purchase');
      setTimeout(function(){ PurchaseModule.openDMH(clone.id); }, 50);
    }
  }

  // --- BÁN HÀNG: Đơn bán hàng ---
  function cloneSaleOrder(id){
    if(typeof AppData.salesOrders==='undefined') AppData.salesOrders=[];
    var src = AppData.salesOrders.find(function(v){return v.id===id;});
    if (!src){ showToast('Không tìm thấy đơn '+id, 'error'); return; }
    var clone = deepClone(src);
    clone.id = nextId(AppData.salesOrders, 'ĐBH');
    clone.ngay = todayStr();
    clone.tinhTrang = 'Đang thực hiện';
    AppData.salesOrders.unshift(clone);
    showToast('Đã nhân bản → '+clone.id, 'success');
    if(typeof openOrderForm==='function') openOrderForm(clone.id);
  }

  // --- BÁN HÀNG: Chứng từ bán hàng ---
  function cloneSaleVoucher(id){
    if(typeof AppData.salesVouchers==='undefined') AppData.salesVouchers=[];
    var src = AppData.salesVouchers.find(function(v){return v.id===id;});
    if (!src){ showToast('Không tìm thấy chứng từ '+id, 'error'); return; }
    var clone = deepClone(src);
    clone.id = nextId(AppData.salesVouchers, 'BH');
    clone.ngay = todayStr();
    clone.daGhiSo = false;
    clone.thanhToan = 'Chưa thanh toán';
    AppData.salesVouchers.unshift(clone);
    showToast('Đã nhân bản → '+clone.id, 'success');
    if(typeof openVoucherForm==='function') openVoucherForm(clone.id);
  }

  // --- NGÂN HÀNG: Phiếu UNC/báo nợ ---
  function cloneBankVoucher(id){
    AppData.bankVouchers = AppData.bankVouchers||[];
    var src = AppData.bankVouchers.find(function(v){return v.id===id;});
    if (!src){ showToast('Không tìm thấy phiếu '+id, 'error'); return; }
    var clone = deepClone(src);
    clone.id = nextId(AppData.bankVouchers, 'BNH');
    clone.ngay = todayStr();
    clone.trangThai = 'Chưa chi';
    AppData.bankVouchers.unshift(clone);
    showToast('Đã nhân bản → '+clone.id+'. Đang mở...', 'success');
    if(typeof BankModule!=='undefined'){
      if(typeof navigate==='function') navigate('banking');
      setTimeout(function(){ BankModule.editPhieu(clone.id); }, 50);
    }
  }

  // --- THU CHI: Phiếu thu/chi ---
  function cloneCashVoucher(id){
    AppData.cashVouchers = AppData.cashVouchers||[];
    var src = AppData.cashVouchers.find(function(v){return v.id===id;});
    if (!src){ showToast('Không tìm thấy phiếu '+id, 'error'); return; }
    var clone = deepClone(src);
    clone.id = nextId(AppData.cashVouchers, 'PC');
    clone.ngay = todayStr();
    clone.trangThai = 'Chưa chi';
    AppData.cashVouchers.unshift(clone);
    showToast('Đã nhân bản → '+clone.id+'. Đang mở...', 'success');
    if(typeof CashModule!=='undefined'){
      if(typeof navigate==='function') navigate('cash');
      setTimeout(function(){ CashModule.editPhieu(clone.id); }, 50);
    }
  }

  // --- KHO: Phiếu nhập ---
  function clonePhieuNhap(id){
    var list = (typeof WarehouseModule!=='undefined' && WarehouseModule.getPhieuNhap)
      ? WarehouseModule.getPhieuNhap() : (AppData.whPhieuNhap||[]);
    var src = list.find(function(v){return v.id===id;});
    if (!src){ showToast('Không tìm thấy phiếu '+id, 'error'); return; }
    var clone = deepClone(src);
    clone.id = nextId(list, 'PN');
    clone.ngay = todayStr();
    clone.nguonId = ''; // xóa chứng từ gốc để không trùng
    list.unshift(clone);
    showToast('Đã nhân bản → '+clone.id+'. Đang mở...', 'success');
    if(typeof WarehouseModule!=='undefined'){
      if(typeof navigate==='function') navigate('warehouse');
      setTimeout(function(){ WarehouseModule.openNhap(clone.id); }, 50);
    }
  }

  // --- KHO: Phiếu xuất ---
  function clonePhieuXuat(id){
    var list = (typeof WarehouseModule!=='undefined' && WarehouseModule.getPhieuXuat)
      ? WarehouseModule.getPhieuXuat() : (AppData.whPhieuXuat||[]);
    var src = list.find(function(v){return v.id===id;});
    if (!src){ showToast('Không tìm thấy phiếu '+id, 'error'); return; }
    var clone = deepClone(src);
    clone.id = nextId(list, 'PX');
    clone.ngay = todayStr();
    clone.nguonId = '';
    list.unshift(clone);
    showToast('Đã nhân bản → '+clone.id+'. Đang mở...', 'success');
    if(typeof WarehouseModule!=='undefined'){
      if(typeof navigate==='function') navigate('warehouse');
      setTimeout(function(){ WarehouseModule.openXuat(clone.id); }, 50);
    }
  }

  // --- ĐỐI TƯỢNG: Khách hàng / NCC ---
  function clonePartner(id){
    AppData.partners = AppData.partners||[];
    var src = AppData.partners.find(function(v){return v.id===id||v.ma===id;});
    if (!src){ showToast('Không tìm thấy đối tượng '+id, 'error'); return; }
    var clone = deepClone(src);
    var newMa = (src.ma||'KH')+'_COPY';
    clone.ma = newMa; clone.id = newMa;
    clone.ten = src.ten + ' (Bản sao)';
    AppData.partners.push(clone);
    showToast('Đã nhân bản → '+newMa+'. Vào Danh mục để chỉnh sửa.', 'success');
    if(typeof renderPartners==='function') renderPartners();
  }

  // --- DANH MỤC: bất kỳ (categories) ---
  function cloneCategoryRow(key, idx){
    if(typeof CategoriesModule==='undefined'){ showToast('Module danh mục chưa sẵn sàng','error'); return; }
    var rows = CategoriesModule.getRows(key);
    if(!rows||!rows[idx]){ showToast('Không tìm thấy bản ghi','error'); return; }
    var clone = JSON.parse(JSON.stringify(rows[idx]));
    // Sinh mã mới
    if(clone.ma) clone.ma = clone.ma+'_COPY';
    if(clone.code) clone.code = clone.code+'_COPY';
    if(clone.ten) clone.ten = clone.ten+' (Bản sao)';
    if(clone.name) clone.name = clone.name+' (Bản sao)';
    rows.splice(idx+1, 0, clone);
    showToast('Đã nhân bản dòng '+(idx+1), 'success');
    if(typeof CategoriesModule!=='undefined') CategoriesModule.openList(key);
  }

  // ============================================================
  // DROPDOWN MENU "Nhân bản" — hiện khi click nút
  // Dùng chung: CloneModule.showMenu(event, 'nk', id)
  // ============================================================
  function showMenu(event, type, id, extraIdx){
    event.stopPropagation();
    // Xóa menu cũ
    var old = document.getElementById('clone-menu');
    if(old){ old.remove(); return; }

    var x = event.pageX, y = event.pageY;
    var menu = document.createElement('div');
    menu.id = 'clone-menu';
    menu.className = 'clone-dropdown';
    menu.style.cssText = 'position:fixed;left:'+Math.min(x,window.innerWidth-220)+'px;top:'+y+'px;z-index:9999';

    var items = _menuItems(type, id, extraIdx);
    menu.innerHTML = items.map(function(item){
      if(item==='-') return '<div class="clone-sep"></div>';
      return '<div class="clone-item" onclick="CloneModule._run(\''+item.fn+'\',\''+escSafe(id)+'\','+(extraIdx||0)+')"><i class="'+item.icon+'"></i> '+item.label+'</div>';
    }).join('');

    document.body.appendChild(menu);
    setTimeout(function(){ document.addEventListener('click', _closeMenu, {once:true}); }, 10);
  }

  function _menuItems(type, id, extraIdx){
    var common = [
      { fn:'clone_'+type, icon:'fas fa-copy', label:'Nhân bản' },
      '-',
    ];
    switch(type){
      case 'nk':  return common.concat([
        { fn:'openNK', icon:'fas fa-edit', label:'Sửa' },
        { fn:'ghiSoNK_toggle', icon:'fas fa-check-double', label:'Ghi sổ / Bỏ ghi' },
        { fn:'delNK', icon:'fas fa-trash', label:'Xóa' },
      ]);
      case 'dmh': return common.concat([
        { fn:'openDMH', icon:'fas fa-edit', label:'Sửa' },
        { fn:'delDMH', icon:'fas fa-trash', label:'Xóa' },
      ]);
      case 'sale-order': return common.concat([
        { fn:'openOrderForm', icon:'fas fa-edit', label:'Sửa' },
        { fn:'deleteOrder', icon:'fas fa-trash', label:'Xóa' },
      ]);
      case 'sale-voucher': return common.concat([
        { fn:'openVoucherForm', icon:'fas fa-edit', label:'Sửa' },
        { fn:'deleteVoucher', icon:'fas fa-trash', label:'Xóa' },
      ]);
      case 'bank': return common.concat([
        { fn:'bankEdit', icon:'fas fa-edit', label:'Sửa' },
        { fn:'bankDel', icon:'fas fa-trash', label:'Xóa' },
      ]);
      case 'cash': return common.concat([
        { fn:'cashEdit', icon:'fas fa-edit', label:'Sửa' },
        { fn:'cashDel', icon:'fas fa-trash', label:'Xóa' },
      ]);
      case 'wh-nhap': return common.concat([
        { fn:'whNhapEdit', icon:'fas fa-edit', label:'Sửa' },
        { fn:'whNhapDel', icon:'fas fa-trash', label:'Xóa' },
      ]);
      case 'wh-xuat': return common.concat([
        { fn:'whXuatEdit', icon:'fas fa-edit', label:'Sửa' },
        { fn:'whXuatDel', icon:'fas fa-trash', label:'Xóa' },
      ]);
      case 'partner': return common.concat([
        { fn:'partnerEdit', icon:'fas fa-edit', label:'Sửa' },
        { fn:'partnerDel', icon:'fas fa-trash', label:'Xóa' },
      ]);
      case 'category': return common.concat([
        { fn:'catEdit', icon:'fas fa-edit', label:'Sửa' },
        { fn:'catDel', icon:'fas fa-trash', label:'Xóa' },
      ]);
      default: return common;
    }
  }

  function _run(fn, id, extraIdx){
    _closeMenu();
    switch(fn){
      case 'clone_nk':          cloneNK(id); break;
      case 'clone_dmh':         cloneDMH(id); break;
      case 'clone_sale-order':  cloneSaleOrder(id); break;
      case 'clone_sale-voucher':cloneSaleVoucher(id); break;
      case 'clone_bank':        cloneBankVoucher(id); break;
      case 'clone_cash':        cloneCashVoucher(id); break;
      case 'clone_wh-nhap':     clonePhieuNhap(id); break;
      case 'clone_wh-xuat':     clonePhieuXuat(id); break;
      case 'clone_partner':     clonePartner(id); break;
      case 'clone_category':    cloneCategoryRow(id, +extraIdx); break;
      case 'openNK':   if(typeof PurchaseModule!=='undefined') PurchaseModule.openNK(id); break;
      case 'delNK':    if(typeof PurchaseModule!=='undefined') PurchaseModule.delNK(id); break;
      case 'ghiSoNK_toggle':
        var v=(AppData.purchaseVouchers||[]).find(function(x){return x.id===id;});
        if(v&&typeof PurchaseModule!=='undefined') PurchaseModule.toggleGhiSo(id,!v.daGhiSo); break;
      case 'openDMH':  if(typeof PurchaseModule!=='undefined') PurchaseModule.openDMH(id); break;
      case 'delDMH':   if(typeof PurchaseModule!=='undefined') PurchaseModule.delDMH(id); break;
      case 'openOrderForm':  if(typeof openOrderForm==='function')  openOrderForm(id); break;
      case 'deleteOrder':    if(typeof deleteOrder==='function')    deleteOrder(id); break;
      case 'openVoucherForm':if(typeof openVoucherForm==='function')openVoucherForm(id); break;
      case 'deleteVoucher':  if(typeof deleteVoucher==='function')  deleteVoucher(id); break;
      case 'bankEdit': if(typeof BankModule!=='undefined') BankModule.editPhieu(id); break;
      case 'bankDel':  if(typeof BankModule!=='undefined') BankModule.deletePhieu(id); break;
      case 'cashEdit': if(typeof CashModule!=='undefined') CashModule.editPhieu(id); break;
      case 'cashDel':  if(typeof CashModule!=='undefined') CashModule.deletePhieu(id); break;
      case 'whNhapEdit': if(typeof WarehouseModule!=='undefined') WarehouseModule.openNhap(id); break;
      case 'whNhapDel':  if(typeof WarehouseModule!=='undefined') WarehouseModule.delNhap(id); break;
      case 'whXuatEdit': if(typeof WarehouseModule!=='undefined') WarehouseModule.openXuat(id); break;
      case 'whXuatDel':  if(typeof WarehouseModule!=='undefined') WarehouseModule.delXuat(id); break;
      case 'partnerEdit': if(typeof openPartnerModal==='function') openPartnerModal(id); break;
      case 'partnerDel':  if(typeof deletePartner==='function')    deletePartner(id); break;
      case 'catEdit': if(typeof CategoriesModule!=='undefined') CategoriesModule.openForm(String(id),+extraIdx); break;
      case 'catDel':  if(typeof CategoriesModule!=='undefined') CategoriesModule.deleteRow(String(id),+extraIdx); break;
    }
  }

  function _closeMenu(){
    var m=document.getElementById('clone-menu'); if(m) m.remove();
  }

  function escSafe(s){ return String(s||'').replace(/'/g,"\\'"); }

  // Expose getPhieuNhap/Xuat cho CloneModule
  function getPhieuNhap(){ return AppData.whPhieuNhap||[]; }
  function getPhieuXuat(){ return AppData.whPhieuXuat||[]; }

  return {
    cloneNK, cloneDMH,
    cloneSaleOrder, cloneSaleVoucher,
    cloneBankVoucher, cloneCashVoucher,
    clonePhieuNhap, clonePhieuXuat,
    clonePartner, cloneCategoryRow,
    showMenu, _run, _closeMenu,
    getPhieuNhap, getPhieuXuat
  };
})();
