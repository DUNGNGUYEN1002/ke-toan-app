// ============================================================
// MODULE MUA HÀNG — phỏng theo MISA AMIS đầy đủ
// 5 loại chứng từ + Phân bổ chi phí mua hàng + Tính thuế NK
// ============================================================

var PurchaseModule = (function () {

  // ============================================================
  // STATE & CONSTANTS
  // ============================================================
  var _tab = 'nk';               // 'dmh' | 'nk'
  var _eDMH = null;
  var _eNK  = null;
  var _innerTab = 'hang-tien';   // hang-tien | thue | cp | cp-trc-hq | cp-ve-kho
  var _topTab = 'phieu';
  var _searchDMH = '', _searchNK = '';

  var _picker = null;
  var _allocModal = null;

  var LOAI_CT = [
    {key:'nhap-kho',      label:'Mua hàng trong nước nhập kho',          icon:'fa-warehouse',     prefix:'NK'},
    {key:'khong-qua-kho', label:'Mua hàng trong nước không qua kho',     icon:'fa-shopping-cart', prefix:'MH'},
    {key:'nhap-khau-kho', label:'Mua hàng nhập khẩu nhập kho',           icon:'fa-ship',          prefix:'NK'},
    {key:'nhap-khau-kk',  label:'Mua hàng nhập khẩu không qua kho',      icon:'fa-shopping-cart', prefix:'MH'},
    {key:'dich-vu',       label:'Mua dịch vụ',                            icon:'fa-concierge-bell',prefix:'MDV'}
  ];
  var NHAN_KEM   = ['Nhận kèm hóa đơn','Không nhận hóa đơn','Hóa đơn đến sau'];
  var PHUONG_THUC = ['Tiền mặt','Chuyển khoản','Thẻ','Khác'];
  var TINH_TRANG_DMH = ['Đang thực hiện','Hoàn thành','Hủy'];

  var TAB_CONFIG = {
    'nhap-kho':      {topTabs:['Phiếu nhập','Hóa đơn'],          innerTabs:[{k:'hang-tien',l:'Hàng tiền'},{k:'cp',l:'Chi phí mua hàng'}]},
    'khong-qua-kho': {topTabs:['Chứng từ ghi nợ','Hóa đơn'],      innerTabs:[{k:'hang-tien',l:'Hàng tiền'},{k:'cp',l:'Chi phí mua hàng'}]},
    'nhap-khau-kho': {topTabs:['Phiếu nhập','Hóa đơn'],          innerTabs:[{k:'hang-tien',l:'Hàng tiền'},{k:'thue',l:'Thuế'},{k:'cp-trc-hq',l:'Phí trước hải quan'},{k:'cp-ve-kho',l:'Phí hàng về kho'}]},
    'nhap-khau-kk':  {topTabs:['Chứng từ ghi nợ','Hóa đơn'],      innerTabs:[{k:'hang-tien',l:'Hàng tiền'},{k:'thue',l:'Thuế'},{k:'cp-trc-hq',l:'Phí trước hải quan'}]},
    'dich-vu':       {topTabs:null,                              innerTabs:[{k:'hang-tien',l:'Hạch toán'}]}
  };

  // Tab thanh toán động: hiện khi chọn "Thanh toán ngay"
  function getPaymentTabLabel(phuongThuc){
    if (phuongThuc==='Tiền mặt') return {k:'phieu-chi', l:'Phiếu chi', icon:'fas fa-money-bill'};
    if (phuongThuc==='Chuyển khoản') return {k:'unc', l:'Ủy nhiệm chi', icon:'fas fa-university'};
    if (phuongThuc==='Thẻ') return {k:'the', l:'Thanh toán thẻ', icon:'fas fa-credit-card'};
    return {k:'phieu-chi', l:'Phiếu chi', icon:'fas fa-money-bill'};
  }

  var LOAI_THUE = [
    {ma:'NK',   ten:'Thuế nhập khẩu',     tkNo:'1521', tkCo:'3333',  donVi:'%'},
    {ma:'TTDB', ten:'Thuế tiêu thụ ĐB',   tkNo:'1521', tkCo:'3332',  donVi:'%'},
    {ma:'BVMT', ten:'Thuế bảo vệ MT',     tkNo:'1521', tkCo:'33381', donVi:'số tiền'},
    {ma:'CBPG', ten:'Thuế chống bán phá', tkNo:'1521', tkCo:'33383', donVi:'%'},
    {ma:'GTGT', ten:'Thuế GTGT hàng NK',  tkNo:'1331', tkCo:'33312', donVi:'%'}
  ];

  // ============================================================
  // HELPERS
  // ============================================================
  function fmt(n){ return Math.round(+n||0).toLocaleString('vi-VN'); }
  function fmtN(n,d){ d = d||0; return (+n||0).toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d}); }
  function parseN(s){ return parseFloat(String(s||'').replace(/[^\d.-]/g,''))||0; }
  function todayStr(){ var d=new Date(); return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear(); }
  function todayFullStr(){ return todayStr()+' '+new Date().toTimeString().slice(0,8); }
  function escAttr(s){ return String(s||'').replace(/"/g,'&quot;'); }
  function toISODate(s){
    if (!s) return '';
    s = String(s).split(' ')[0];
    var p = s.split('/');
    if (p.length===3) return p[2]+'-'+('0'+p[1]).slice(-2)+'-'+('0'+p[0]).slice(-2);
    return s;
  }
  function fromISODate(iso){
    if (!iso) return '';
    var p = iso.split('-');
    if (p.length!==3) return iso;
    return p[2]+'/'+p[1]+'/'+p[0];
  }

  function nextId(prefix, list){
    var max = 0;
    list.forEach(function(x){
      if (x.id && x.id.indexOf(prefix)===0) {
        var n = parseInt(x.id.slice(prefix.length))||0;
        if (n>max) max = n;
      }
    });
    return prefix + ('00000'+(max+1)).slice(-5);
  }

  function getNCC(code){ return (AppData.partners||[]).find(function(p){return p.code===code && p.isSupplier;}); }
  function getVatTu(ma){ return (AppData.vatTu||[]).find(function(v){return v.ma===ma;}); }
  function getKho(ma){ return (AppData.khoVatTu||[]).find(function(k){return k.ma===ma;}); }

  // ============================================================
  // RENDER ROOT
  // ============================================================
  function render(){
    return '<div class="purchase-wrap">' +
      '<div class="purchase-subtabs">' +
        '<button class="psub-tab '+(_tab==='dmh'?'active':'')+'" onclick="PurchaseModule.switchTab(\'dmh\')"><i class="fas fa-file-alt"></i> Đơn mua hàng</button>' +
        '<button class="psub-tab '+(_tab==='nk'?'active':'')+'" onclick="PurchaseModule.switchTab(\'nk\')"><i class="fas fa-warehouse"></i> Chứng từ mua hàng</button>' +
      '</div>' +
      '<div id="pur-content">'+(_tab==='dmh'?listDMH():listNK())+'</div>' +
    '</div>';
  }

  function switchTab(t){
    _tab = t;
    document.getElementById('pur-content').innerHTML = (t==='dmh'?listDMH():listNK());
    document.querySelectorAll('.psub-tab').forEach(function(b,i){
      b.classList.toggle('active', (i===0 && t==='dmh')||(i===1 && t==='nk'));
    });
  }
  function reList(){
    document.getElementById('pur-content').innerHTML = (_tab==='dmh'?listDMH():listNK());
  }

  // ============================================================
  // LIST: ĐƠN MUA HÀNG (DMH)
  // ============================================================
  function listDMH(){
    var list = (AppData.purchases||[]).filter(function(d){
      if (!_searchDMH) return true;
      var s = _searchDMH.toLowerCase();
      return ((d.id||'')+' '+(d.tenNcc||'')+' '+(d.dienGiai||'')+' '+(d.donDatHang||'')).toLowerCase().indexOf(s)>=0;
    });
    return '<div class="misa-list-wrap">' +
      '<div class="misa-toolbar">' +
        '<div class="misa-toolbar-left">' +
          '<button class="misa-btn-primary" onclick="PurchaseModule.openDMH(null)"><i class="fas fa-plus"></i> Thêm mới</button>' +
          '<button class="misa-btn-default" onclick="PurchaseModule.reList()"><i class="fas fa-sync"></i> Làm mới</button>' +
        '</div>' +
        '<div class="misa-toolbar-right">' +
          '<div class="misa-search"><i class="fas fa-search"></i><input placeholder="Tìm đơn mua hàng..." value="'+escAttr(_searchDMH)+'" oninput="PurchaseModule.searchDMH(this.value)"/></div>' +
        '</div>' +
      '</div>' +
      '<div class="misa-table-wrap"><table class="misa-table">' +
        '<thead><tr>' +
          '<th style="width:36px"><input type="checkbox"/></th>' +
          '<th>Số đơn hàng</th><th>Ngày đặt</th>' +
          '<th>Nhà cung cấp</th><th>Số PO</th><th>Diễn giải</th>' +
          '<th>Tình trạng</th><th class="num">Tổng tiền</th>' +
          '<th style="width:120px">Thao tác</th>' +
        '</tr></thead>' +
        '<tbody id="dmh-list">' +
          (list.length?list.map(function(d){
            var st = d.tinhTrang==='Hoàn thành'?'st-done':d.tinhTrang==='Hủy'?'st-cancel':'st-active';
            return '<tr style="cursor:pointer" onclick="PurchaseModule.openDMH(\''+d.id+'\')">' +
              '<td onclick="event.stopPropagation()"><input type="checkbox"/></td>' +
              '<td class="link-cell">'+d.id+'</td>' +
              '<td>'+(d.ngay||d.date||'')+'</td>' +
              '<td>'+(d.tenNcc||d.supplierName||'')+'</td>' +
              '<td><b>'+(d.donDatHang||'')+'</b></td>' +
              '<td>'+(d.dienGiai||'')+'</td>' +
              '<td><span class="status-tag '+st+'">'+(d.tinhTrang||'')+'</span></td>' +
              '<td class="num">'+fmt(d.tongTien||d.total||0)+'</td>' +
              '<td onclick="event.stopPropagation()">' +
                '<button class="act-btn" title="Sửa" onclick="PurchaseModule.openDMH(\''+d.id+'\')"><i class="fas fa-edit"></i></button>' +
                '<button class="act-btn" title="Lập CT mua hàng" onclick="PurchaseModule.dmhToNK(\''+d.id+'\')"><i class="fas fa-warehouse"></i></button>' +
                '<button class="act-btn" title="Nhân bản" onclick="CloneModule.showMenu(event,\'dmh\',\''+d.id+'\')" style="color:#9b59b6"><i class="fas fa-copy"></i></button>' +
                '<button class="act-btn danger" title="Xóa" onclick="PurchaseModule.delDMH(\''+d.id+'\')"><i class="fas fa-trash"></i></button>' +
              '</td>' +
            '</tr>';
          }).join('') :
          '<tr><td colspan="9" class="ob-empty"><i class="fas fa-inbox"></i><br>Chưa có đơn mua hàng</td></tr>') +
        '</tbody>' +
      '</table></div>' +
      '<div class="misa-pagination"><span>Tổng: <b>'+list.length+'</b> bản ghi</span></div>' +
    '</div>';
  }

  function searchDMH(q){ _searchDMH = q; document.getElementById('pur-content').innerHTML = listDMH(); }

  // ============================================================
  // LIST: CHỨNG TỪ MUA HÀNG (NK)
  // ============================================================
  function listNK(){
    var list = (AppData.purchaseVouchers||[]).filter(function(d){
      if (!_searchNK) return true;
      var s = _searchNK.toLowerCase();
      return ((d.id||'')+' '+(d.tenNcc||'')+' '+(d.dienGiai||'')).toLowerCase().indexOf(s)>=0;
    });
    return '<div class="misa-list-wrap">' +
      '<div class="misa-toolbar">' +
        '<div class="misa-toolbar-left">' +
          '<div style="position:relative">' +
            '<button class="misa-btn-primary" id="btn-them-ct" onclick="PurchaseModule.toggleAddMenu()"><i class="fas fa-plus"></i> Thêm mới <i class="fas fa-caret-down" style="margin-left:4px;font-size:11px"></i></button>' +
            '<div id="add-ct-menu" style="display:none;position:absolute;top:100%;left:0;background:#fff;border:1px solid #d6e1ed;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.1);z-index:100;min-width:280px;padding:4px 0;margin-top:4px">' +
              LOAI_CT.map(function(l){
                return '<div class="add-ct-item" onclick="PurchaseModule.openNK(null,\''+l.key+'\')">'+
                  '<i class="fas '+l.icon+'" style="color:#4a89dc;width:18px"></i> '+l.label+'</div>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<button class="misa-btn-default" onclick="PurchaseModule.reList()"><i class="fas fa-sync"></i> Làm mới</button>' +
        '</div>' +
        '<div class="misa-toolbar-right">' +
          '<button class="misa-btn-default" onclick="navigate(\'purchase-reports\')" style="color:#4a89dc"><i class="fas fa-chart-bar"></i> Báo cáo CN</button>' +
          '<div class="misa-search"><i class="fas fa-search"></i><input placeholder="Tìm chứng từ..." value="'+escAttr(_searchNK)+'" oninput="PurchaseModule.searchNK(this.value)"/></div>' +
        '</div>' +
      '</div>' +
      '<div class="misa-table-wrap"><table class="misa-table">' +
        '<thead><tr>' +
          '<th style="width:36px"><input type="checkbox"/></th>' +
          '<th>Số phiếu</th><th>Ngày HT</th>' +
          '<th>Loại CT</th><th>Nhà cung cấp</th>' +
          '<th>Diễn giải</th>' +
          '<th class="num">Tổng tiền hàng</th>' +
          '<th class="num">CP phân bổ</th>' +
          '<th class="num">Thuế</th>' +
          '<th class="num">Tổng thanh toán</th>' +
          '<th>Trạng thái</th>' +
          '<th style="width:100px">Thao tác</th>' +
        '</tr></thead>' +
        '<tbody>' +
          (list.length?list.map(function(ct){
            var loaiObj = LOAI_CT.find(function(l){return l.key===ct.loai;}) || {label:ct.loai};
            var totalThue = (ct.tongThueGTGT||0)+(ct.tongNK||0)+(ct.tongTTDB||0)+(ct.tongBVMT||0)+(ct.tongCBPG||0);
            return '<tr style="cursor:pointer" onclick="PurchaseModule.openNK(\''+ct.id+'\')">' +
              '<td onclick="event.stopPropagation()"><input type="checkbox"/></td>' +
              '<td class="link-cell">'+ct.id+'</td>' +
              '<td>'+(ct.ngayHT||ct.ngay||'').split(' ')[0]+'</td>' +
              '<td><span class="loai-ct-badge">'+loaiObj.label+'</span></td>' +
              '<td>'+(ct.tenNcc||'—')+'</td>' +
              '<td>'+(ct.dienGiai||'')+'</td>' +
              '<td class="num">'+fmt(ct.tongTienHang||0)+'</td>' +
              '<td class="num">'+fmt(ct.tongCPMH||0)+'</td>' +
              '<td class="num">'+fmt(totalThue)+'</td>' +
              '<td class="num"><b>'+fmt(ct.tongTT||0)+'</b></td>' +
              '<td>'+(ct.daGhiSo
                  ? '<span class="status-tag st-done">Đã ghi sổ</span>'
                  : '<span class="status-tag st-active">Chưa ghi</span>')+'</td>' +
              '<td onclick="event.stopPropagation()" style="white-space:nowrap">' +
                '<button class="act-btn" title="Sửa" onclick="PurchaseModule.openNK(\''+ct.id+'\')"><i class="fas fa-edit"></i></button>' +
                '<button class="act-btn" title="Nhân bản" onclick="CloneModule.showMenu(event,\'nk\',\''+ct.id+'\')" style="color:#9b59b6"><i class="fas fa-copy"></i></button>' +
                (ct.daGhiSo
                  ? '<button class="act-btn" style="color:#e67e22" title="Bỏ ghi sổ" onclick="PurchaseModule.toggleGhiSo(\''+ct.id+'\',false)"><i class="fas fa-undo"></i></button>'
                  : '<button class="act-btn" style="color:#27ae60" title="Ghi sổ" onclick="PurchaseModule.toggleGhiSo(\''+ct.id+'\',true)"><i class="fas fa-check-double"></i></button>') +
                '<button class="act-btn danger" title="Xóa" onclick="PurchaseModule.delNK(\''+ct.id+'\')"><i class="fas fa-trash"></i></button>' +
              '</td>' +
            '</tr>';
          }).join('') :
          '<tr><td colspan="12" class="ob-empty"><i class="fas fa-inbox"></i><br>Chưa có chứng từ</td></tr>') +
        '</tbody>' +
      '</table></div>' +
      '<div class="misa-pagination"><span>Tổng: <b>'+list.length+'</b> bản ghi</span></div>' +
    '</div>';
  }

  function searchNK(q){ _searchNK = q; document.getElementById('pur-content').innerHTML = listNK(); }

  function toggleAddMenu(){
    var m = document.getElementById('add-ct-menu');
    var open = m.style.display==='none';
    m.style.display = open?'block':'none';
    if (open) {
      setTimeout(function(){
        document.addEventListener('click', function h(e){
          var btn = document.getElementById('btn-them-ct');
          if (!btn || !btn.contains(e.target)) {
            if (m) m.style.display='none';
            document.removeEventListener('click', h);
          }
        });
      }, 50);
    }
  }

  // ============================================================
  // FORM: ĐƠN MUA HÀNG (DMH)
  // ============================================================
  function openDMH(id){
    if (id) {
      var src = (AppData.purchases||[]).find(function(d){return d.id===id;});
      if (!src) return;
      _eDMH = JSON.parse(JSON.stringify(src));
      _eDMH.hangHoa = _eDMH.hangHoa || _eDMH.items || [];
    } else {
      _eDMH = {
        id: nextId('DMH', AppData.purchases||[]),
        ngay: todayStr(),
        ncc:'', tenNcc:'', maSoThue:'', diaChi:'', nguoiLienHe:'',
        nvMuaHang:'', tenNvMuaHang:'',
        dienGiai:'',
        tinhTrang:'Đang thực hiện',
        dieuKhoan:'', soNgayNo:'', ngayGiao:'',
        donDatHang:'',
        tongTien:0,
        hangHoa:[blankRowDMH()]
      };
    }
    document.getElementById('pur-content').innerHTML = formDMH();
    rcDMH();
  }

  function blankRowDMH(){
    return {ma:'', ten:'', dvt:'', soLuong:0, soLuongNhan:0, donGia:0, thanhTien:0,
            thueSuat:8, tienThue:0, congTrinh:'', donDatHang:'', kheUocVay:'', khoanMucCP:''};
  }

  function formDMH(){
    var d = _eDMH;
    return '<div class="misa-form-wrap">' +
      // TOPBAR
      '<div class="misa-form-topbar">' +
        '<div class="misa-form-topbar-left">' +
          '<button class="misa-back-btn" onclick="PurchaseModule.reList()"><i class="fas fa-chevron-left"></i></button>' +
          '<div class="misa-form-title"><i class="fas fa-file-alt"></i><span>Đơn mua hàng <b>'+d.id+'</b></span></div>' +
          '<div class="misa-so-input-wrap"><i class="fas fa-search"></i>' +
            '<input class="misa-so-input" placeholder="Số đơn đặt hàng (PO)..." value="'+escAttr(d.donDatHang||'')+'" oninput="_eDMH_set(\'donDatHang\', this.value)"/>' +
          '</div>' +
        '</div>' +
        '<div class="misa-form-topbar-right">' +
          '<span class="misa-total-label">Tổng tiền thanh toán</span>' +
          '<span class="misa-total-big" id="dmh-top">'+fmt(d.tongTien||0)+'</span>' +
          '<button class="misa-btn-icon" onclick="PurchaseModule.reList()"><i class="fas fa-times"></i></button>' +
        '</div>' +
      '</div>' +
      // BODY
      '<div class="misa-form-body">' +
        '<div class="misa-form-grid-4">' +
          fieldNCC(d, '_eDMH') +
          '<div class="misa-field"><label>Ngày đơn hàng</label>' +
            '<input type="date" class="misa-input" value="'+toISODate(d.ngay)+'" onchange="_eDMH_setDate(\'ngay\', this.value)"/></div>' +
        '</div>' +
        '<div class="misa-form-grid-4">' +
          '<div class="misa-field"><label>Mã số thuế</label>' +
            '<input class="misa-input" value="'+escAttr(d.maSoThue||'')+'" oninput="_eDMH_set(\'maSoThue\', this.value)"/></div>' +
          '<div class="misa-field span2"><label>Địa chỉ</label>' +
            '<input class="misa-input" value="'+escAttr(d.diaChi||'')+'" oninput="_eDMH_set(\'diaChi\', this.value)"/></div>' +
          '<div class="misa-field"><label>Số đơn hàng</label>' +
            '<input class="misa-input" value="'+d.id+'" readonly/></div>' +
        '</div>' +
        '<div class="misa-form-grid-4">' +
          '<div class="misa-field"><label>Người liên hệ</label>' +
            '<input class="misa-input" value="'+escAttr(d.nguoiLienHe||'')+'" oninput="_eDMH_set(\'nguoiLienHe\', this.value)"/></div>' +
          '<div class="misa-field span2"><label>Diễn giải</label>' +
            '<input class="misa-input" value="'+escAttr(d.dienGiai||'')+'" oninput="_eDMH_set(\'dienGiai\', this.value)"/></div>' +
          '<div class="misa-field"><label>Tình trạng <span style="color:red">*</span></label>' +
            '<select class="misa-select" onchange="_eDMH_set(\'tinhTrang\', this.value)">' +
              TINH_TRANG_DMH.map(function(s){return '<option '+(d.tinhTrang===s?'selected':'')+'>'+s+'</option>';}).join('') +
            '</select></div>' +
        '</div>' +
        '<div class="misa-form-grid-4">' +
          fieldNV(d, '_eDMH') +
          '<div class="misa-field"><label>Điều khoản thanh toán</label>' +
            '<input class="misa-input" value="'+escAttr(d.dieuKhoan||'')+'" oninput="_eDMH_set(\'dieuKhoan\', this.value)" placeholder="VD: 30 ngày"/></div>' +
          '<div class="misa-field"><label>Số ngày được nợ</label>' +
            '<input type="number" class="misa-input" value="'+(d.soNgayNo||'')+'" oninput="_eDMH_set(\'soNgayNo\', +this.value||0)"/></div>' +
          '<div class="misa-field"><label>Ngày giao hàng dự kiến</label>' +
            '<input type="date" class="misa-input" value="'+toISODate(d.ngayGiao||'')+'" onchange="_eDMH_setDate(\'ngayGiao\', this.value)"/></div>' +
        '</div>' +
        // BẢNG HÀNG HÓA
        '<div class="misa-section-bar">' +
          '<div class="misa-inner-tabs"><span class="misa-inner-tab active">Hàng hoá</span></div>' +
          '<div class="misa-section-right">' +
            '<span class="misa-label-sm">Loại tiền</span>' +
            '<select class="misa-select-sm"><option>VND</option></select>' +
          '</div>' +
        '</div>' +
        '<div class="misa-table-scroll"><table class="misa-form-table">' +
          '<thead><tr>' +
            '<th style="width:30px">#</th>' +
            '<th style="width:120px">Mã hàng</th>' +
            '<th style="min-width:200px">Tên hàng</th>' +
            '<th style="width:48px">ĐVT</th>' +
            '<th style="width:90px">Số lượng</th>' +
            '<th style="width:90px">SL nhận</th>' +
            '<th style="width:110px">Đơn giá</th>' +
            '<th style="width:110px">Thành tiền</th>' +
            '<th style="width:52px">%Thuế</th>' +
            '<th style="width:108px">Tiền thuế</th>' +
            '<th style="width:100px">Công trình</th>' +
            '<th style="width:100px">Đơn đặt hàng</th>' +
            '<th style="width:100px">KMCP</th>' +
            '<th style="width:32px"></th>' +
          '</tr></thead>' +
          '<tbody id="dmh-rows">'+
            d.hangHoa.map(function(h,i){return rowDMH(h,i);}).join('') +
          '</tbody>' +
        '</table></div>' +
        '<div class="misa-row-actions">' +
          '<button class="misa-btn-ghost" onclick="PurchaseModule.addRowDMH()"><i class="fas fa-plus"></i> Thêm dòng</button>' +
          '<button class="misa-btn-ghost" onclick="PurchaseModule.clearRowsDMH()"><i class="fas fa-trash-alt"></i> Xóa hết dòng</button>' +
          '<span class="row-count ml-auto">Tổng: <b id="dmh-rc">'+d.hangHoa.length+'</b> bản ghi</span>' +
        '</div>' +
        // FOOTER
        '<div class="misa-form-footer">' +
          '<div class="misa-footer-left">' +
            '<div class="misa-field" style="max-width:400px"><label>Ghi chú</label>' +
              '<textarea class="misa-textarea" rows="3" oninput="_eDMH_set(\'ghiChu\', this.value)">'+escAttr(d.ghiChu||'')+'</textarea></div>' +
          '</div>' +
          '<div class="misa-summary-box">' +
            '<div class="sum-row"><span>Tổng tiền hàng</span><span id="dmh-s1">0</span></div>' +
            '<div class="sum-row"><span>Tiền chiết khấu</span><span>0</span></div>' +
            '<div class="sum-row"><span>Thuế GTGT</span><span id="dmh-s2">0</span></div>' +
            '<div class="sum-row sum-total"><span>Tổng tiền thanh toán</span><span id="dmh-s3">0</span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      // BOTTOMBAR
      '<div class="misa-form-bottombar">' +
        '<div class="misa-status-info"><i class="fas fa-info-circle" style="color:#6b7a8d"></i> ' +
          '<span style="font-size:12px;color:#6b7a8d">F3 - Tìm nhanh, F9 - Thêm nhanh</span></div>' +
        '<div class="misa-bottom-actions">' +
          '<button class="misa-btn-default" onclick="PurchaseModule.reList()"><i class="fas fa-ban"></i> Hủy</button>' +
          '<button class="misa-btn-default" onclick="PurchaseModule.dmhToCT()"><i class="fas fa-warehouse"></i> Lập chứng từ mua hàng</button>' +
          '<button class="misa-btn-primary" onclick="PurchaseModule.saveDMH(false)"><i class="fas fa-save"></i> Cất</button>' +
          '<button class="misa-btn-primary" onclick="PurchaseModule.saveDMH(true)"><i class="fas fa-save"></i> Cất và Đóng</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  // Field NCC dùng chung
  function fieldNCC(d, formVar){
    return '<div class="misa-field"><label>Mã nhà cung cấp</label>' +
      '<div class="misa-lookup-input">' +
        '<input class="misa-input" value="'+escAttr(d.ncc||'')+'" oninput="'+formVar+'_set(\'ncc\', this.value)"/>' +
        '<button class="misa-lookup-icon" onclick="PurchaseModule.openPickerNCC(\''+formVar+'\')" title="Chọn NCC"><i class="fas fa-search"></i></button>' +
      '</div>' +
    '</div>' +
    '<div class="misa-field span2"><label>Tên nhà cung cấp</label>' +
      '<input class="misa-input" value="'+escAttr(d.tenNcc||'')+'" oninput="'+formVar+'_set(\'tenNcc\', this.value)"/></div>';
  }

  function fieldNV(d, formVar){
    return '<div class="misa-field"><label>Nhân viên mua hàng</label>' +
      '<div class="misa-lookup-input">' +
        '<input class="misa-input" value="'+escAttr((d.nvMuaHang||'')+(d.tenNvMuaHang?' - '+d.tenNvMuaHang:''))+'" readonly/>' +
        '<button class="misa-lookup-icon" onclick="PurchaseModule.openPickerNV(\''+formVar+'\')"><i class="fas fa-search"></i></button>' +
      '</div>' +
    '</div>';
  }

  // Row trong bảng DMH
  function rowDMH(h, i){
    return '<tr class="misa-form-row">' +
      '<td class="row-num">'+(i+1)+'</td>' +
      // Mã hàng (lookup)
      '<td><div class="cell-lookup">' +
        '<input class="cell-input" value="'+escAttr(h.ma||'')+'" oninput="PurchaseModule.onChangeRowDMH('+i+',\'ma\',this.value)"/>' +
        '<button class="cell-lookup-btn" onclick="PurchaseModule.pickVatTu('+i+',\'dmh\')"><i class="fas fa-search"></i></button>' +
      '</div></td>' +
      '<td><input class="cell-input" value="'+escAttr(h.ten||'')+'" oninput="PurchaseModule.onChangeRowDMH('+i+',\'ten\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.dvt||'')+'" style="width:42px" oninput="PurchaseModule.onChangeRowDMH('+i+',\'dvt\',this.value)"/></td>' +
      '<td><input class="cell-input r" value="'+(h.soLuong||0)+'" oninput="PurchaseModule.onChangeRowDMH('+i+',\'soLuong\',+this.value||0); PurchaseModule.calcDMH('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+(h.soLuongNhan||0)+'" oninput="PurchaseModule.onChangeRowDMH('+i+',\'soLuongNhan\',+this.value||0)"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.donGia||0)+'" oninput="PurchaseModule.onChangeRowDMH('+i+',\'donGia\', PurchaseModule._parseN(this.value)); PurchaseModule.calcDMH('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.thanhTien||0)+'" id="d-tt-'+i+'" readonly/></td>' +
      '<td><input class="cell-input c" value="'+(h.thueSuat||0)+'" style="width:42px" oninput="PurchaseModule.onChangeRowDMH('+i+',\'thueSuat\',+this.value||0); PurchaseModule.calcDMH('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.tienThue||0)+'" id="d-tax-'+i+'" readonly/></td>' +
      // Công trình
      '<td><div class="cell-lookup"><input class="cell-input" value="'+escAttr(h.congTrinh||'')+'" oninput="PurchaseModule.onChangeRowDMH('+i+',\'congTrinh\',this.value)"/>' +
        '<button class="cell-lookup-btn" onclick="PurchaseModule.pickRowVal(\'_eDMH\','+i+',\'congTrinh\')"><i class="fas fa-search"></i></button></div></td>' +
      // PO
      '<td><div class="cell-lookup"><input class="cell-input" value="'+escAttr(h.donDatHang||'')+'" oninput="PurchaseModule.onChangeRowDMH('+i+',\'donDatHang\',this.value)"/>' +
        '<button class="cell-lookup-btn" onclick="PurchaseModule.pickRowVal(\'_eDMH\','+i+',\'donDatHang\')"><i class="fas fa-search"></i></button></div></td>' +
      // KMCP
      '<td><div class="cell-lookup"><input class="cell-input" value="'+escAttr(h.khoanMucCP||'')+'" oninput="PurchaseModule.onChangeRowDMH('+i+',\'khoanMucCP\',this.value)"/>' +
        '<button class="cell-lookup-btn" onclick="PurchaseModule.pickRowVal(\'_eDMH\','+i+',\'khoanMucCP\')"><i class="fas fa-search"></i></button></div></td>' +
      '<td><button class="row-del-btn" onclick="PurchaseModule.delRowDMH('+i+')"><i class="fas fa-times"></i></button></td>' +
    '</tr>';
  }

  function calcDMH(i){
    var h = _eDMH.hangHoa[i];
    h.thanhTien = Math.round((h.soLuong||0)*(h.donGia||0));
    h.tienThue  = Math.round(h.thanhTien*(h.thueSuat||0)/100);
    var t = document.getElementById('d-tt-'+i); if (t) t.value = fmt(h.thanhTien);
    var x = document.getElementById('d-tax-'+i); if (x) x.value = fmt(h.tienThue);
    rcDMH();
  }
  function rcDMH(){
    if (!_eDMH) return;
    var s1 = _eDMH.hangHoa.reduce(function(a,h){return a+(h.thanhTien||0);},0);
    var s2 = _eDMH.hangHoa.reduce(function(a,h){return a+(h.tienThue||0);},0);
    var s3 = s1+s2;
    _eDMH.tongTien = s3;
    var el;
    if (el=document.getElementById('dmh-s1')) el.textContent = fmt(s1);
    if (el=document.getElementById('dmh-s2')) el.textContent = fmt(s2);
    if (el=document.getElementById('dmh-s3')) el.textContent = fmt(s3);
    if (el=document.getElementById('dmh-top')) el.textContent = fmt(s3);
  }

  function onChangeRowDMH(i, field, val){
    if (!_eDMH || !_eDMH.hangHoa[i]) return;
    _eDMH.hangHoa[i][field] = val;
    // Auto-fill khi user nhập mã hàng đúng
    if (field==='ma') {
      var v = getVatTu(val);
      if (v) {
        _eDMH.hangHoa[i].ten = v.ten;
        _eDMH.hangHoa[i].dvt = v.dvt;
        _eDMH.hangHoa[i].donGia = v.giaMuaGanNhat||0;
        _eDMH.hangHoa[i].thueSuat = v.thueSuat||0;
        document.getElementById('pur-content').innerHTML = formDMH();
        rcDMH();
      }
    }
  }
  function addRowDMH(){
    _eDMH.hangHoa.push(blankRowDMH());
    document.getElementById('pur-content').innerHTML = formDMH();
    rcDMH();
  }
  function delRowDMH(i){
    if (_eDMH.hangHoa.length<=1) { _eDMH.hangHoa[0]=blankRowDMH(); }
    else _eDMH.hangHoa.splice(i,1);
    document.getElementById('pur-content').innerHTML = formDMH();
    rcDMH();
  }
  function clearRowsDMH(){
    _eDMH.hangHoa = [blankRowDMH()];
    document.getElementById('pur-content').innerHTML = formDMH();
    rcDMH();
  }

  function saveDMH(close){
    if (!_eDMH) return;
    if (!AppData.purchases) AppData.purchases = [];
    var idx = AppData.purchases.findIndex(function(d){return d.id===_eDMH.id;});
    // Sync vào cả items để banking dùng
    _eDMH.items = _eDMH.hangHoa;
    _eDMH.total = _eDMH.tongTien;
    _eDMH.totalAmount = _eDMH.tongTien;
    _eDMH.supplier = _eDMH.ncc;
    _eDMH.supplierCode = _eDMH.ncc;
    _eDMH.supplierName = _eDMH.tenNcc;
    _eDMH.date = _eDMH.ngay;
    if (idx>=0) AppData.purchases[idx] = _eDMH;
    else AppData.purchases.unshift(_eDMH);
    if (typeof showToast==='function') showToast('Đã cất đơn mua hàng '+_eDMH.id, 'success');
    if (close) { _eDMH = null; reList(); }
  }

  function delDMH(id){
    if (!confirm('Xóa đơn mua hàng '+id+'?')) return;
    AppData.purchases = (AppData.purchases||[]).filter(function(d){return d.id!==id;});
    reList();
    if (typeof showToast==='function') showToast('Đã xóa '+id, 'success');
  }

  function dmhToNK(id){
    var d = (AppData.purchases||[]).find(function(x){return x.id===id;});
    if (!d) return;
    _tab = 'nk';
    var src = JSON.parse(JSON.stringify(d));
    src.hangHoa = src.hangHoa || src.items || [];
    _eNK = buildNKFromDMH(src);
    document.querySelectorAll('.psub-tab').forEach(function(b,i){
      b.classList.toggle('active', i===1);
    });
    document.getElementById('pur-content').innerHTML = formNK();
    rcNK();
  }

  function dmhToCT(){
    if (!_eDMH) return;
    saveDMH(false);   // lưu trước
    _tab = 'nk';
    _eNK = buildNKFromDMH(_eDMH);
    document.querySelectorAll('.psub-tab').forEach(function(b,i){
      b.classList.toggle('active', i===1);
    });
    document.getElementById('pur-content').innerHTML = formNK();
    rcNK();
  }

  function buildNKFromDMH(d){
    var allRows = d.hangHoa || [];

    // Tách dòng hàng hóa thật vs dòng CPMH
    var hangHoaThat = allRows.filter(function(h){
      return h.ma && h.ma.toUpperCase() !== 'CPMH';
    });
    var dongCPMH = allRows.filter(function(h){
      return h.ma && h.ma.toUpperCase() === 'CPMH';
    });

    // Tạo chiPhiMuaHang từ các dòng CPMH trong DMH
    var chiPhiMuaHang = dongCPMH.map(function(h, rowIdx){
      return {
        _hangKey: 'hang-tien-' + (hangHoaThat.length + rowIdx),
        dienGiai: h.ten || 'Chi phí mua hàng',
        tkNo: h.tkKho || '1562',
        tkCo: '331',
        soTien: h.thanhTien || 0,
        ncc: d.ncc || '',
        tenNcc: d.tenNcc || '',
        ghiChu: '',
        daPhanBo: false,
        type: 'hang-tien'
      };
    });

    // Map hangHoa NK: chỉ gồm hàng hóa thật
    var hangHoaNK = hangHoaThat.map(function(h){
      return {
        ma:h.ma, ten:h.ten, kho:'K01', tkKho:'1561', tkCongNo:'331',
        dvt:h.dvt, soLuong:h.soLuong, donGia:h.donGia, thanhTien:h.thanhTien,
        thueSuat:h.thueSuat||0, tienThue:h.tienThue||0, tkThue:'1331',
        thueNK:0, thueTTDB:0, thueBVMT:0, thueCBPG:0, thueGTGT:h.tienThue||0, tkThueGTGT:'1331',
        cpPhanBo:0, giaTriNhapKho:h.thanhTien||0,
        congTrinh:h.congTrinh||'', donDatHang:h.donDatHang||d.donDatHang||'',
        kheUocVay:'', khoanMucCP:h.khoanMucCP||''
      };
    });

    // Thêm lại dòng CPMH vào cuối hangHoa NK để hiển thị trực quan
    // (sẽ bị filter trong phân bổ và nhập kho)
    var dongCPMH_NK = dongCPMH.map(function(h){
      return {
        ma: 'CPMH', ten: h.ten || 'Chi phí mua hàng',
        kho: h.kho||'K01', tkKho: h.tkKho||'1562', tkCongNo:'331',
        dvt: h.dvt||'Gói', soLuong: h.soLuong||1,
        donGia: h.donGia||0, thanhTien: h.thanhTien||0,
        thueSuat: h.thueSuat||0, tienThue: h.tienThue||0, tkThue:'1331',
        thueNK:0, thueTTDB:0, thueBVMT:0, thueCBPG:0, thueGTGT:0, tkThueGTGT:'1331',
        cpPhanBo:0, giaTriNhapKho:0,
        congTrinh:h.congTrinh||'', donDatHang:h.donDatHang||d.donDatHang||'',
        kheUocVay:'', khoanMucCP:h.khoanMucCP||''
      };
    });

    var nk = {
      id: nextId('NK', AppData.purchaseVouchers||[]),
      loai: 'nhap-kho',
      ngayHT: todayFullStr(), ngayCT: todayStr(),
      ncc: d.ncc, tenNcc: d.tenNcc, maSoThue: d.maSoThue||'',
      diaChi: d.diaChi||'', nguoiGiaoHang: '',
      nvMuaHang: d.nvMuaHang||'', tenNvMuaHang: d.tenNvMuaHang||'',
      dienGiai: d.dienGiai||('Mua hàng theo ĐMH '+d.id),
      dieuKhoan: d.dieuKhoan||'', soNgayNo: d.soNgayNo||0, hanThanhToan:'',
      thanhToan: 'Chưa thanh toán', phuongThuc: 'Chuyển khoản',
      nhanKemHoaDon: 'Nhận kèm hóa đơn',
      loaiTien:'VND', tyGia:1, chietKhau:0,
      poRef: d.id,
      hangHoa: hangHoaNK.concat(dongCPMH_NK),
      chiPhiMuaHang: chiPhiMuaHang,
      thueNK:[],
      tongTienHang:0, tongThueGTGT:0, tongCPMH:0,
      tongNK:0, tongTTDB:0, tongBVMT:0, tongCBPG:0, tongTT:0,
      nguoiLap:'admin', daGhiSo:false
    };

    // Tự phân bổ chi phí vào từng dòng hàng nếu có CPMH
    if (chiPhiMuaHang.length > 0 && hangHoaNK.length > 0) {
      _autoAllocCP(nk);
    }

    return nk;
  }

  // Phân bổ chi phí tự động theo giá trị khi tạo NK từ DMH
  function _autoAllocCP(nk){
    var tongCP = nk.chiPhiMuaHang.reduce(function(s,c){return s+(c.soTien||0);},0);
    if (tongCP <= 0) return;
    var hangThat = nk.hangHoa.filter(function(h){ return h.ma && h.ma.toUpperCase()!=='CPMH'; });
    var tongGT   = hangThat.reduce(function(s,h){return s+(h.thanhTien||0);},0);
    if (tongGT <= 0) return;

    hangThat.forEach(function(h){
      var tyTrong = (h.thanhTien||0) / tongGT;
      h.cpPhanBo = Math.round(tongCP * tyTrong);
      h.giaTriNhapKho = (h.thanhTien||0) + h.cpPhanBo;
    });

    // Điều chỉnh số lẻ vào dòng cuối
    var tongPB = hangThat.reduce(function(s,h){return s+h.cpPhanBo;},0);
    if (hangThat.length > 0) {
      hangThat[hangThat.length-1].cpPhanBo += (tongCP - tongPB);
      hangThat[hangThat.length-1].giaTriNhapKho =
        (hangThat[hangThat.length-1].thanhTien||0) + hangThat[hangThat.length-1].cpPhanBo;
    }

    // Đánh dấu đã phân bổ
    nk.chiPhiMuaHang.forEach(function(c){ c.daPhanBo = true; });
  }

  // Set helpers cho _eDMH (gọi từ inline)
  window._eDMH_set = function(k,v){ if (_eDMH) _eDMH[k]=v; };
  window._eDMH_setDate = function(k,v){ if (_eDMH) _eDMH[k]=fromISODate(v); };

  // ============================================================
  // FORM: CHỨNG TỪ MUA HÀNG (NK)
  // ============================================================
  function openNK(id, loaiMac){
    if (id) {
      var src = (AppData.purchaseVouchers||[]).find(function(v){return v.id===id;});
      if (!src) return;
      _eNK = JSON.parse(JSON.stringify(src));
      _eNK.hangHoa = _eNK.hangHoa || [];
      _eNK.chiPhiMuaHang = _eNK.chiPhiMuaHang || [];
      _eNK.thueNK = _eNK.thueNK || [];
    } else {
      var loai = loaiMac || 'nhap-kho';
      var loaiObj = LOAI_CT.find(function(l){return l.key===loai;}) || LOAI_CT[0];
      _eNK = {
        id: nextId(loaiObj.prefix, AppData.purchaseVouchers||[]),
        loai: loai,
        ngayHT: todayFullStr(), ngayCT: todayStr(),
        ncc:'', tenNcc:'', maSoThue:'',
        diaChi:'', nguoiGiaoHang:'',
        nvMuaHang:'', tenNvMuaHang:'',
        dienGiai: loai==='dich-vu'?'Mua dịch vụ':'Mua hàng',
        dieuKhoan:'', soNgayNo:0, hanThanhToan:'',
        thanhToan:'Chưa thanh toán', phuongThuc:'Tiền mặt',
        nhanKemHoaDon:'Nhận kèm hóa đơn',
        loaiTien:'VND', tyGia:1, chietKhau:0,
        laChiPhiMuaHang: false,
        poRef:'',
        hangHoa:[blankRowNK(loai)],
        chiPhiMuaHang:[],
        thueNK: loai.indexOf('nhap-khau')===0 ? [{loai:'NK',tkNo:'1521',tkCo:'3333',tyLe:0,soTien:0,dienGiai:'Thuế nhập khẩu'},
                                                  {loai:'GTGT',tkNo:'1331',tkCo:'33312',tyLe:0,soTien:0,dienGiai:'Thuế GTGT hàng NK'}] : [],
        tongTienHang:0, tongThueGTGT:0, tongCPMH:0,
        tongNK:0, tongTTDB:0, tongBVMT:0, tongCBPG:0, tongTT:0,
        nguoiLap:'admin', daGhiSo:false
      };
    }
    _innerTab = 'hang-tien';
    document.getElementById('pur-content').innerHTML = formNK();
    rcNK();
  }

  function blankRowNK(loai){
    if (loai==='dich-vu') {
      return {ma:'', ten:'', tkChiPhi:'6421', tkCongNo:'331',
              doiTuong:'', tenDoiTuong:'',
              dvt:'', soLuong:1, donGia:0, thanhTien:0,
              thueSuat:'', tienThue:0, tkThue:'1331',
              khoanMucCP:'', congTrinh:'', donDatHang:''};
    }
    if (loai==='khong-qua-kho') {
      return {ma:'', ten:'', tkChiPhi:'6422', tkCongNo:'331',
              dvt:'', soLuong:1, donGia:0, thanhTien:0,
              thueSuat:10, tienThue:0, tkThue:'1331', nhomHH:'1',
              cpPhanBo:0, giaTriNhapKho:0,
              khoanMucCP:'', congTrinh:'', donDatHang:'', kheUocVay:''};
    }
    if (loai==='nhap-khau-kho' || loai==='nhap-khau-kk') {
      return {ma:'', ten:'', kho:'K01', tkKho:'1521', tkCongNo:'331',
              dvt:'', soLuong:1, donGia:0, thanhTien:0,
              thueNK:0, thueTTDB:0, thueBVMT:0, thueCBPG:0,
              thueGTGT:0, tkThueGTGT:'1331',
              cpPhanBo:0, giaTriNhapKho:0,
              khoanMucCP:'', congTrinh:'', donDatHang:'', kheUocVay:''};
    }
    return {ma:'', ten:'', kho:'K01', tkKho:'1561', tkCongNo:'331',
            dvt:'', soLuong:1, donGia:0, thanhTien:0,
            thueSuat:10, tienThue:0, tkThue:'1331',
            cpPhanBo:0, giaTriNhapKho:0,
            khoanMucCP:'', congTrinh:'', donDatHang:'', kheUocVay:''};
  }

  function formNK(){
    var d = _eNK, loai = d.loai;
    var cfg = TAB_CONFIG[loai] || TAB_CONFIG['nhap-kho'];

    return '<div class="misa-form-wrap">' +
      // TOPBAR
      '<div class="misa-form-topbar">' +
        '<div class="misa-form-topbar-left">' +
          '<button class="misa-back-btn" onclick="PurchaseModule.reList()"><i class="fas fa-chevron-left"></i></button>' +
          '<div class="misa-form-title"><i class="fas fa-warehouse"></i><span>Chứng từ <b>'+d.id+'</b></span></div>' +
          '<select class="misa-loai-ct" onchange="PurchaseModule.changeLoai(this.value)">' +
            LOAI_CT.map(function(l){return '<option value="'+l.key+'" '+(d.loai===l.key?'selected':'')+'>'+l.label+'</option>';}).join('') +
          '</select>' +
          '<div class="misa-so-input-wrap"><i class="fas fa-search"></i>' +
            '<input class="misa-so-input" placeholder="Số hợp đồng / PO tham chiếu" value="'+escAttr(d.poRef||'')+'" oninput="_eNK_set(\'poRef\', this.value)"/>' +
          '</div>' +
        '</div>' +
        '<div class="misa-form-topbar-right">' +
          '<span class="misa-total-label">Tổng thanh toán</span>' +
          '<span class="misa-total-big" id="nk-top">'+fmt(d.tongTT||0)+'</span>' +
          '<button class="misa-btn-icon" onclick="PurchaseModule.reList()"><i class="fas fa-times"></i></button>' +
        '</div>' +
      '</div>' +

      // PAYMENT BAR
      '<div class="misa-payment-bar">' +
        '<label class="misa-radio"><input type="radio" name="nkpay" '+(d.thanhToan==='Chưa thanh toán'?'checked':'')+' onchange="PurchaseModule.setThanhToan(\'Chưa thanh toán\')"/> Chưa thanh toán</label>' +
        '<label class="misa-radio"><input type="radio" name="nkpay" '+(d.thanhToan==='Thanh toán ngay'?'checked':'')+' onchange="PurchaseModule.setThanhToan(\'Thanh toán ngay\')"/> Thanh toán ngay</label>' +
        '<select class="misa-select-sm" onchange="PurchaseModule.setPhuongThuc(this.value)">'+PHUONG_THUC.map(function(p){return '<option '+(d.phuongThuc===p?'selected':'')+'>'+p+'</option>';}).join('')+'</select>' +
        (loai!=='dich-vu' ? '<select class="misa-select-sm" onchange="_eNK_set(\'nhanKemHoaDon\', this.value)">'+NHAN_KEM.map(function(n){return '<option '+(d.nhanKemHoaDon===n?'selected':'')+'>'+n+'</option>';}).join('')+'</select>' : '') +
        (loai==='dich-vu' ? '<label class="misa-radio"><input type="checkbox" '+(d.laChiPhiMuaHang?'checked':'')+' onchange="_eNK_set(\'laChiPhiMuaHang\', this.checked)"/> Là chi phí mua hàng</label>' : '') +
      '</div>' +

      '<div class="misa-form-body">' +
        // HEADER FIELDS
        headerFieldsNK(d, loai) +

        // INNER TABS
        '<div class="misa-section-bar">' +
          '<div class="misa-inner-tabs">' +
            cfg.innerTabs.map(function(t){
              return '<span class="misa-inner-tab '+(_innerTab===t.k?'active':'')+'" onclick="PurchaseModule.switchInnerTab(\''+t.k+'\')">'+t.l+'</span>';
            }).join('') +
            // Tab thanh toán ngay: Phiếu chi / Ủy nhiệm chi
            (d.thanhToan==='Thanh toán ngay' ? (function(){
              var pt = getPaymentTabLabel(d.phuongThuc||'Tiền mặt');
              return '<span class="misa-inner-tab misa-tab-payment '+(_innerTab===pt.k?'active':'')+'" onclick="PurchaseModule.switchInnerTab(\''+pt.k+'\')"><i class="'+pt.icon+'"></i> '+pt.l+'</span>';
            })() : '') +
          '</div>' +
          '<div class="misa-section-right">' +
            '<span class="misa-label-sm">Loại tiền</span>' +
            '<select class="misa-select-sm" onchange="_eNK_set(\'loaiTien\', this.value)">' +
              ['VND','USD','EUR','JPY','CNY'].map(function(c){return '<option '+(d.loaiTien===c?'selected':'')+'>'+c+'</option>';}).join('') +
            '</select>' +
            (d.loaiTien!=='VND'?'<span class="misa-label-sm">Tỷ giá</span><input type="number" class="misa-input" style="width:90px" value="'+(d.tyGia||1)+'" oninput="_eNK_set(\'tyGia\', +this.value||1)"/>':'') +
            '<span class="misa-label-sm">Chiết khấu</span>' +
            '<select class="misa-select-sm"><option>Không chiết khấu</option><option>Theo %</option></select>' +
          '</div>' +
        '</div>' +

        // INNER TAB CONTENT
        '<div id="nk-inner-content">' + renderInnerTab() + '</div>' +

        // FOOTER
        '<div class="misa-form-footer">' +
          '<div class="misa-footer-left">' +
            '<div class="misa-field" style="max-width:300px"><label>Mã tra cứu HĐĐT</label>' +
              '<input class="misa-input" value="'+escAttr(d.maHDDT||'')+'" oninput="_eNK_set(\'maHDDT\', this.value)"/></div>' +
            '<div class="misa-field" style="max-width:400px;margin-top:8px"><label>Đường dẫn tra cứu HĐĐT</label>' +
              '<input class="misa-input" value="'+escAttr(d.urlHDDT||'')+'" oninput="_eNK_set(\'urlHDDT\', this.value)"/></div>' +
          '</div>' +
          '<div class="misa-summary-box">'+summaryByLoai(d, loai)+'</div>' +
        '</div>' +
      '</div>' +

      // BOTTOMBAR
      '<div class="misa-form-bottombar">' +
        '<div class="misa-status-info">' +
          (d.daGhiSo
            ? '<span style="background:#d4edda;color:#155724;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600"><i class="fas fa-check-circle"></i> Đã ghi sổ</span>'
            : '<span style="background:#fff3cd;color:#856404;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600"><i class="fas fa-clock"></i> Chưa ghi sổ</span>') +
          '<span style="font-size:11px;color:#adb5bd;margin-left:12px">F3 - Tìm nhanh · F9 - Thêm nhanh</span>' +
        '</div>' +
        '<div class="misa-bottom-actions">' +
          '<button class="misa-btn-default" onclick="PurchaseModule.reList()"><i class="fas fa-ban"></i> Hủy</button>' +
          '<button class="misa-btn-primary" onclick="PurchaseModule.saveNK(false)"><i class="fas fa-save"></i> Cất</button>' +
          '<button class="misa-btn-primary" onclick="PurchaseModule.saveNK(true)"><i class="fas fa-save"></i> Cất và Đóng</button>' +
          (d.daGhiSo
            ? '<button class="misa-btn-ghi-so bo-ghi" onclick="PurchaseModule.ghiSoNK(false)"><i class="fas fa-undo"></i> Bỏ ghi sổ</button>'
            : '<button class="misa-btn-ghi-so" onclick="PurchaseModule.ghiSoNK(true)"><i class="fas fa-check-double"></i> Ghi sổ</button>') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function changeLoai(loai){
    _eNK.loai = loai;
    _eNK.hangHoa = [blankRowNK(loai)];
    _eNK.chiPhiMuaHang = [];
    if (loai.indexOf('nhap-khau')===0) {
      _eNK.thueNK = [
        {loai:'NK',  tkNo:'1521', tkCo:'3333',  tyLe:0, soTien:0, dienGiai:'Thuế nhập khẩu'},
        {loai:'GTGT',tkNo:'1331', tkCo:'33312', tyLe:0, soTien:0, dienGiai:'Thuế GTGT hàng NK'}
      ];
    } else _eNK.thueNK = [];
    document.getElementById('pur-content').innerHTML = formNK();
    rcNK();
  }

  function switchInnerTab(t){
    _innerTab = t;
    var c = document.getElementById('nk-inner-content');
    if (c) c.innerHTML = renderInnerTab();
    document.querySelectorAll('.misa-inner-tab').forEach(function(el){
      el.classList.toggle('active', el.textContent.trim() === labelOfInnerTab(t));
    });
    rcNK();
  }
  function labelOfInnerTab(k){
    var cfg = TAB_CONFIG[_eNK.loai] || TAB_CONFIG['nhap-kho'];
    var found = cfg.innerTabs.find(function(x){return x.k===k;});
    return found?found.l:'';
  }

  // ============================================================
  // HEADER FIELDS theo loại
  // ============================================================
  function headerFieldsNK(d, loai){
    var ngayHT = '<div class="misa-field"><label>Ngày hạch toán</label>' +
      '<input type="datetime-local" class="misa-input" value="'+toISODateTime(d.ngayHT)+'" onchange="_eNK_setDateTime(\'ngayHT\', this.value)"/></div>';
    var ngayCT = '<div class="misa-field"><label>Ngày chứng từ</label>' +
      '<input type="date" class="misa-input" value="'+toISODate(d.ngayCT)+'" onchange="_eNK_setDate(\'ngayCT\', this.value)"/></div>';
    var soPhieu = '<div class="misa-field"><label>'+(loai==='nhap-kho'||loai==='nhap-khau-kho'?'Số phiếu nhập':'Số chứng từ')+'</label>' +
      '<input class="misa-input" value="'+d.id+'" readonly/></div>';
    var dienGiai = '<div class="misa-field span2"><label>Diễn giải</label>' +
      '<input class="misa-input" value="'+escAttr(d.dienGiai||'')+'" oninput="_eNK_set(\'dienGiai\', this.value)"/></div>';
    var dktt = '<div class="misa-field"><label>Điều khoản thanh toán</label>' +
      '<input class="misa-input" value="'+escAttr(d.dieuKhoan||'')+'" oninput="_eNK_set(\'dieuKhoan\', this.value)"/></div>' +
      '<div class="misa-field"><label>Số ngày được nợ</label>' +
      '<input type="number" class="misa-input" value="'+(d.soNgayNo||0)+'" oninput="_eNK_set(\'soNgayNo\', +this.value||0)"/></div>' +
      '<div class="misa-field"><label>Hạn thanh toán</label>' +
      '<input type="date" class="misa-input" value="'+toISODate(d.hanThanhToan||'')+'" onchange="_eNK_setDate(\'hanThanhToan\', this.value)"/></div>';
    var kemTheo = '<div class="misa-field"><label>Kèm theo</label>' +
      '<div class="misa-input-row"><input class="misa-input" value="'+escAttr(d.kemTheoSL||'')+'" placeholder="Số lượng" oninput="_eNK_set(\'kemTheoSL\', this.value)"/>' +
      '<span style="font-size:12px;color:#6b7a8d;white-space:nowrap;padding:0 8px">chứng từ gốc</span></div></div>';

    if (loai==='nhap-kho'||loai==='nhap-khau-kho'||loai==='nhap-khau-kk') {
      return '<div class="misa-form-grid-4">' + fieldNCC(d, '_eNK') + ngayHT + '</div>' +
        '<div class="misa-form-grid-4">' +
          '<div class="misa-field"><label>Người giao hàng</label>' +
            '<input class="misa-input" value="'+escAttr(d.nguoiGiaoHang||'')+'" oninput="_eNK_set(\'nguoiGiaoHang\', this.value)"/></div>' +
          '<div class="misa-field span2"><label>Địa chỉ</label>' +
            '<input class="misa-input" value="'+escAttr(d.diaChi||'')+'" oninput="_eNK_set(\'diaChi\', this.value)"/></div>' +
          ngayCT +
        '</div>' +
        '<div class="misa-form-grid-4">' + fieldNV(d, '_eNK') + dienGiai + soPhieu + '</div>' +
        '<div class="misa-form-grid-4">' + kemTheo + dktt + '</div>';
    }
    if (loai==='khong-qua-kho') {
      return '<div class="misa-form-grid-4">' + fieldNCC(d, '_eNK') + ngayHT + '</div>' +
        '<div class="misa-form-grid-4">' +
          '<div class="misa-field span3"><label>Địa chỉ</label>' +
            '<input class="misa-input" value="'+escAttr(d.diaChi||'')+'" oninput="_eNK_set(\'diaChi\', this.value)"/></div>' +
          ngayCT +
        '</div>' +
        '<div class="misa-form-grid-4">' + fieldNV(d, '_eNK') + dienGiai + soPhieu + '</div>' +
        '<div class="misa-form-grid-4">' + kemTheo + dktt + '</div>';
    }
    // dich-vu
    return '<div class="misa-form-grid-4">' + fieldNCC(d, '_eNK') + ngayHT + '</div>' +
      '<div class="misa-form-grid-4">' +
        '<div class="misa-field span3"><label>Địa chỉ</label>' +
          '<input class="misa-input" value="'+escAttr(d.diaChi||'')+'" oninput="_eNK_set(\'diaChi\', this.value)"/></div>' +
        ngayCT +
      '</div>' +
      '<div class="misa-form-grid-4">' + fieldNV(d, '_eNK') + dienGiai + soPhieu + '</div>';
  }

  function toISODateTime(s){
    if (!s) return '';
    s = String(s);
    var p1 = s.split(' ');
    var iso = toISODate(p1[0]);
    var t = p1[1] || '00:00';
    return iso + 'T' + t.slice(0,5);
  }

  // ============================================================
  // INNER TAB CONTENT
  // ============================================================
  function renderInnerTab(){
    var pt = getPaymentTabLabel(_eNK.phuongThuc||'Tiền mặt');
    if (_innerTab===pt.k) return renderTabThanhToan();
    if (_innerTab==='hang-tien') return renderTabHangTien();
    if (_innerTab==='cp')        return renderTabChiPhi();
    if (_innerTab==='thue')      return renderTabThue();
    if (_innerTab==='cp-trc-hq') return renderTabPhiTrcHQ();
    if (_innerTab==='cp-ve-kho') return renderTabPhiVeKho();
    return renderTabHangTien();
  }

  // ============================================================
  // TAB: HÀNG TIỀN — bảng vật tư chính
  // ============================================================
  function renderTabHangTien(){
    var d = _eNK, loai = d.loai;
    return '<div class="misa-table-scroll" id="nk-table-wrap">' +
      tableByLoai(d, loai) +
    '</div>' +
    '<div class="misa-row-actions">' +
      '<button class="misa-btn-ghost" onclick="PurchaseModule.addRowNK()"><i class="fas fa-plus"></i> Thêm dòng</button>' +
      '<button class="misa-btn-ghost" onclick="PurchaseModule.clearRowsNK()"><i class="fas fa-trash-alt"></i> Xóa hết</button>' +
      '<span class="row-count ml-auto">Tổng: <b id="nk-rc">'+d.hangHoa.length+'</b> dòng</span>' +
    '</div>';
  }

  function tableByLoai(d, loai){
    if (loai==='nhap-kho') return tableNhapKho(d);
    if (loai==='khong-qua-kho') return tableKhongQuaKho(d);
    if (loai==='nhap-khau-kho' || loai==='nhap-khau-kk') return tableNhapKhau(d);
    return tableDichVu(d);
  }

  function tableNhapKho(d){
    return '<table class="misa-form-table"><thead><tr>' +
      '<th style="width:30px">#</th>' +
      '<th style="width:110px">Mã hàng</th>' +
      '<th style="min-width:180px">Tên hàng</th>' +
      '<th style="width:130px">Kho</th>' +
      '<th style="width:65px">TK Kho</th>' +
      '<th style="width:75px">TK Công nợ</th>' +
      '<th style="width:48px">ĐVT</th>' +
      '<th style="width:80px">Số lượng</th>' +
      '<th style="width:110px">Đơn giá</th>' +
      '<th style="width:110px">Thành tiền</th>' +
      '<th style="width:50px">%Thuế</th>' +
      '<th style="width:100px">Tiền thuế</th>' +
      '<th style="width:110px">CP phân bổ</th>' +
      '<th style="width:120px">Giá trị nhập kho</th>' +
      '<th style="width:120px">Công trình</th>' +
      '<th style="width:120px">Đơn đặt hàng</th>' +
      '<th style="width:32px"></th>' +
    '</tr></thead><tbody id="nk-rows">' +
    d.hangHoa.map(function(h,i){return rowNhapKho(h,i);}).join('') +
    '</tbody>' +
    '<tfoot><tr class="nk-tfoot">' +
      '<td colspan="7" style="text-align:right;padding:7px 10px;font-weight:700;color:#4a5568">Cộng:</td>' +
      '<td style="text-align:right;padding:7px 6px;font-weight:700">' + fmt(d.hangHoa.reduce(function(s,h){return s+(h.soLuong||0);},0)) + '</td>' +
      '<td></td>' +
      '<td style="text-align:right;padding:7px 6px;font-weight:700">' + fmt(d.hangHoa.reduce(function(s,h){return s+(h.thanhTien||0);},0)) + '</td>' +
      '<td></td>' +
      '<td style="text-align:right;padding:7px 6px;font-weight:700;color:#e67e22">' + fmt(d.hangHoa.reduce(function(s,h){return s+(h.tienThue||0);},0)) + '</td>' +
      '<td style="text-align:right;padding:7px 6px;font-weight:700;color:#17a2b8">' + fmt(d.hangHoa.reduce(function(s,h){return s+(h.cpPhanBo||0);},0)) + '</td>' +
      '<td style="text-align:right;padding:7px 6px;font-weight:700;color:#27ae60">' + fmt(d.hangHoa.reduce(function(s,h){return (h.ma||'').toUpperCase()==='CPMH'?s:s+(h.giaTriNhapKho||0);},0)) + '</td>' +
      '<td colspan="3"></td>' +
    '</tr></tfoot>' +
    '</table>';
  }

  function rowNhapKho(h, i){
    var isCPMH = (h.ma||'').toUpperCase()==='CPMH';
    var rowStyle = isCPMH ? ' style="background:#fff8f0"' : '';
    // CPMH: giaTriNhapKho luôn = 0, cpPhanBo = 0 (CP được gộp vào hàng thật)
    var gtnkDisplay = isCPMH ? 0 : (h.giaTriNhapKho||h.thanhTien||0);
    var cpDisplay   = isCPMH ? 0 : (h.cpPhanBo||0);
    return '<tr class="misa-form-row"'+rowStyle+'>' +
      '<td class="row-num">'+(i+1)+'</td>' +
      '<td>'+cellLookup('ma', h.ma, i, 'pickVatTu')+'</td>' +
      '<td><input class="cell-input" value="'+escAttr(h.ten||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'ten\',this.value)"/></td>' +
      '<td>'+cellLookup('kho', (h.kho||''), i, 'pickKho')+'</td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.tkKho||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tkKho\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.tkCongNo||'331')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tkCongNo\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.dvt||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'dvt\',this.value)"/></td>' +
      '<td><input class="cell-input r" value="'+(h.soLuong||0)+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'soLuong\', +this.value||0); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.donGia||0)+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'donGia\', PurchaseModule._parseN(this.value)); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.thanhTien||0)+'" id="n-tt-'+i+'" readonly/></td>' +
      '<td><input class="cell-input c" value="'+(h.thueSuat||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'thueSuat\', this.value); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.tienThue||0)+'" id="n-tax-'+i+'" readonly/></td>' +
      '<td><input class="cell-input r" value="'+fmt(cpDisplay)+'" id="n-cp-'+i+'" readonly title="'+(isCPMH?'Chi phí mua hàng — phân bổ vào hàng thật':'Sửa qua nút Phân bổ chi phí')+'" style="'+(isCPMH?'color:#adb5bd':'')+'" /></td>' +
      '<td><input class="cell-input r" value="'+fmt(gtnkDisplay)+'" id="n-gtnk-'+i+'" readonly style="'+(isCPMH?'color:#adb5bd;font-style:italic':'color:#27ae60;font-weight:600')+'" /></td>' +
      '<td>'+cellLookup('congTrinh', h.congTrinh, i, 'pickRowValNK', 'congTrinh')+'</td>' +
      '<td>'+cellLookup('donDatHang', h.donDatHang, i, 'pickRowValNK', 'donDatHang')+'</td>' +
      '<td><button class="row-del-btn" onclick="PurchaseModule.delRowNK('+i+')"><i class="fas fa-times"></i></button></td>' +
    '</tr>';
  }

  function tableKhongQuaKho(d){
    return '<table class="misa-form-table"><thead><tr>' +
      '<th style="width:30px">#</th>' +
      '<th style="width:110px">Mã hàng</th>' +
      '<th style="min-width:180px">Tên hàng</th>' +
      '<th style="width:90px">TK Chi phí</th>' +
      '<th style="width:75px">TK Công nợ</th>' +
      '<th style="width:48px">ĐVT</th>' +
      '<th style="width:80px">Số lượng</th>' +
      '<th style="width:110px">Đơn giá</th>' +
      '<th style="width:110px">Thành tiền</th>' +
      '<th style="width:50px">%Thuế</th>' +
      '<th style="width:100px">Tiền thuế</th>' +
      '<th style="width:75px">TK thuế</th>' +
      '<th style="width:120px">Khoản mục CP</th>' +
      '<th style="width:120px">Công trình</th>' +
      '<th style="width:120px">Đơn đặt hàng</th>' +
      '<th style="width:32px"></th>' +
    '</tr></thead><tbody id="nk-rows">' +
    d.hangHoa.map(function(h,i){return rowKhongQuaKho(h,i);}).join('') +
    '</tbody></table>';
  }

  function rowKhongQuaKho(h, i){
    return '<tr class="misa-form-row">' +
      '<td class="row-num">'+(i+1)+'</td>' +
      '<td>'+cellLookup('ma', h.ma, i, 'pickVatTu')+'</td>' +
      '<td><input class="cell-input" value="'+escAttr(h.ten||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'ten\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.tkChiPhi||'6422')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tkChiPhi\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.tkCongNo||'331')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tkCongNo\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.dvt||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'dvt\',this.value)"/></td>' +
      '<td><input class="cell-input r" value="'+(h.soLuong||0)+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'soLuong\', +this.value||0); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.donGia||0)+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'donGia\', PurchaseModule._parseN(this.value)); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.thanhTien||0)+'" id="n-tt-'+i+'" readonly/></td>' +
      '<td><input class="cell-input c" value="'+(h.thueSuat||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'thueSuat\', this.value); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.tienThue||0)+'" id="n-tax-'+i+'" readonly/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.tkThue||'1331')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tkThue\',this.value)"/></td>' +
      '<td>'+cellLookup('khoanMucCP', h.khoanMucCP, i, 'pickRowValNK', 'khoanMucCP')+'</td>' +
      '<td>'+cellLookup('congTrinh', h.congTrinh, i, 'pickRowValNK', 'congTrinh')+'</td>' +
      '<td>'+cellLookup('donDatHang', h.donDatHang, i, 'pickRowValNK', 'donDatHang')+'</td>' +
      '<td><button class="row-del-btn" onclick="PurchaseModule.delRowNK('+i+')"><i class="fas fa-times"></i></button></td>' +
    '</tr>';
  }

  function tableNhapKhau(d){
    return '<table class="misa-form-table"><thead><tr>' +
      '<th style="width:30px">#</th>' +
      '<th style="width:110px">Mã hàng</th>' +
      '<th style="min-width:170px">Tên hàng</th>' +
      '<th style="width:130px">Kho</th>' +
      '<th style="width:65px">TK Kho</th>' +
      '<th style="width:75px">TK Công nợ</th>' +
      '<th style="width:48px">ĐVT</th>' +
      '<th style="width:80px">Số lượng</th>' +
      '<th style="width:110px">Đơn giá NT</th>' +
      '<th style="width:110px">Thành tiền NT</th>' +
      '<th style="width:110px">Thành tiền VND</th>' +
      '<th style="width:100px">Thuế NK</th>' +
      '<th style="width:100px">Thuế TTĐB</th>' +
      '<th style="width:100px">Thuế GTGT</th>' +
      '<th style="width:110px">CP phân bổ</th>' +
      '<th style="width:120px">Giá trị nhập kho</th>' +
      '<th style="width:120px">Công trình</th>' +
      '<th style="width:32px"></th>' +
    '</tr></thead><tbody id="nk-rows">' +
    d.hangHoa.map(function(h,i){return rowNhapKhau(h,i,d);}).join('') +
    '</tbody></table>';
  }

  function rowNhapKhau(h, i, d){
    var ttVND = Math.round((h.thanhTien||0)*(d.tyGia||1));
    h.thanhTienVND = ttVND;
    return '<tr class="misa-form-row">' +
      '<td class="row-num">'+(i+1)+'</td>' +
      '<td>'+cellLookup('ma', h.ma, i, 'pickVatTu')+'</td>' +
      '<td><input class="cell-input" value="'+escAttr(h.ten||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'ten\',this.value)"/></td>' +
      '<td>'+cellLookup('kho', h.kho, i, 'pickKho')+'</td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.tkKho||'1521')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tkKho\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.tkCongNo||'331')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tkCongNo\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.dvt||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'dvt\',this.value)"/></td>' +
      '<td><input class="cell-input r" value="'+(h.soLuong||0)+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'soLuong\', +this.value||0); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.donGia||0)+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'donGia\', PurchaseModule._parseN(this.value)); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.thanhTien||0)+'" id="n-tt-'+i+'" readonly/></td>' +
      '<td><input class="cell-input r" value="'+fmt(ttVND)+'" id="n-ttv-'+i+'" readonly/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.thueNK||0)+'" id="n-nk-'+i+'" readonly/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.thueTTDB||0)+'" id="n-ttdb-'+i+'" readonly/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.thueGTGT||0)+'" id="n-gtgt-'+i+'" readonly/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.cpPhanBo||0)+'" id="n-cp-'+i+'" readonly/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.giaTriNhapKho||0)+'" id="n-gtnk-'+i+'" readonly/></td>' +
      '<td>'+cellLookup('congTrinh', h.congTrinh, i, 'pickRowValNK', 'congTrinh')+'</td>' +
      '<td><button class="row-del-btn" onclick="PurchaseModule.delRowNK('+i+')"><i class="fas fa-times"></i></button></td>' +
    '</tr>';
  }

  function tableDichVu(d){
    return '<table class="misa-form-table"><thead><tr>' +
      '<th style="width:30px">#</th>' +
      '<th style="width:110px">Mã DV</th>' +
      '<th style="min-width:200px">Tên dịch vụ</th>' +
      '<th style="width:90px">TK Chi phí</th>' +
      '<th style="width:75px">TK Công nợ</th>' +
      '<th style="width:120px">Đối tượng</th>' +
      '<th style="min-width:160px">Tên đối tượng</th>' +
      '<th style="width:48px">ĐVT</th>' +
      '<th style="width:80px">Số lượng</th>' +
      '<th style="width:110px">Đơn giá</th>' +
      '<th style="width:110px">Thành tiền</th>' +
      '<th style="width:50px">%Thuế</th>' +
      '<th style="width:100px">Tiền thuế</th>' +
      '<th style="width:120px">Khoản mục CP</th>' +
      '<th style="width:120px">Công trình</th>' +
      '<th style="width:32px"></th>' +
    '</tr></thead><tbody id="nk-rows">' +
    d.hangHoa.map(function(h,i){return rowDichVu(h,i);}).join('') +
    '</tbody></table>';
  }

  function rowDichVu(h, i){
    return '<tr class="misa-form-row">' +
      '<td class="row-num">'+(i+1)+'</td>' +
      '<td>'+cellLookup('ma', h.ma, i, 'pickVatTu')+'</td>' +
      '<td><input class="cell-input" value="'+escAttr(h.ten||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'ten\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.tkChiPhi||'6421')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tkChiPhi\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.tkCongNo||'331')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tkCongNo\',this.value)"/></td>' +
      '<td>'+cellLookup('doiTuong', h.doiTuong, i, 'pickRowValNK', 'doiTuong')+'</td>' +
      '<td><input class="cell-input" value="'+escAttr(h.tenDoiTuong||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'tenDoiTuong\',this.value)"/></td>' +
      '<td><input class="cell-input c" value="'+escAttr(h.dvt||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'dvt\',this.value)"/></td>' +
      '<td><input class="cell-input r" value="'+(h.soLuong||0)+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'soLuong\', +this.value||0); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.donGia||0)+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'donGia\', PurchaseModule._parseN(this.value)); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.thanhTien||0)+'" id="n-tt-'+i+'" readonly/></td>' +
      '<td><input class="cell-input c" value="'+(h.thueSuat||'')+'" oninput="PurchaseModule.onChangeRowNK('+i+',\'thueSuat\', this.value); PurchaseModule.calcNK('+i+')"/></td>' +
      '<td><input class="cell-input r" value="'+fmt(h.tienThue||0)+'" id="n-tax-'+i+'" readonly/></td>' +
      '<td>'+cellLookup('khoanMucCP', h.khoanMucCP, i, 'pickRowValNK', 'khoanMucCP')+'</td>' +
      '<td>'+cellLookup('congTrinh', h.congTrinh, i, 'pickRowValNK', 'congTrinh')+'</td>' +
      '<td><button class="row-del-btn" onclick="PurchaseModule.delRowNK('+i+')"><i class="fas fa-times"></i></button></td>' +
    '</tr>';
  }

  function cellLookup(field, value, rowIdx, fnName, extra){
    // Tạo args theo đúng signature từng hàm:
    //   pickVatTu(idx, target)
    //   pickKho(idx)            — chỉ idx, target mặc định 'nk'
    //   pickRowValNK(idx, field, type)
    //   pickDoiTuongNK(idx)
    var args = rowIdx;
    if (fnName==='pickVatTu') args = rowIdx + ',\'nk\'';
    else if (fnName==='pickKho') args = String(rowIdx);
    else if (fnName==='pickRowValNK') args = rowIdx + ',\''+extra+'\',\''+extra+'\'';
    else if (fnName==='pickDoiTuongNK') args = String(rowIdx);
    return '<div class="cell-lookup">' +
      '<input class="cell-input" value="'+escAttr(value||'')+'" oninput="PurchaseModule.onChangeRowNK('+rowIdx+',\''+field+'\',this.value)"/>' +
      '<button class="cell-lookup-btn" onclick="PurchaseModule.'+fnName+'('+args+')"><i class="fas fa-search"></i></button>' +
    '</div>';
  }

  // ============================================================
  // TAB: CHI PHÍ MUA HÀNG (cho nhap-kho / khong-qua-kho)
  // ============================================================
  // ============================================================
  // TAB: CHI PHÍ MUA HÀNG
  // Logic như MISA:
  //   1. Thêm dòng thủ công (nhập số tiền, diễn giải)
  //   2. Chọn chứng từ CP — picker danh sách phiếu dịch vụ đã đánh dấu CPMH
  //      (AppData.serviceCosts) hoặc dòng mã CPMH trong tab Hàng tiền
  //   3. Phân bổ chi phí vào từng dòng hàng
  // ============================================================
  function renderTabChiPhi(){
    var d = _eNK;

    var rows = (d.chiPhiMuaHang||[]).map(function(c, i){
      var isDangChoChon = !!c.voucherId; // đến từ chứng từ
      var rowClass = isDangChoChon ? ' cp-row-voucher' : '';
      return '<tr class="cp-row'+rowClass+'">' +
        '<td style="text-align:center">'+(i+1)+'</td>' +
        // Số chứng từ nguồn (nếu có)
        '<td style="text-align:center">' +
          (c.voucherId
            ? '<span class="cp-badge-ct" title="Từ chứng từ '+escAttr(c.voucherId)+'">'+escAttr(c.voucherId)+'</span>'
            : '<span style="color:#adb5bd;font-size:11px">Nhập tay</span>') +
        '</td>' +
        '<td><input class="cell-input" value="'+escAttr(c.dienGiai||'')+'" oninput="PurchaseModule.onChangeCP('+i+',\'dienGiai\',this.value)"/></td>' +
        '<td><input class="cell-input c" style="width:60px" value="'+escAttr(c.tkNo||'1562')+'" oninput="PurchaseModule.onChangeCP('+i+',\'tkNo\',this.value)"/></td>' +
        '<td><input class="cell-input c" style="width:60px" value="'+escAttr(c.tkCo||'331')+'" oninput="PurchaseModule.onChangeCP('+i+',\'tkCo\',this.value)"/></td>' +
        '<td style="text-align:right">' +
          '<input class="cell-input r" value="'+fmt(c.soTien||0)+'" oninput="PurchaseModule.onChangeCP('+i+',\'soTien\',PurchaseModule._parseN(this.value))" style="text-align:right"/>' +
        '</td>' +
        '<td>'+cellLookupCP('ncc', c.ncc, i, 'pickCPNCC')+'</td>' +
        '<td style="text-align:center">' +
          '<span style="color:'+(c.daPhanBo?'#2ecc71':'#adb5bd')+';font-size:11px">' +
            (c.daPhanBo ? '<i class="fas fa-check-circle"></i> Đã PB' : '—') +
          '</span>' +
        '</td>' +
        '<td><button class="row-del-btn" onclick="PurchaseModule.delCP('+i+')" title="Xóa"><i class="fas fa-times"></i></button></td>' +
      '</tr>';
    }).join('');

    var tongCP = (d.chiPhiMuaHang||[]).reduce(function(s,c){return s+(+c.soTien||0);},0);
    var soVoucher = (d.chiPhiMuaHang||[]).filter(function(c){return !!c.voucherId;}).length;

    return '<div class="cp-section-info">' +
        '<i class="fas fa-info-circle"></i>&nbsp;' +
        '<b>Chi phí mua hàng</b> — Thêm chi phí thủ công hoặc <b>chọn từ chứng từ dịch vụ</b> (UNC, PC, phiếu mua DV đã đánh dấu CPMH). ' +
        'Sau đó bấm <b>Phân bổ CP</b> để cộng vào giá trị nhập kho từng dòng hàng.' +
      '</div>' +
      '<div class="cp-toolbar">' +
        '<button class="misa-btn-default" onclick="PurchaseModule.addCP()"><i class="fas fa-plus"></i> Thêm dòng</button>' +
        '<button class="misa-btn-primary" style="background:#17a2b8" onclick="PurchaseModule.openPickerCTCP()"><i class="fas fa-file-invoice"></i> Chọn chứng từ CP</button>' +
        '<button class="misa-btn-default" onclick="PurchaseModule.openAllocModal()"><i class="fas fa-percentage"></i> Phân bổ CP mua hàng</button>' +
        '<span style="margin-left:auto;font-weight:600">' +
          (soVoucher>0?'<span style="color:#17a2b8;margin-right:12px"><i class="fas fa-link"></i> '+soVoucher+' chứng từ</span>':'') +
          'Tổng CP: <span style="color:#e67e22;font-size:15px">'+fmt(tongCP)+'</span>' +
        '</span>' +
      '</div>' +
      '<div class="misa-table-scroll">' +
        '<table class="misa-form-table">' +
          '<thead><tr>' +
            '<th style="width:30px">#</th>' +
            '<th style="width:110px">Chứng từ CP</th>' +
            '<th style="min-width:200px">Diễn giải</th>' +
            '<th style="width:65px">TK Nợ</th>' +
            '<th style="width:65px">TK Có</th>' +
            '<th style="width:140px;text-align:right">Số tiền</th>' +
            '<th style="width:160px">NCC</th>' +
            '<th style="width:70px;text-align:center">Phân bổ</th>' +
            '<th style="width:32px"></th>' +
          '</tr></thead>' +
          '<tbody>'+(rows||'<tr><td colspan="9" class="ob-empty">' +
            '<i class="fas fa-file-invoice" style="font-size:28px;display:block;margin-bottom:8px;opacity:.3"></i>' +
            'Chưa có chi phí mua hàng.<br>' +
            '<small>Bấm <b>Thêm dòng</b> để nhập tay hoặc <b>Chọn chứng từ CP</b> để lấy từ phiếu dịch vụ.</small>' +
          '</td></tr>')+'</tbody>' +
          '<tfoot><tr style="background:#fff8f0;font-weight:700">' +
            '<td colspan="5" style="text-align:right;padding:8px 10px">Tổng chi phí:</td>' +
            '<td style="text-align:right;padding:8px 10px;color:#e67e22">'+fmt(tongCP)+'</td>' +
            '<td colspan="3"></td>' +
          '</tr></tfoot>' +
        '</table>' +
      '</div>';
  }

  // ============================================================
  // THANH TOÁN NGAY — sinh phiếu chi / UNC tự động
  // ============================================================

  function setThanhToan(val){
    if (!_eNK) return;
    _eNK.thanhToan = val;
    if (val === 'Thanh toán ngay') {
      // Tự sinh chứng từ thanh toán nếu chưa có
      _ensurePaymentDoc();
      var pt = getPaymentTabLabel(_eNK.phuongThuc||'Tiền mặt');
      _innerTab = pt.k; // tự chuyển sang tab thanh toán
    } else {
      _innerTab = 'hang-tien';
    }
    document.getElementById('pur-content').innerHTML = formNK();
    rcNK();
  }

  function setPhuongThuc(val){
    if (!_eNK) return;
    _eNK.phuongThuc = val;
    if (_eNK.thanhToan === 'Thanh toán ngay') {
      _ensurePaymentDoc();
      var pt = getPaymentTabLabel(val);
      _innerTab = pt.k;
      document.getElementById('pur-content').innerHTML = formNK();
      rcNK();
    }
  }

  // Tạo / cập nhật chứng từ thanh toán vào _eNK.paymentDoc
  function _ensurePaymentDoc(){
    if (!_eNK) return;
    var pt = _eNK.phuongThuc || 'Tiền mặt';
    var isTM = (pt === 'Tiền mặt');
    var isCK = (pt === 'Chuyển khoản');
    if (!_eNK.paymentDoc) _eNK.paymentDoc = {};
    var doc = _eNK.paymentDoc;
    // Không ghi đè nếu đã có dữ liệu
    if (!doc.soChungTu) {
      var prefix = isTM ? 'PC' : 'UNC';
      var count = isTM ? (AppData.cashVouchers||[]).length : (AppData.bankVouchers||[]).length;
      doc.soChungTu = prefix + ('00000'+(count+1)).slice(-5);
    }
    doc.ngay = _eNK.ngayCT || _eNK.ngayHT || '';
    doc.ncc  = _eNK.ncc || '';
    doc.tenNcc = _eNK.tenNcc || '';
    doc.diaChiNcc = _eNK.diaChiNcc || '';
    doc.soTien = _eNK.tongTT || 0;
    doc.dienGiai = 'Thanh toán ' + _eNK.id + (doc.dienGiai ? '' : ' - ' + (_eNK.dienGiai||'mua hàng'));
    doc.tkChiTra = isTM ? '1111' : '1121';
    doc.tkDoiUng = '331';
    doc.phuongThuc = pt;
    doc.nguonId = _eNK.id;
    doc.type = isTM ? 'phieu-chi' : 'unc';
    // Ngân hàng (nếu là CK)
    if (!doc.soTKNhan) doc.soTKNhan = '';
    if (!doc.nganHangNhan) doc.nganHangNhan = '';
  }

  // Render tab Phiếu chi / Ủy nhiệm chi
  function renderTabThanhToan(){
    _ensurePaymentDoc();
    var doc = _eNK.paymentDoc;
    var isTM = (_eNK.phuongThuc==='Tiền mặt');
    var isCK = (_eNK.phuongThuc==='Chuyển khoản');
    var soTien = _eNK.tongTT || 0;

    return '<div class="pt-panel">' +
      '<div class="pt-info-bar">' +
        '<i class="'+(isTM?'fas fa-money-bill-wave':'fas fa-university')+'" style="color:'+(isTM?'#27ae60':'#4a89dc')+'"></i>&nbsp;' +
        '<b>'+(isTM?'Phiếu chi tiền mặt':'Ủy nhiệm chi chuyển khoản')+'</b> — ' +
        'Tự động sinh khi chọn Thanh toán ngay. Số tiền = Tổng thanh toán phiếu mua hàng.' +
      '</div>' +
      '<div class="misa-form-grid-3" style="padding:16px 0 8px">' +
        '<div class="misa-field"><label>Số '+(isTM?'phiếu chi':'chứng từ')+'</label>' +
          '<input class="misa-input" value="'+escAttr(doc.soChungTu||'')+'" oninput="PurchaseModule._setPayDoc(\'soChungTu\',this.value)"/></div>' +
        '<div class="misa-field"><label>Ngày thanh toán</label>' +
          '<input class="misa-input" type="date" value="'+escAttr(doc.ngayTT||doc.ngay||'')+'" oninput="PurchaseModule._setPayDoc(\'ngayTT\',this.value)"/></div>' +
        '<div class="misa-field"><label>Số tiền thanh toán</label>' +
          '<input class="misa-input r" value="'+fmt(soTien)+'" readonly style="background:#f8f9fa;font-weight:700;color:#e67e22"/></div>' +
      '</div>' +
      '<div class="misa-form-grid-2" style="padding-bottom:8px">' +
        '<div class="misa-field"><label>TK Chi trả</label>' +
          '<input class="misa-input" value="'+escAttr(doc.tkChiTra||'')+'" oninput="PurchaseModule._setPayDoc(\'tkChiTra\',this.value)"/></div>' +
        '<div class="misa-field"><label>TK Đối ứng (Nợ phải trả NCC)</label>' +
          '<input class="misa-input" value="'+escAttr(doc.tkDoiUng||'331')+'" oninput="PurchaseModule._setPayDoc(\'tkDoiUng\',this.value)"/></div>' +
      '</div>' +
      // Thông tin NCC
      '<div class="misa-form-grid-2" style="padding-bottom:8px">' +
        '<div class="misa-field"><label>Nhà cung cấp</label>' +
          '<input class="misa-input" value="'+escAttr(doc.tenNcc||'')+'" oninput="PurchaseModule._setPayDoc(\'tenNcc\',this.value)"/></div>' +
        '<div class="misa-field"><label>Địa chỉ</label>' +
          '<input class="misa-input" value="'+escAttr(doc.diaChiNcc||'')+'" oninput="PurchaseModule._setPayDoc(\'diaChiNcc\',this.value)"/></div>' +
      '</div>' +
      // Thông tin CK
      (isCK ? '<div class="misa-form-grid-3" style="padding-bottom:8px">' +
        '<div class="misa-field"><label>Số TK nhận</label>' +
          '<input class="misa-input" value="'+escAttr(doc.soTKNhan||'')+'" oninput="PurchaseModule._setPayDoc(\'soTKNhan\',this.value)"/></div>' +
        '<div class="misa-field"><label>Ngân hàng nhận</label>' +
          '<input class="misa-input" value="'+escAttr(doc.nganHangNhan||'')+'" oninput="PurchaseModule._setPayDoc(\'nganHangNhan\',this.value)"/></div>' +
        '<div class="misa-field"><label>Chi nhánh</label>' +
          '<input class="misa-input" value="'+escAttr(doc.chiNhanh||'')+'" oninput="PurchaseModule._setPayDoc(\'chiNhanh\',this.value)"/></div>' +
      '</div>' : '') +
      '<div class="misa-field" style="padding-bottom:8px"><label>Nội dung thanh toán</label>' +
        '<input class="misa-input" value="'+escAttr(doc.dienGiai||'')+'" oninput="PurchaseModule._setPayDoc(\'dienGiai\',this.value)"/></div>' +
      // Hạch toán
      '<div class="pt-ht-box">' +
        '<div style="font-weight:600;margin-bottom:8px;color:#4a5568"><i class="fas fa-book"></i> Hạch toán</div>' +
        '<table class="pr-table" style="margin:0"><thead><tr>' +
          '<th>Diễn giải</th><th style="width:80px">TK Nợ</th><th style="width:80px">TK Có</th>' +
          '<th style="width:160px;text-align:right">Số tiền</th>' +
        '</tr></thead><tbody>' +
          '<tr>' +
            '<td>'+escAttr(doc.dienGiai||'Thanh toán tiền hàng')+'</td>' +
            '<td>'+escAttr(doc.tkDoiUng||'331')+'</td>' +
            '<td>'+escAttr(doc.tkChiTra||'1111')+'</td>' +
            '<td style="text-align:right;font-weight:700;color:#e67e22">'+fmt(soTien)+'</td>' +
          '</tr>' +
        '</tbody></table>' +
      '</div>' +
      '<div class="pt-note">' +
        '<i class="fas fa-info-circle" style="color:#4a89dc"></i>&nbsp;' +
        'Khi bấm <b>Cất và Đóng</b>, ' +
        (isTM ? 'phiếu chi <b>'+escAttr(doc.soChungTu||'')+'</b> sẽ được tự động tạo vào module Thu Chi.' :
                'ủy nhiệm chi <b>'+escAttr(doc.soChungTu||'')+'</b> sẽ được tự động tạo vào module Ngân hàng.') +
      '</div>' +
    '</div>';
  }

  function _setPayDoc(k, v){
    if (_eNK && _eNK.paymentDoc) _eNK.paymentDoc[k] = v;
  }

  // Lưu paymentDoc vào AppData khi saveNK
  function _commitPaymentDoc(){
    if (!_eNK || _eNK.thanhToan !== 'Thanh toán ngay' || !_eNK.paymentDoc) return;
    _ensurePaymentDoc(); // cập nhật số tiền mới nhất
    var doc = _eNK.paymentDoc;
    var isTM = (_eNK.phuongThuc === 'Tiền mặt');
    if (isTM) {
      AppData.cashVouchers = AppData.cashVouchers || [];
      var existIdx = AppData.cashVouchers.findIndex(function(v){ return v.soChungTu===doc.soChungTu; });
      var cv = {
        soChungTu: doc.soChungTu, ngay: doc.ngayTT||doc.ngay,
        loai: 'PC', tenNcc: doc.tenNcc, diaChiNcc: doc.diaChiNcc,
        tkChiTra: doc.tkChiTra||'1111', tkDoiUng: doc.tkDoiUng||'331',
        soTien: doc.soTien||_eNK.tongTT||0,
        dienGiai: doc.dienGiai, nguonId: _eNK.id,
        trangThai: 'Đã chi', type: 'phieu-chi'
      };
      if (existIdx>=0) AppData.cashVouchers[existIdx] = cv;
      else AppData.cashVouchers.unshift(cv);
    } else {
      AppData.bankVouchers = AppData.bankVouchers || [];
      var existIdx2 = AppData.bankVouchers.findIndex(function(v){ return v.soChungTu===doc.soChungTu; });
      var bv = {
        soChungTu: doc.soChungTu, ngay: doc.ngayTT||doc.ngay,
        loai: 'UNC', tenNcc: doc.tenNcc, diaChiNcc: doc.diaChiNcc,
        tkChiTra: doc.tkChiTra||'1121', tkDoiUng: doc.tkDoiUng||'331',
        soTKNhan: doc.soTKNhan, nganHangNhan: doc.nganHangNhan,
        chiNhanh: doc.chiNhanh,
        soTien: doc.soTien||_eNK.tongTT||0,
        dienGiai: doc.dienGiai, nguonId: _eNK.id,
        trangThai: 'Đã chi', type: 'unc'
      };
      if (existIdx2>=0) AppData.bankVouchers[existIdx2] = bv;
      else AppData.bankVouchers.unshift(bv);
    }
  }

  function cellLookupCP(field, value, i, fn){
    return '<div class="cell-lookup">' +
      '<input class="cell-input" value="'+escAttr(value||'')+'" oninput="PurchaseModule.onChangeCP('+i+',\''+field+'\',this.value)"/>' +
      '<button class="cell-lookup-btn" onclick="PurchaseModule.'+fn+'('+i+')"><i class="fas fa-search"></i></button>' +
    '</div>';
  }

  function addCP(){
    if (!_eNK.chiPhiMuaHang) _eNK.chiPhiMuaHang = [];
    _eNK.chiPhiMuaHang.push({dienGiai:'', tkNo:'1562', tkCo:'331', soTien:0, ncc:'', tenNcc:'', khoanMucCP:'', ghiChu:'', daPhanBo:false, type:'manual'});
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
  }
  function delCP(i){
    _eNK.chiPhiMuaHang.splice(i,1);
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
  }
  function onChangeCP(i, k, v){
    if (!_eNK.chiPhiMuaHang || !_eNK.chiPhiMuaHang[i]) return;
    _eNK.chiPhiMuaHang[i][k] = v;
    if (k==='soTien') rcNK();
  }

  // ============================================================
  // PICKER CHỨNG TỪ CHI PHÍ MUA HÀNG
  // Hiển thị danh sách: AppData.serviceCosts (phiếu DV đánh dấu CPMH)
  // + AppData.purchaseVouchers loại dich-vu đánh dấu laChiPhiMuaHang
  // ============================================================
  // Bộ lọc hiện tại trong picker CTCP
  var _ctcpFilter = { loai: 'all', q: '' };

  function openPickerCTCP(){
    _ctcpFilter = { loai: 'all', q: '' };
    var list = _buildCTCPList();
    var selectedIds = (_eNK.chiPhiMuaHang||[])
      .filter(function(c){return !!c.voucherId;})
      .map(function(c){return c.voucherId;});
    _renderPickerCTCP(list, selectedIds, '');
  }

  // Thu thập TẤT CẢ chứng từ chi phí từ mọi nguồn
  function _buildCTCPList(){
    var list = [];
    var added = {};

    function push(item){
      if (!added[item.voucherId]) { added[item.voucherId]=true; list.push(item); }
    }

    // 1. Phiếu mua dịch vụ đánh dấu "Là CPMH"
    (AppData.purchaseVouchers||[]).forEach(function(v){
      if (v.loai==='dich-vu' && v.laChiPhiMuaHang) {
        var tongTien = (v.hangHoa||[]).reduce(function(s,h){return s+(h.thanhTien||0);},0);
        push({ voucherId:v.id, loaiCT:'Mua dịch vụ',
          ngay:v.ngayCT||v.ngay||'', tenNcc:v.tenNcc||v.ncc||'', ncc:v.ncc||'',
          soTien:tongTien, dienGiai:v.dienGiai||('Mua DV từ '+v.id),
          tkNo:'1562', tkCo:'331', daPhanBo:v.daPhanBo||false, _src:'purchase-dv' });
      }
    });

    // 2. Phiếu chi tiền mặt (cashVouchers loại 'chi')
    (AppData.cashVouchers||[]).forEach(function(v){
      if (v.loai!=='chi') return;
      var tongTien = v.tongTien || (v.chiTiet||[]).reduce(function(s,c){return s+(c.soTien||0);},0);
      var tenNcc = v.tenDoiTuong||v.nguoiNhan||'';
      var ncc    = v.doiTuong||'';
      push({ voucherId:v.id, loaiCT:'Phiếu chi',
        ngay:v.ngayCT||v.ngayHT||'', tenNcc:tenNcc, ncc:ncc,
        soTien:tongTien, dienGiai:v.lyDo||v.dienGiai||('PC '+v.id),
        tkNo: (v.chiTiet&&v.chiTiet[0])?v.chiTiet[0].tkNo:'6422',
        tkCo:'1111', daPhanBo:false, _src:'cash' });
    });

    // 3. Phiếu UNC / chuyển khoản (bankVouchers loại 'chi')
    (AppData.bankVouchers||[]).forEach(function(v){
      if (v.loai!=='chi') return;
      var tongTien = v.tongTien || v.soTien || 0;
      push({ voucherId:v.id, loaiCT:'Ủy nhiệm chi',
        ngay:v.ngayCT||v.ngayHT||'', tenNcc:v.tenNguoiNhan||v.tenDoiTuong||'', ncc:v.doiTuong||'',
        soTien:tongTien, dienGiai:v.noiDung||v.lyDo||('UNC '+v.id),
        tkNo:(v.chiTiet&&v.chiTiet[0])?v.chiTiet[0].tkNo:'6422',
        tkCo:'1121', daPhanBo:false, _src:'bank' });
    });

    // 4. AppData.serviceCosts (cũ - compat)
    (AppData.serviceCosts||[]).forEach(function(s){
      push({ voucherId:s.voucherId, loaiCT:'Chi phí DV',
        ngay:s.ngay||'', tenNcc:s.tenNcc||s.ncc||'', ncc:s.ncc||'',
        soTien:s.soTien||0, dienGiai:s.dienGiai||('CP '+s.voucherId),
        tkNo:'1562', tkCo:'331', daPhanBo:s.daPhanBo||false, _src:'service' });
    });

    // Sắp xếp mới nhất trước
    list.sort(function(a,b){ return (b.ngay||'').localeCompare(a.ngay||''); });
    return list;
  }

  // Tách riêng để _filterCTCP gọi lại mà không re-render toàn modal
  var _ctcpSrcColors = {
    'purchase-dv': {bg:'#e8f4f8',color:'#17a2b8', lbl:'Mua DV'},
    'cash':        {bg:'#fff3cd',color:'#856404', lbl:'Phiếu chi'},
    'bank':        {bg:'#e8f0fe',color:'#4a89dc', lbl:'UNC'},
    'service':     {bg:'#f0fff4',color:'#27ae60', lbl:'Chi phí DV'},
  };

  function _buildCTCPRows(filtered, selectedIds){
    if (!filtered.length) return '<tr><td colspan="8" style="text-align:center;padding:30px;color:#adb5bd">' +
      '<i class="fas fa-inbox" style="font-size:28px;display:block;margin-bottom:8px;opacity:.3"></i>' +
      'Không tìm thấy chứng từ phù hợp</td></tr>';

    return filtered.map(function(ct){
      var checked = selectedIds.indexOf(ct.voucherId)>=0;
      var src = _ctcpSrcColors[ct._src] || {bg:'#f8f9fa',color:'#6c757d',lbl:ct.loaiCT||'—'};
      var loaiBadge = '<span style="background:'+src.bg+';color:'+src.color+';padding:2px 7px;border-radius:10px;font-size:11px;font-weight:600;white-space:nowrap">'+src.lbl+'</span>';
      var statusBadge = ct.daPhanBo
        ? '<span style="color:#2ecc71;font-size:10px"><i class="fas fa-check"></i> Đã PB</span>'
        : '<span style="color:#adb5bd;font-size:10px">—</span>';
      return '<tr class="ctcp-row'+(checked?' ctcp-row-checked':'')+'" onclick="PurchaseModule._toggleCTCP(\''+escAttr(ct.voucherId)+'\',this)" style="cursor:pointer">' +
        '<td style="text-align:center;width:36px"><input type="checkbox" '+(checked?'checked':'')+' onclick="event.stopPropagation();PurchaseModule._toggleCTCP(\''+escAttr(ct.voucherId)+'\',this.closest(\'tr\'))"></td>' +
        '<td>'+loaiBadge+'</td>' +
        '<td><b>'+escAttr(ct.voucherId)+'</b></td>' +
        '<td style="white-space:nowrap;font-size:12px">'+escAttr(ct.ngay)+'</td>' +
        '<td style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+escAttr(ct.tenNcc)+'</td>' +
        '<td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#555;font-size:12px">'+escAttr(ct.dienGiai)+'</td>' +
        '<td style="text-align:right;font-weight:700;color:#e67e22;white-space:nowrap">'+fmt(ct.soTien)+'</td>' +
        '<td style="text-align:center">'+statusBadge+'</td>' +
      '</tr>';
    }).join('');
  }

  function _renderPickerCTCP(list, selectedIds, q){
    var existing = document.getElementById('ctcp-picker-host');
    if (existing) existing.remove();

    var filtered = q ? list.filter(function(x){
      return (x.voucherId+x.tenNcc+x.dienGiai).toLowerCase().indexOf(q.toLowerCase())>=0;
    }) : list;

    var rows = _buildCTCPRows(filtered, selectedIds);

    var host = document.createElement('div');
    host.id = 'ctcp-picker-host';
    host.className = 'misa-picker-overlay';
    host.innerHTML =
      '<div class="misa-picker-modal" style="width:900px;max-width:95vw;">' +
        '<div class="misa-picker-header" style="background:linear-gradient(135deg,#17a2b8,#0e7090)">' +
          '<i class="fas fa-file-invoice"></i>&nbsp;Chọn chứng từ chi phí mua hàng' +
          '<button class="misa-picker-close" onclick="PurchaseModule._closePickerCTCP()">×</button>' +
        '</div>' +
        '<div class="misa-picker-body" style="padding:14px;">' +
          '<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">' +
            '<div class="misa-search" style="flex:1">' +
              '<i class="fas fa-search"></i>' +
              '<input id="ctcp-search" placeholder="Tìm theo số CT, NCC, diễn giải, số tiền..." value="'+escAttr(q)+'" ' +
                'oninput="PurchaseModule._filterCTCP(this.value)"/>' +
            '</div>' +
            '<span class="ctcp-count" style="color:#6c757d;font-size:12px">'+filtered.length+' chứng từ</span>' +
          '</div>' +
          // Filter tabs theo loại CT
          '<div style="display:flex;gap:5px;margin-bottom:10px;flex-wrap:wrap">' +
            ['all','cash','bank','purchase-dv'].map(function(k){
              var lbl={all:'Tất cả',cash:'Phiếu chi (TM)',bank:'UNC/Chuyển khoản','purchase-dv':'Mua dịch vụ'}[k]||k;
              var cnt=k==='all'?list.length:list.filter(function(x){return x._src===k;}).length;
              if(cnt===0&&k!=='all') return '';
              return '<button onclick="PurchaseModule._filterCTCPLoai(\''+k+'\')" style="padding:3px 11px;border:1px solid #c5d0db;border-radius:14px;background:#fff;cursor:pointer;font-size:12px;color:#495057">'+lbl+' ('+cnt+')</button>';
            }).join('') +
          '</div>' +
          (list.length===0 ?
            '<div style="text-align:center;padding:40px;color:#adb5bd">' +
              '<i class="fas fa-file-slash" style="font-size:36px;display:block;margin-bottom:10px;opacity:.3"></i>' +
              '<b>Chưa có chứng từ chi phí</b><br>' +
              '<small>Tạo phiếu mua dịch vụ và tích <b>Là chi phí mua hàng</b>,<br>hoặc thêm dòng thủ công trong tab Chi phí.</small>' +
            '</div>'
          :
            '<div style="max-height:55vh;overflow:auto;border:1px solid #dee2e6;border-radius:6px">' +
              '<table class="misa-pick-table" style="width:100%" id="ctcp-table">' +
                '<thead><tr>' +
                  '<th style="width:36px"><input type="checkbox" onchange="PurchaseModule._selectAllCTCP(this.checked)"></th>' +
                  '<th style="width:90px">Loại CT</th>' +
                  '<th style="width:100px">Số CT</th>' +
                  '<th style="width:90px">Ngày</th>' +
                  '<th style="width:150px">NCC/Đối tượng</th>' +
                  '<th>Diễn giải</th>' +
                  '<th style="width:130px;text-align:right">Số tiền</th>' +
                  '<th style="width:50px;text-align:center">PB</th>' +
                '</tr></thead>' +
                '<tbody id="ctcp-tbody">'+rows+'</tbody>' +
              '</table>' +
            '</div>'
          ) +
          '<div style="margin-top:10px;padding:8px 12px;background:#e8f4f8;border-radius:6px;font-size:12px;color:#0e7090">' +
            '<i class="fas fa-lightbulb"></i>&nbsp;' +
            'Tích chọn một hoặc nhiều chứng từ. Số tiền sẽ được nhập vào bảng chi phí để phân bổ.' +
          '</div>' +
        '</div>' +
        '<div style="padding:12px 18px;border-top:1px solid #dee2e6;display:flex;gap:10px;justify-content:space-between;align-items:center">' +
          '<span id="ctcp-sum" style="font-weight:700;color:#17a2b8"></span>' +
          '<div style="display:flex;gap:10px">' +
            '<button class="btn-misa-cancel" onclick="PurchaseModule._closePickerCTCP()">Hủy</button>' +
            '<button class="btn-misa-save" onclick="PurchaseModule._applyPickerCTCP()" style="background:#17a2b8"><i class="fas fa-check"></i> Chọn</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(host);

    // Lưu list vào host để dùng khi apply
    host._ctcpList = list;
    host._ctcpSelected = selectedIds.slice();
    _updateCTCPSum();
    // Focus ô search sau khi render
    setTimeout(function(){ var s=document.getElementById('ctcp-search'); if(s) s.focus(); },50);
  }

  // List tạm lưu trong closure
  var _ctcpList = [];
  var _ctcpSelected = [];

  function _filterCTCP(q){
    var host = document.getElementById('ctcp-picker-host');
    if (!host) return;
    var list = host._ctcpList || [];
    var sel  = host._ctcpSelected || [];
    var loai = host._ctcpLoaiFilter || 'all';
    // Filter theo loại
    var byLoai = (loai==='all') ? list : list.filter(function(x){return x._src===loai;});
    // Filter theo từ khóa
    var filtered = q ? byLoai.filter(function(x){
      return (x.voucherId+' '+x.tenNcc+' '+x.dienGiai+' '+x.soTien)
        .toLowerCase().indexOf(q.toLowerCase())>=0;
    }) : byLoai;
    var tbody = document.getElementById('ctcp-tbody');
    var cntEl = host.querySelector('.ctcp-count');
    if (tbody) tbody.innerHTML = _buildCTCPRows(filtered, sel);
    if (cntEl) cntEl.textContent = filtered.length + ' chứng từ';
  }

  function _filterCTCPLoai(loai){
    var host = document.getElementById('ctcp-picker-host');
    if (!host) return;
    host._ctcpLoaiFilter = loai;
    // Cập nhật style nút active
    var btns = host.querySelectorAll('[onclick*="_filterCTCPLoai"]');
    btns.forEach(function(b){
      var isActive = b.getAttribute('onclick').indexOf("'"+loai+"'")>=0;
      b.style.background = isActive ? '#4a89dc' : '#fff';
      b.style.color = isActive ? '#fff' : '#495057';
      b.style.borderColor = isActive ? '#4a89dc' : '#c5d0db';
      b.style.fontWeight = isActive ? '600' : '400';
    });
    var q = (document.getElementById('ctcp-search')||{}).value || '';
    _filterCTCP(q);
  }

  function _toggleCTCP(voucherId, row){
    var host = document.getElementById('ctcp-picker-host');
    if (!host) return;
    var sel = host._ctcpSelected;
    var idx = sel.indexOf(voucherId);
    var cb = row ? row.querySelector('input[type=checkbox]') : null;
    if (idx>=0) {
      sel.splice(idx, 1);
      if (row) row.classList.remove('ctcp-row-checked');
      if (cb) cb.checked = false;
    } else {
      sel.push(voucherId);
      if (row) row.classList.add('ctcp-row-checked');
      if (cb) cb.checked = true;
    }
    _updateCTCPSum();
  }

  function _selectAllCTCP(checked){
    var host = document.getElementById('ctcp-picker-host');
    if (!host) return;
    var rows = host.querySelectorAll('.ctcp-row');
    rows.forEach(function(row){
      var cb = row.querySelector('input[type=checkbox]');
      // Lấy voucherId từ data trong row (cột 2, text)
      var vid = row.cells[1] ? row.cells[1].textContent.trim() : '';
      if (!vid) return;
      cb.checked = checked;
      if (checked) {
        row.classList.add('ctcp-row-checked');
        if (host._ctcpSelected.indexOf(vid)<0) host._ctcpSelected.push(vid);
      } else {
        row.classList.remove('ctcp-row-checked');
        host._ctcpSelected = host._ctcpSelected.filter(function(x){return x!==vid;});
      }
    });
    _updateCTCPSum();
  }

  function _updateCTCPSum(){
    var host = document.getElementById('ctcp-picker-host');
    if (!host) return;
    var sel = host._ctcpSelected;
    var total = (host._ctcpList||[]).filter(function(x){return sel.indexOf(x.voucherId)>=0;})
      .reduce(function(s,x){return s+x.soTien;},0);
    var el = document.getElementById('ctcp-sum');
    if (el) el.innerHTML = sel.length>0
      ? '<i class="fas fa-check-square"></i> Đã chọn '+sel.length+' CT — Tổng: <span style="color:#e67e22">'+fmt(total)+'</span>'
      : '';
  }

  function _applyPickerCTCP(){
    var host = document.getElementById('ctcp-picker-host');
    if (!host || !_eNK) return;
    var sel = host._ctcpSelected;
    var list = host._ctcpList;

    if (!_eNK.chiPhiMuaHang) _eNK.chiPhiMuaHang = [];

    sel.forEach(function(vid){
      var ct = list.find(function(x){return x.voucherId===vid;});
      if (!ct) return;
      // Không thêm trùng
      var already = _eNK.chiPhiMuaHang.some(function(c){return c.voucherId===vid;});
      if (!already) {
        _eNK.chiPhiMuaHang.push({
          voucherId: ct.voucherId,
          dienGiai: ct.dienGiai,
          tkNo: ct.tkNo||'1562',
          tkCo: ct.tkCo||'331',
          soTien: ct.soTien,
          ncc: ct.ncc,
          tenNcc: ct.tenNcc,
          ghiChu: '',
          daPhanBo: false,
          type: 'voucher'
        });
      }
    });

    // Xóa các dòng đã bỏ tích
    _eNK.chiPhiMuaHang = _eNK.chiPhiMuaHang.filter(function(c){
      if (!c.voucherId) return true; // dòng thủ công giữ lại
      return sel.indexOf(c.voucherId)>=0;
    });

    _closePickerCTCP();
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
    showToast('Đã thêm '+sel.length+' chứng từ chi phí', 'success');
  }

  function _closePickerCTCP(){
    var h = document.getElementById('ctcp-picker-host');
    if (h) h.remove();
  }

  // ============================================================
  // TAB: THUẾ (cho hàng nhập khẩu)
  // ============================================================
  function renderTabThue(){
    var d = _eNK;
    if (!d.thueNK) d.thueNK = [];
    var tongTienHang = d.hangHoa.reduce(function(s,h){return s+((h.thanhTien||0)*(d.tyGia||1));},0);
    var rows = d.thueNK.map(function(t, i){
      var tien = (+t.tyLe||0)>0 ? Math.round(tongTienHang*(t.tyLe||0)/100) : (t.soTien||0);
      // Recompute soTien if tyLe set
      if ((+t.tyLe||0)>0) t.soTien = tien;
      return '<tr>' +
        '<td>'+(i+1)+'</td>' +
        '<td><select class="cell-input c" onchange="PurchaseModule.onChangeThue('+i+',\'loai\',this.value)" style="width:90px">' +
          LOAI_THUE.map(function(lt){return '<option value="'+lt.ma+'" '+(t.loai===lt.ma?'selected':'')+'>'+lt.ma+'</option>';}).join('') +
          '</select></td>' +
        '<td><input class="cell-input" value="'+escAttr(t.dienGiai||'')+'" oninput="PurchaseModule.onChangeThue('+i+',\'dienGiai\',this.value)"/></td>' +
        '<td><input class="cell-input c" value="'+escAttr(t.tkNo||'1521')+'" style="width:55px" oninput="PurchaseModule.onChangeThue('+i+',\'tkNo\',this.value)"/></td>' +
        '<td><input class="cell-input c" value="'+escAttr(t.tkCo||'3333')+'" style="width:60px" oninput="PurchaseModule.onChangeThue('+i+',\'tkCo\',this.value)"/></td>' +
        '<td><input class="cell-input r" value="'+(t.tyLe||0)+'" oninput="PurchaseModule.onChangeThue('+i+',\'tyLe\',+this.value||0)" placeholder="%"/></td>' +
        '<td><input class="cell-input r" value="'+fmt(t.soTien||0)+'" oninput="PurchaseModule.onChangeThue('+i+',\'soTien\',PurchaseModule._parseN(this.value))"/></td>' +
        '<td><button class="row-del-btn" onclick="PurchaseModule.delThue('+i+')"><i class="fas fa-times"></i></button></td>' +
      '</tr>';
    }).join('');

    var tongThue = d.thueNK.reduce(function(s,t){return s+(+t.soTien||0);},0);

    return '<div class="cp-section-info"><i class="fas fa-info-circle"></i> ' +
      '<b>Thuế hàng nhập khẩu</b>: nhập tỷ lệ % hoặc số tiền cố định. Hệ thống tự cập nhật vào giá trị nhập kho và bút toán hạch toán.</div>' +
    '<div class="cp-toolbar">' +
      '<button class="misa-btn-default" onclick="PurchaseModule.addThue()"><i class="fas fa-plus"></i> Thêm thuế</button>' +
      '<button class="misa-btn-default" onclick="PurchaseModule.recalcThue()"><i class="fas fa-calculator"></i> Tính lại thuế</button>' +
      '<span style="margin-left:auto;font-weight:600">Tổng thuế: <span style="color:#e74c3c">'+fmt(tongThue)+'</span></span>' +
    '</div>' +
    '<div class="misa-table-scroll">' +
      '<table class="misa-form-table">' +
        '<thead><tr>' +
          '<th style="width:30px">#</th>' +
          '<th style="width:90px">Loại thuế</th>' +
          '<th style="min-width:220px">Diễn giải</th>' +
          '<th style="width:65px">TK Nợ</th>' +
          '<th style="width:70px">TK Có</th>' +
          '<th style="width:80px">Tỷ lệ %</th>' +
          '<th style="width:140px">Số tiền</th>' +
          '<th style="width:32px"></th>' +
        '</tr></thead>' +
        '<tbody>'+(rows||'<tr><td colspan="8" class="ob-empty"><i class="fas fa-inbox"></i><br>Chưa có thuế nào</td></tr>')+'</tbody>' +
      '</table>' +
    '</div>';
  }

  function addThue(){
    if (!_eNK.thueNK) _eNK.thueNK = [];
    _eNK.thueNK.push({loai:'NK', dienGiai:'Thuế nhập khẩu', tkNo:'1521', tkCo:'3333', tyLe:0, soTien:0});
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
  }
  function delThue(i){
    _eNK.thueNK.splice(i,1);
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
  }
  function onChangeThue(i, k, v){
    if (!_eNK.thueNK[i]) return;
    _eNK.thueNK[i][k] = v;
    if (k==='loai') {
      var lt = LOAI_THUE.find(function(x){return x.ma===v;});
      if (lt) {
        _eNK.thueNK[i].tkNo = lt.tkNo;
        _eNK.thueNK[i].tkCo = lt.tkCo;
        _eNK.thueNK[i].dienGiai = lt.ten;
      }
    }
    rcNK();
  }
  function recalcThue(){
    if (!_eNK.thueNK) return;
    var tongTienHang = _eNK.hangHoa.reduce(function(s,h){return s+((h.thanhTien||0)*(_eNK.tyGia||1));},0);

    // 1. Tính NK / TTĐB / CBPG / BVMT trước (trên giá nhập)
    _eNK.thueNK.forEach(function(t){
      if (t.loai==='NK' || t.loai==='TTDB' || t.loai==='CBPG' || t.loai==='BVMT') {
        if ((+t.tyLe||0)>0) t.soTien = Math.round(tongTienHang*(+t.tyLe||0)/100);
      }
    });

    // 2. GTGT hàng NK = (Giá + NK + TTĐB + BVMT + CBPG) × % GTGT  — chuẩn TT133
    var sumOtherTaxes = _eNK.thueNK.reduce(function(s,t){
      return s + (t.loai!=='GTGT' ? (+t.soTien||0) : 0);
    },0);
    var baseForGTGT = tongTienHang + sumOtherTaxes;
    _eNK.thueNK.forEach(function(t){
      if (t.loai==='GTGT' && (+t.tyLe||0)>0) {
        t.soTien = Math.round(baseForGTGT*(+t.tyLe||0)/100);
      }
    });

    var host = document.getElementById('nk-inner-content');
    if (host) host.innerHTML = renderInnerTab();
    rcNK();
  }

  // ============================================================
  // TAB: PHÍ TRƯỚC HẢI QUAN / PHÍ HÀNG VỀ KHO
  // (Đơn giản: dùng cùng cấu trúc chiPhiMuaHang nhưng filter theo type)
  // ============================================================
  function renderTabPhiTrcHQ(){
    return _renderPhiCustom('Phí trước hải quan', 'truoc-hq');
  }
  function renderTabPhiVeKho(){
    return _renderPhiCustom('Phí hàng về kho', 've-kho');
  }
  function _renderPhiCustom(title, type){
    var d = _eNK;
    if (!d.chiPhiMuaHang) d.chiPhiMuaHang = [];
    var list = d.chiPhiMuaHang.filter(function(c){return (c.type||'cp')===type;});
    var rows = list.map(function(c){
      var i = d.chiPhiMuaHang.indexOf(c);
      return '<tr>' +
        '<td>'+(i+1)+'</td>' +
        '<td><input class="cell-input" value="'+escAttr(c.dienGiai||'')+'" oninput="PurchaseModule.onChangeCP('+i+',\'dienGiai\',this.value)"/></td>' +
        '<td><input class="cell-input c" value="'+escAttr(c.tkNo||'1521')+'" oninput="PurchaseModule.onChangeCP('+i+',\'tkNo\',this.value)"/></td>' +
        '<td><input class="cell-input c" value="'+escAttr(c.tkCo||'331')+'" oninput="PurchaseModule.onChangeCP('+i+',\'tkCo\',this.value)"/></td>' +
        '<td><input class="cell-input r" value="'+fmt(c.soTien||0)+'" oninput="PurchaseModule.onChangeCP('+i+',\'soTien\',PurchaseModule._parseN(this.value))"/></td>' +
        '<td>'+cellLookupCP('ncc', c.ncc, i, 'pickCPNCC')+'</td>' +
        '<td><input class="cell-input" value="'+escAttr(c.ghiChu||'')+'" oninput="PurchaseModule.onChangeCP('+i+',\'ghiChu\',this.value)"/></td>' +
        '<td><button class="row-del-btn" onclick="PurchaseModule.delCP('+i+')"><i class="fas fa-times"></i></button></td>' +
      '</tr>';
    }).join('');
    var tong = list.reduce(function(s,c){return s+(+c.soTien||0);},0);
    return '<div class="cp-section-info"><i class="fas fa-info-circle"></i> <b>'+title+'</b>: các chi phí phát sinh '+(type==='truoc-hq'?'trước khi thông quan':'sau thông quan để đưa hàng về kho')+'. Có thể phân bổ vào giá vốn hàng nhập kho.</div>' +
      '<div class="cp-toolbar">' +
        '<button class="misa-btn-default" onclick="PurchaseModule.addCPType(\''+type+'\')"><i class="fas fa-plus"></i> Thêm dòng</button>' +
        '<button class="misa-btn-default" onclick="PurchaseModule.openAllocModal()"><i class="fas fa-share-alt"></i> Phân bổ vào hàng</button>' +
        '<span style="margin-left:auto;font-weight:600">Tổng: <span style="color:#e67e22">'+fmt(tong)+'</span></span>' +
      '</div>' +
      '<div class="misa-table-scroll"><table class="misa-form-table">' +
        '<thead><tr>' +
          '<th style="width:30px">#</th>' +
          '<th style="min-width:220px">Diễn giải</th>' +
          '<th style="width:80px">TK Nợ</th>' +
          '<th style="width:80px">TK Có</th>' +
          '<th style="width:140px">Số tiền</th>' +
          '<th style="width:200px">Đối tác</th>' +
          '<th>Ghi chú</th>' +
          '<th style="width:32px"></th>' +
        '</tr></thead>' +
        '<tbody>'+(rows||'<tr><td colspan="8" class="ob-empty"><i class="fas fa-inbox"></i><br>Chưa có khoản phí nào</td></tr>')+'</tbody>' +
      '</table></div>';
  }
  function addCPType(type){
    if (!_eNK.chiPhiMuaHang) _eNK.chiPhiMuaHang = [];
    _eNK.chiPhiMuaHang.push({dienGiai:'', tkNo:'1521', tkCo:'331', soTien:0, ncc:'', tenNcc:'', ghiChu:'', type:type});
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
  }

  // ============================================================
  // TÍNH TOÁN NK
  // ============================================================

  // Đồng bộ dòng CPMH từ hangHoa sang chiPhiMuaHang
  // Chỉ sync dòng loại nhap-kho/khong-qua-kho (không phải nhập khẩu)
  function _syncCPMHRows(){
    if (!_eNK) return;
    if (!_eNK.chiPhiMuaHang) _eNK.chiPhiMuaHang = [];
    var loai = _eNK.loai;
    if (loai === 'nhap-khau-kho' || loai === 'nhap-khau-kk') return; // nhập khẩu: dùng tab phí riêng

    // Gom tất cả dòng CPMH từ hangHoa
    (_eNK.hangHoa||[]).forEach(function(h, rowIdx){
      if ((h.ma||'').toUpperCase() !== 'CPMH') return;
      var key = 'hang-tien-' + rowIdx; // key ổn định theo vị trí dòng
      var existing = _eNK.chiPhiMuaHang.find(function(c){ return c._hangKey === key; });
      if (existing) {
        // Cập nhật số tiền nếu thay đổi
        existing.soTien = h.thanhTien || 0;
        existing.dienGiai = h.ten || 'Chi phí mua hàng';
        existing.tkNo = h.tkKho || '1562';
      } else {
        _eNK.chiPhiMuaHang.push({
          _hangKey: key,
          dienGiai: h.ten || 'Chi phí mua hàng',
          tkNo: h.tkKho || '1562',
          tkCo: '331',
          soTien: h.thanhTien || 0,
          ncc: _eNK.ncc || '',
          tenNcc: _eNK.tenNcc || '',
          ghiChu: '',
          daPhanBo: false,
          type: 'hang-tien'
        });
      }
    });

    // Xóa các entry không còn dòng tương ứng trong hangHoa
    var validKeys = (_eNK.hangHoa||[]).map(function(h, idx){
      return (h.ma||'').toUpperCase()==='CPMH' ? 'hang-tien-'+idx : null;
    }).filter(Boolean);
    _eNK.chiPhiMuaHang = _eNK.chiPhiMuaHang.filter(function(c){
      if (!c._hangKey) return true; // giữ dòng thủ công và chứng từ
      return validKeys.indexOf(c._hangKey) >= 0;
    });
  }

  function calcNK(i){
    var d = _eNK;
    var h = d.hangHoa[i];
    h.thanhTien = Math.round((h.soLuong||0)*(h.donGia||0));

    if (d.loai==='nhap-khau-kho' || d.loai==='nhap-khau-kk') {
      // NK: thuế NK / TTĐB / GTGT phân bổ về dòng theo tỷ trọng (tính trong rcNK)
      h.thanhTienVND = Math.round(h.thanhTien * (d.tyGia||1));
    } else {
      var ts = parseFloat(h.thueSuat)||0;
      h.tienThue = Math.round(h.thanhTien * ts/100);
    }
    _syncCPMHRows();
    rcNK();
    redrawCellsRow(i);
  }
  function redrawCellsRow(i){
    var h = _eNK.hangHoa[i];
    var t;
    if (t=document.getElementById('n-tt-'+i)) t.value = fmt(h.thanhTien);
    if (t=document.getElementById('n-ttv-'+i)) t.value = fmt(h.thanhTienVND);
    if (t=document.getElementById('n-tax-'+i)) t.value = fmt(h.tienThue||0);
    if (t=document.getElementById('n-nk-'+i))  t.value = fmt(h.thueNK||0);
    if (t=document.getElementById('n-ttdb-'+i))t.value = fmt(h.thueTTDB||0);
    if (t=document.getElementById('n-gtgt-'+i))t.value = fmt(h.thueGTGT||0);
    if (t=document.getElementById('n-cp-'+i))  t.value = fmt(h.cpPhanBo||0);
    if (t=document.getElementById('n-gtnk-'+i))t.value = fmt(h.giaTriNhapKho||0);
  }

  function rcNK(){
    if (!_eNK) return;
    var d = _eNK;
    var loai = d.loai;
    var tg = d.tyGia||1;

    // 1. Tổng tiền hàng (quy ra VND) — chỉ tính dòng hàng hóa thật, không tính CPMH
    var hangThat = d.hangHoa.filter(function(h){ return (h.ma||'').toUpperCase()!=='CPMH'; });
    var tongTienHangVND = hangThat.reduce(function(s,h){
      var tt = (h.thanhTien||0)*(loai.indexOf('nhap-khau')===0 ? tg : 1);
      return s + tt;
    },0);

    // 2. Phân bổ thuế NK → từng dòng theo giá trị
    var tongNK=0, tongTTDB=0, tongBVMT=0, tongCBPG=0, tongGTGT_NK=0;
    if (loai.indexOf('nhap-khau')===0 && d.thueNK) {
      var thueByLoai = {NK:0, TTDB:0, BVMT:0, CBPG:0, GTGT:0};
      d.thueNK.forEach(function(t){
        thueByLoai[t.loai] = (thueByLoai[t.loai]||0) + (+t.soTien||0);
      });
      tongNK = thueByLoai.NK; tongTTDB = thueByLoai.TTDB;
      tongBVMT = thueByLoai.BVMT; tongCBPG = thueByLoai.CBPG;
      tongGTGT_NK = thueByLoai.GTGT;

      // Phân bổ về từng dòng theo tỷ trọng giá trị
      d.hangHoa.forEach(function(h){
        var ttvnd = (h.thanhTien||0)*tg;
        var ratio = tongTienHangVND>0 ? ttvnd/tongTienHangVND : 0;
        h.thueNK   = Math.round(thueByLoai.NK * ratio);
        h.thueTTDB = Math.round(thueByLoai.TTDB * ratio);
        h.thueBVMT = Math.round(thueByLoai.BVMT * ratio);
        h.thueCBPG = Math.round(thueByLoai.CBPG * ratio);
        h.thueGTGT = Math.round(thueByLoai.GTGT * ratio);
      });
    } else {
      // Trong nước: Thuế GTGT theo từng dòng
      d.hangHoa.forEach(function(h){
        var ts = parseFloat(h.thueSuat)||0;
        h.tienThue = Math.round((h.thanhTien||0)*ts/100);
      });
    }
    var tongThueGTGT = loai.indexOf('nhap-khau')===0 ? tongGTGT_NK :
      d.hangHoa.reduce(function(s,h){return s+(+h.tienThue||0);},0);

    // 3. Tổng chi phí mua hàng (đã được phân bổ về dòng — giá trị h.cpPhanBo đã có)
    var tongCPMH = (d.chiPhiMuaHang||[]).reduce(function(s,c){return s+(+c.soTien||0);},0);

    // 4. Tính giá trị nhập kho từng dòng
    //    Dòng CPMH: giaTriNhapKho = 0 (CP được phân bổ vào hàng thật, không nhập tồn kho riêng)
    d.hangHoa.forEach(function(h){
      if ((h.ma||'').toUpperCase()==='CPMH') {
        h.giaTriNhapKho = 0;
        h.cpPhanBo = 0;
        return;
      }
      var base = (h.thanhTien||0)*(loai.indexOf('nhap-khau')===0?tg:1);
      h.giaTriNhapKho = Math.round(base + (h.thueNK||0) + (h.thueTTDB||0) + (h.thueBVMT||0) + (h.thueCBPG||0) + (h.cpPhanBo||0));
    });

    // 5. Tổng thanh toán
    // - Trong nước: tổng tiền hàng + thuế GTGT (CPMH thường ở chứng từ riêng nên không +)
    // - Nhập khẩu: tổng tiền hàng (VND) + tổng thuế NK/TTĐB/BVMT/GTGT (CPMH cũng riêng)
    // CPMH trong bảng hàng được tính vào tongTT (đã trả cho NCC kèm hóa đơn)
    var tongCPMH_hangTien = d.hangHoa.reduce(function(s,h){
      return (h.ma||'').toUpperCase()==='CPMH' ? s+(h.thanhTien||0) : s;
    }, 0);
    var tongThueGTGT_all = d.hangHoa.reduce(function(s,h){return s+(+h.tienThue||0);}, 0);
    if (loai.indexOf('nhap-khau')===0) tongThueGTGT_all = tongGTGT_NK;

    var tongTT;
    if (loai.indexOf('nhap-khau')===0) {
      tongTT = tongTienHangVND + tongNK + tongTTDB + tongBVMT + tongCBPG + tongThueGTGT_all;
    } else {
      // Trong nước: tổng TT = tổng tiền hàng thật + tiền CPMH + toàn bộ thuế GTGT
      tongTT = tongTienHangVND + tongCPMH_hangTien + tongThueGTGT_all;
    }
    tongThueGTGT = tongThueGTGT_all;

    d.tongTienHang = tongTienHangVND;
    d.tongThueGTGT = tongThueGTGT;
    d.tongCPMH = tongCPMH;
    d.tongNK = tongNK; d.tongTTDB = tongTTDB; d.tongBVMT = tongBVMT; d.tongCBPG = tongCBPG;
    d.tongTT = tongTT;

    // Render về DOM
    var el;
    if (el=document.getElementById('nk-top')) el.textContent = fmt(tongTT);
    if (el=document.getElementById('nk-rc')) el.textContent = d.hangHoa.length;
    setSumValues();

    // Cập nhật từng row (cả thuế và CP phân bổ)
    d.hangHoa.forEach(function(_,i){ redrawCellsRow(i); });
  }

  function setSumValues(){
    var d = _eNK;
    var el;
    if (el=document.getElementById('s-tien-hang')) el.textContent = fmt(d.tongTienHang||0);
    if (el=document.getElementById('s-thue-gtgt')) el.textContent = fmt(d.tongThueGTGT||0);
    if (el=document.getElementById('s-tong-tt'))   el.textContent = fmt(d.tongTT||0);
    if (el=document.getElementById('s-cpmh'))      el.textContent = fmt(d.tongCPMH||0);
    // Giá trị nhập kho = tổng giaTriNhapKho của hàng thật (đã gồm cpPhanBo phân bổ)
    var _gtnkTotal = (d.hangHoa||[]).reduce(function(s,h){
      return (h.ma||'').toUpperCase()==='CPMH' ? s : s+(h.giaTriNhapKho||0);
    },0);
    if (el=document.getElementById('s-gtnk')) el.textContent = fmt(_gtnkTotal);
    if (el=document.getElementById('s-thue-nk'))   el.textContent = fmt(d.tongNK||0);
    if (el=document.getElementById('s-thue-ttdb')) el.textContent = fmt(d.tongTTDB||0);
    if (el=document.getElementById('s-thue-bvmt')) el.textContent = fmt(d.tongBVMT||0);
    if (el=document.getElementById('s-thue-cbpg')) el.textContent = fmt(d.tongCBPG||0);
  }

  function summaryByLoai(d, loai){
    if (loai==='nhap-kho') {
      return '<div class="sum-row"><span>Tổng tiền hàng</span><span id="s-tien-hang">'+fmt(d.tongTienHang||0)+'</span></div>' +
        '<div class="sum-row"><span>Thuế GTGT</span><span id="s-thue-gtgt">'+fmt(d.tongThueGTGT||0)+'</span></div>' +
        '<div class="sum-row sum-total"><span>Tổng tiền thanh toán</span><span id="s-tong-tt">'+fmt(d.tongTT||0)+'</span></div>' +
        '<div class="sum-row"><span>Chi phí mua hàng</span><span id="s-cpmh">'+fmt(d.tongCPMH||0)+'</span></div>' +
        '<div class="sum-row sum-highlight"><span>Giá trị nhập kho</span><span id="s-gtnk">'+fmt((d.hangHoa||[]).reduce(function(s,h){return (h.ma||'').toUpperCase()==='CPMH'?s:s+(h.giaTriNhapKho||0);},0))+'</span></div>';
    }
    if (loai==='khong-qua-kho') {
      return '<div class="sum-row"><span>Tổng tiền hàng</span><span id="s-tien-hang">'+fmt(d.tongTienHang||0)+'</span></div>' +
        '<div class="sum-row"><span>Thuế GTGT</span><span id="s-thue-gtgt">'+fmt(d.tongThueGTGT||0)+'</span></div>' +
        '<div class="sum-row sum-total"><span>Tổng tiền thanh toán</span><span id="s-tong-tt">'+fmt(d.tongTT||0)+'</span></div>' +
        '<div class="sum-row"><span>Chi phí mua hàng</span><span id="s-cpmh">'+fmt(d.tongCPMH||0)+'</span></div>';
    }
    if (loai==='nhap-khau-kho' || loai==='nhap-khau-kk') {
      return '<div class="sum-row"><span>Tổng tiền hàng (VND)</span><span id="s-tien-hang">'+fmt(d.tongTienHang||0)+'</span></div>' +
        '<div class="sum-row"><span>Thuế nhập khẩu</span><span id="s-thue-nk">'+fmt(d.tongNK||0)+'</span></div>' +
        '<div class="sum-row"><span>Thuế TTĐB</span><span id="s-thue-ttdb">'+fmt(d.tongTTDB||0)+'</span></div>' +
        '<div class="sum-row"><span>Thuế BVMT</span><span id="s-thue-bvmt">'+fmt(d.tongBVMT||0)+'</span></div>' +
        '<div class="sum-row"><span>Thuế CBPG</span><span id="s-thue-cbpg">'+fmt(d.tongCBPG||0)+'</span></div>' +
        '<div class="sum-row"><span>Thuế GTGT</span><span id="s-thue-gtgt">'+fmt(d.tongThueGTGT||0)+'</span></div>' +
        '<div class="sum-row sum-total"><span>Tổng tiền thanh toán</span><span id="s-tong-tt">'+fmt(d.tongTT||0)+'</span></div>' +
        '<div class="sum-row"><span>Chi phí về kho</span><span id="s-cpmh">'+fmt(d.tongCPMH||0)+'</span></div>' +
        '<div class="sum-row sum-highlight"><span>Giá trị nhập kho</span><span id="s-gtnk">'+fmt((d.tongTienHang||0)+(d.tongNK||0)+(d.tongTTDB||0)+(d.tongBVMT||0)+(d.tongCBPG||0)+(d.tongCPMH||0))+'</span></div>';
    }
    // dich-vu
    return '<div class="sum-row"><span>Tổng tiền dịch vụ</span><span id="s-tien-hang">'+fmt(d.tongTienHang||0)+'</span></div>' +
      '<div class="sum-row"><span>Thuế GTGT</span><span id="s-thue-gtgt">'+fmt(d.tongThueGTGT||0)+'</span></div>' +
      '<div class="sum-row sum-total"><span>Tổng tiền thanh toán</span><span id="s-tong-tt">'+fmt(d.tongTT||0)+'</span></div>';
  }

  // ============================================================
  // ROW MANIP NK
  // ============================================================
  function onChangeRowNK(i, k, v){
    if (!_eNK || !_eNK.hangHoa[i]) return;
    _eNK.hangHoa[i][k] = v;
    if (k==='ma') {
      var vt = getVatTu(v);
      if (vt) {
        _eNK.hangHoa[i].ten = vt.ten;
        _eNK.hangHoa[i].dvt = vt.dvt;
        _eNK.hangHoa[i].donGia = vt.giaMuaGanNhat||0;
        if (_eNK.loai==='nhap-kho' && vt.tkKho) _eNK.hangHoa[i].tkKho = vt.tkKho;
        if (_eNK.loai==='khong-qua-kho' && vt.tkGiaVon) _eNK.hangHoa[i].tkChiPhi = vt.tkGiaVon;
        _eNK.hangHoa[i].thueSuat = vt.thueSuat||0;
        // re-render bảng để hiển thị dữ liệu mới
        _syncCPMHRows();
        var host = document.getElementById('nk-inner-content');
        if (host) host.innerHTML = renderInnerTab();
        calcNK(i);
      }
    } else if (k==='kho') {
      var kho = getKho(v);
      if (kho) {
        _eNK.hangHoa[i].tkKho = kho.tkKho;
        var h2 = document.getElementById('nk-inner-content');
        if (h2) h2.innerHTML = renderInnerTab();
        rcNK();
      }
    } else if (k==='soLuong' || k==='donGia' || k==='thueSuat') {
      // Tự động tính lại thành tiền + thuế khi user gõ
      calcNK(i);
    }
  }
  function addRowNK(){
    _eNK.hangHoa.push(blankRowNK(_eNK.loai));
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
  }
  function delRowNK(i){
    if (_eNK.hangHoa.length<=1) { _eNK.hangHoa[0]=blankRowNK(_eNK.loai); }
    else _eNK.hangHoa.splice(i,1);
    _syncCPMHRows(); // xóa dòng CPMH tương ứng khỏi chiPhiMuaHang
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
  }
  function clearRowsNK(){
    _eNK.hangHoa = [blankRowNK(_eNK.loai)];
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
  }

  // Set helpers cho _eNK
  window._eNK_set = function(k, v){ if (_eNK) _eNK[k] = v; };
  window._eNK_setDate = function(k, v){ if (_eNK) _eNK[k] = fromISODate(v); };
  window._eNK_setDateTime = function(k, v){
    if (!_eNK) return;
    if (!v) { _eNK[k] = ''; return; }
    var p = v.split('T');
    _eNK[k] = fromISODate(p[0])+' '+(p[1]||'00:00')+':00';
  };

  // ============================================================
  // PART 6 — MODAL PHÂN BỔ CHI PHÍ MUA HÀNG (MISA-style)
  // ============================================================
  function openAllocModal(){
    if (!_eNK || !_eNK.hangHoa || _eNK.hangHoa.length===0) {
      showToast('Chưa có dòng hàng để phân bổ', 'warning');
      return;
    }
    var totalCP = (_eNK.chiPhiMuaHang||[]).reduce(function(s,c){return s+(parseN(c.soTien)||0);},0);
    if (totalCP<=0) {
      showToast('Tổng chi phí mua hàng = 0, hãy nhập chi phí trước', 'warning');
      return;
    }
    // Chỉ lấy dòng hàng hóa thật — loại bỏ dòng CPMH (chi phí, không phải hàng hóa)
    var hangHoaThat = _eNK.hangHoa.filter(function(r){
      return (r.ma||'').toUpperCase() !== 'CPMH';
    });
    if (hangHoaThat.length === 0) {
      showToast('Không có dòng hàng hóa để phân bổ (dòng CPMH là chi phí, không nhận phân bổ)', 'warning');
      return;
    }
    _allocModal = { tieuThuc: 'gia-tri', soTienPB: totalCP, rows: hangHoaThat.map(function(r){
      var origIdx = _eNK.hangHoa.indexOf(r);
      var giaTri = (parseN(r.soLuong)||0) * (parseN(r.donGia)||0);
      return { idx:origIdx, ma:r.ma, ten:r.ten, soLuong:r.soLuong||0, giaTri:giaTri, trongSo:1, cpPhanBo:r.cpPhanBo||0 };
    })};
    _calcAllocRows();
    _renderAllocModal();
  }

  function _calcAllocRows(){
    if (!_allocModal) return;
    var t = _allocModal.tieuThuc;
    var sum = 0;
    _allocModal.rows.forEach(function(r){
      if (t==='so-luong') sum += parseN(r.soLuong)||0;
      else if (t==='gia-tri') sum += parseN(r.giaTri)||0;
      else sum += parseN(r.trongSo)||0;
    });
    var totalPB = parseN(_allocModal.soTienPB)||0;
    _allocModal.rows.forEach(function(r){
      var w = (t==='so-luong'?parseN(r.soLuong):(t==='gia-tri'?parseN(r.giaTri):parseN(r.trongSo)))||0;
      r.cpPhanBo = sum>0 ? Math.round(totalPB * w / sum) : 0;
    });
    // điều chỉnh dòng cuối cho đủ tổng (do làm tròn)
    if (_allocModal.rows.length>0) {
      var allocated = _allocModal.rows.reduce(function(s,r){return s+r.cpPhanBo;},0);
      var diff = totalPB - allocated;
      if (Math.abs(diff)>0) _allocModal.rows[_allocModal.rows.length-1].cpPhanBo += diff;
    }
  }

  function _renderAllocModal(){
    var existing = document.getElementById('alloc-modal-host');
    if (existing) existing.remove();
    var host = document.createElement('div');
    host.id = 'alloc-modal-host';
    host.className = 'misa-picker-overlay';
    var rows = _allocModal.rows.map(function(r,i){
      return '<tr>' +
        '<td class="num-cell">'+(i+1)+'</td>' +
        '<td>'+(r.ma||'')+'</td>' +
        '<td>'+(r.ten||'')+'</td>' +
        '<td class="num">'+fmtN(r.soLuong)+'</td>' +
        '<td class="num">'+fmt(r.giaTri)+'</td>' +
        '<td><input type="number" class="alloc-mini" min="0" step="0.01" value="'+(r.trongSo||1)+'" '+
          'oninput="PurchaseModule._setAllocRow('+i+', this.value)" '+
          (_allocModal.tieuThuc==='trong-so'?'':'disabled')+'></td>' +
        '<td class="num"><b>'+fmt(r.cpPhanBo)+'</b></td>' +
      '</tr>';
    }).join('');
    var sumPB = _allocModal.rows.reduce(function(s,r){return s+r.cpPhanBo;},0);
    host.innerHTML =
      '<div class="misa-picker-modal" style="width:1000px;max-width:95vw;">' +
        '<div class="misa-picker-header" style="background:linear-gradient(135deg,#7950f2 0%,#5f3dc4 100%)">' +
          '<i class="fas fa-percentage"></i> Phân bổ chi phí mua hàng' +
          '<button class="misa-picker-close" onclick="PurchaseModule._closeAlloc()">×</button>' +
        '</div>' +
        '<div class="misa-picker-body" style="padding:18px;">' +
          '<div style="display:flex;gap:18px;align-items:center;margin-bottom:14px;flex-wrap:wrap">' +
            '<label><b>Tiêu thức phân bổ:</b></label>' +
            '<label><input type="radio" name="alloc-tt" value="so-luong" '+(_allocModal.tieuThuc==='so-luong'?'checked':'')+' '+
              'onchange="PurchaseModule._setAllocTT(\'so-luong\')"> Theo số lượng</label>' +
            '<label><input type="radio" name="alloc-tt" value="gia-tri" '+(_allocModal.tieuThuc==='gia-tri'?'checked':'')+' '+
              'onchange="PurchaseModule._setAllocTT(\'gia-tri\')"> Theo giá trị</label>' +
            '<label><input type="radio" name="alloc-tt" value="trong-so" '+(_allocModal.tieuThuc==='trong-so'?'checked':'')+' '+
              'onchange="PurchaseModule._setAllocTT(\'trong-so\')"> Tự nhập trọng số</label>' +
            '<div style="margin-left:auto"><b>Tổng CP cần phân bổ: </b>' +
              '<input type="text" value="'+fmt(_allocModal.soTienPB)+'" id="alloc-tongpb" '+
              'onblur="PurchaseModule._setAllocTongPB(this.value)" '+
              'style="width:140px;text-align:right;padding:6px;border:1px solid #c5d0db;border-radius:4px;font-weight:600;color:#7950f2"></div>' +
          '</div>' +
          '<div style="max-height:50vh;overflow:auto;border:1px solid #e3e9ef;border-radius:6px">' +
            '<table class="misa-pick-table" style="width:100%">' +
              '<thead><tr>' +
                '<th style="width:40px">#</th>' +
                '<th style="width:100px">Mã hàng</th>' +
                '<th>Tên hàng</th>' +
                '<th style="width:80px;text-align:right">Số lượng</th>' +
                '<th style="width:120px;text-align:right">Giá trị</th>' +
                '<th style="width:90px">Trọng số</th>' +
                '<th style="width:140px;text-align:right">CP phân bổ</th>' +
              '</tr></thead>' +
              '<tbody>'+rows+'</tbody>' +
              '<tfoot><tr style="background:#f5f1ff;font-weight:600">' +
                '<td colspan="6" style="text-align:right;padding:10px">Tổng phân bổ:</td>' +
                '<td class="num" style="color:#7950f2">'+fmt(sumPB)+'</td>' +
              '</tr></tfoot>' +
            '</table>' +
          '</div>' +
          '<div style="margin-top:14px;padding:10px;background:#fff3cd;border-left:3px solid #f59e0b;border-radius:4px;font-size:12px;color:#664d03">' +
            '<i class="fas fa-info-circle"></i> Sau khi áp dụng, chi phí phân bổ sẽ được cộng vào giá trị nhập kho của từng mặt hàng. Công thức: <b>Giá trị nhập kho = Thành tiền + Thuế NK + TTĐB + BVMT + CBPG + CP phân bổ</b>' +
          '</div>' +
        '</div>' +
        '<div style="padding:12px 18px;border-top:1px solid #e3e9ef;display:flex;gap:10px;justify-content:flex-end">' +
          '<button class="btn-misa-cancel" onclick="PurchaseModule._closeAlloc()">Hủy</button>' +
          '<button class="btn-misa-save" onclick="PurchaseModule._applyAlloc()" style="background:#7950f2"><i class="fas fa-check"></i> Áp dụng</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(host);
  }
  function _setAllocTT(t){ _allocModal.tieuThuc=t; _calcAllocRows(); _renderAllocModal(); }
  function _setAllocRow(i, v){ if(!_allocModal.rows[i])return; _allocModal.rows[i].trongSo=parseN(v)||0; _calcAllocRows(); _renderAllocModal(); }
  function _setAllocTongPB(v){ _allocModal.soTienPB=parseN(v)||0; _calcAllocRows(); _renderAllocModal(); }
  function _closeAlloc(){
    var h=document.getElementById('alloc-modal-host'); if(h)h.remove(); _allocModal=null;
  }
  function _applyAlloc(){
    if (!_allocModal||!_eNK) return;
    // Dùng r.idx (origIdx trong hangHoa) — không dùng i vì đã filter bỏ CPMH
    _allocModal.rows.forEach(function(r){
      if (_eNK.hangHoa[r.idx] !== undefined) _eNK.hangHoa[r.idx].cpPhanBo = r.cpPhanBo;
    });
    _closeAlloc();
    document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
    rcNK();
    showToast('Đã phân bổ chi phí mua hàng', 'success');
  }

  // ============================================================
  // PART 7 — PICKER ĐA DỤNG (MISA-style popup)
  // ============================================================
  var _pickerCfg = {
    ncc: {
      title: 'Chọn nhà cung cấp',
      cols: ['Mã NCC','Tên NCC','MST','Điện thoại','Địa chỉ'],
      data: function(){ return (AppData.partners||[]).filter(function(p){return p.role==='supplier'||p.role==='both'||p.isSupplier;}); },
      filter: function(p,q){ q=q.toLowerCase(); return !q||(p.code+' '+p.name+' '+(p.taxCode||'')).toLowerCase().indexOf(q)>=0; },
      cells: function(p){ return [p.code, p.name, p.taxCode||'', p.phone||'', p.address||'']; },
      onPick: function(p){
        if (_picker.target==='_eDMH') {
          _eDMH.ncc = p.code; _eDMH.tenNcc = p.name; _eDMH.maSoThue = p.taxCode||''; _eDMH.diaChi = p.address||'';
          document.getElementById('pur-content').innerHTML = formDMH();
          rcDMH();
        } else if (_picker.target==='_eNK' || _picker.target==='nk-header'){
          _eNK.ncc = p.code; _eNK.tenNcc = p.name; _eNK.maSoThue = p.taxCode||''; _eNK.diaChi = p.address||'';
          document.getElementById('pur-content').innerHTML = formNK();
          rcNK();
        } else if (_picker.target==='nk-cp'){
          _eNK.chiPhiMuaHang[_picker.idx].ncc = p.code;
          _eNK.chiPhiMuaHang[_picker.idx].tenNcc = p.name;
          document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
        }
      }
    },
    nv: {
      title: 'Chọn nhân viên',
      cols: ['Mã NV','Tên NV','Chức vụ','Phòng ban'],
      data: function(){ return AppData.nhanVien||[]; },
      filter: function(p,q){ q=q.toLowerCase(); return !q||(p.ma+' '+p.ten).toLowerCase().indexOf(q)>=0; },
      cells: function(p){ return [p.ma, p.ten, p.chucVu||'', p.phongBan||'']; },
      onPick: function(p){
        if (_picker.target==='_eDMH') { _eDMH.nvMuaHang = p.ma; _eDMH.tenNvMuaHang = p.ten; document.getElementById('pur-content').innerHTML = formDMH(); rcDMH(); }
        else if (_picker.target==='_eNK' || _picker.target==='nk-header') { _eNK.nvMuaHang = p.ma; _eNK.tenNvMuaHang = p.ten; document.getElementById('pur-content').innerHTML = formNK(); rcNK(); }
      }
    },
    vatTu: {
      title: 'Chọn vật tư hàng hóa',
      cols: ['Mã hàng','Tên hàng','ĐVT','TK Kho','Giá mua gần nhất'],
      data: function(){ return AppData.vatTu||[]; },
      filter: function(p,q){ q=q.toLowerCase(); return !q||(p.ma+' '+p.ten).toLowerCase().indexOf(q)>=0; },
      cells: function(p){ return [p.ma, p.ten, p.dvt, p.tkKho||'', fmt(p.giaMuaGanNhat||0)]; },
      onPick: function(p){
        var i = _picker.idx;
        if (_picker.target==='dmh') {
          var r = _eDMH.hangHoa[i];
          if (!r) return;
          r.ma=p.ma; r.ten=p.ten; r.dvt=p.dvt; r.donGia=p.giaMuaGanNhat||0; r.thueSuat=p.thueSuat||0;
          calcDMH(i); document.getElementById('pur-content').innerHTML = formDMH(); rcDMH();
        } else if (_picker.target==='nk') {
          var rr = _eNK.hangHoa[i];
          rr.ma=p.ma; rr.ten=p.ten; rr.dvt=p.dvt; rr.donGia=p.giaMuaGanNhat||0; rr.thueSuat=p.thueSuat||0;
          if (_eNK.loai==='nhap-kho'||_eNK.loai==='nhap-khau-kho') rr.tkKho = p.tkKho||rr.tkKho;
          if (_eNK.loai==='khong-qua-kho') rr.tkChiPhi = p.tkGiaVon||rr.tkChiPhi;
          document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
          rcNK();
        }
      }
    },
    kho: {
      title: 'Chọn kho',
      cols: ['Mã kho','Tên kho','TK Kho','Địa chỉ'],
      data: function(){ return AppData.khoVatTu||[]; },
      filter: function(p,q){ q=q.toLowerCase(); return !q||(p.ma+' '+p.ten).toLowerCase().indexOf(q)>=0; },
      cells: function(p){ return [p.ma, p.ten, p.tkKho, p.diaChi||'']; },
      onPick: function(p){
        var i = _picker.idx;
        if (_picker.target==='nk') {
          _eNK.hangHoa[i].kho = p.ma;
          _eNK.hangHoa[i].tkKho = p.tkKho;
          document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
          rcNK();
        }
      }
    },
    congTrinh: {
      title: 'Chọn công trình',
      cols: ['Mã CT','Tên công trình','Chủ đầu tư','Tình trạng'],
      data: function(){ return AppData.congTrinh||[]; },
      filter: function(p,q){ q=q.toLowerCase(); return !q||(p.ma+' '+p.ten).toLowerCase().indexOf(q)>=0; },
      cells: function(p){ return [p.ma, p.ten, p.chuDauTu||'', p.tinhTrang||'']; },
      onPick: function(p){
        var i = _picker.idx, f = _picker.field;
        if (_picker.target==='dmh') { _eDMH.hangHoa[i][f]=p.ma; document.getElementById('pur-content').innerHTML = formDMH(); rcDMH();; }
        else if (_picker.target==='nk') {
          _eNK.hangHoa[i][f]=p.ma; document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
        }
      }
    },
    donDatHang: {
      title: 'Chọn đơn đặt hàng',
      cols: ['Số PO','NCC','Ngày','Tổng tiền'],
      data: function(){
        var list = [];
        (AppData.purchases||[]).forEach(function(d){
          if (d.poRef) list.push({ma:d.poRef, ten:d.supplierName||d.nccName||'', ngay:d.date||d.ngay||'', tong:d.total||d.totalAmount||d.tongTien||0});
        });
        return list;
      },
      filter: function(p,q){ q=q.toLowerCase(); return !q||(p.ma+' '+p.ten).toLowerCase().indexOf(q)>=0; },
      cells: function(p){ return [p.ma, p.ten, p.ngay, fmt(p.tong)]; },
      onPick: function(p){
        var i=_picker.idx, f=_picker.field;
        if (_picker.target==='dmh') { _eDMH.hangHoa[i][f]=p.ma; document.getElementById('pur-content').innerHTML = formDMH(); rcDMH();; }
        else if (_picker.target==='nk') {
          _eNK.hangHoa[i][f]=p.ma; document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
        }
      }
    },
    khoanMucCP: {
      title: 'Chọn khoản mục chi phí',
      cols: ['Mã','Tên khoản mục','Loại','TK mặc định'],
      data: function(){ return AppData.khoanMucCP||[]; },
      filter: function(p,q){ q=q.toLowerCase(); return !q||(p.ma+' '+p.ten).toLowerCase().indexOf(q)>=0; },
      cells: function(p){ return [p.ma, p.ten, p.loai||'', p.tkMacDinh||'']; },
      onPick: function(p){
        var i=_picker.idx, f=_picker.field;
        if (_picker.target==='dmh') { _eDMH.hangHoa[i][f]=p.ma; document.getElementById('pur-content').innerHTML = formDMH(); rcDMH();; }
        else if (_picker.target==='nk') {
          if (_picker.subTarget==='cp') {
            _eNK.chiPhiMuaHang[i].khoanMucCP = p.ma;
            document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
          } else {
            _eNK.hangHoa[i][f]=p.ma; document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
          }
        }
      }
    },
    doiTuong: {
      title: 'Chọn đối tượng (KH/NCC)',
      cols: ['Mã','Tên đối tượng','MST','Vai trò'],
      data: function(){ return AppData.partners||[]; },
      filter: function(p,q){ q=q.toLowerCase(); return !q||(p.code+' '+p.name).toLowerCase().indexOf(q)>=0; },
      cells: function(p){ return [p.code, p.name, p.taxCode||'', p.role==='customer'?'KH':(p.role==='supplier'?'NCC':'KH+NCC')]; },
      onPick: function(p){
        var i=_picker.idx;
        if (_picker.target==='nk' && _eNK.loai==='dich-vu') {
          _eNK.hangHoa[i].doiTuong=p.code; _eNK.hangHoa[i].tenDoiTuong=p.name;
          document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
        }
      }
    }
  };

  function _renderPicker(){
    var c = _pickerCfg[_picker.type]; if (!c) return;
    var existing = document.getElementById('purch-picker-host');
    if (existing) existing.remove();
    var host = document.createElement('div');
    host.id = 'purch-picker-host';
    host.className = 'misa-picker-overlay';
    // Nút "Thêm mới" chỉ hiện với vatTu
    var canAdd = (_picker.type === 'vatTu');
    host.innerHTML =
      '<div class="misa-picker-modal" style="width:960px;max-width:96vw">' +
        '<div class="misa-picker-header"><i class="fas fa-search"></i> '+c.title+
          (canAdd
            ? ' <button class="misa-btn-add-inline" onclick="PurchaseModule._toggleAddVatTu()" title="Thêm vật tư mới vào danh mục" style="margin-left:10px;background:#27ae60;color:#fff;border:none;border-radius:5px;padding:4px 12px;cursor:pointer;font-size:12px;font-weight:600"><i class="fas fa-plus"></i> Thêm mới</button>'
            : '') +
          '<button class="misa-picker-close" onclick="PurchaseModule._closePicker()">×</button></div>' +
        // Form thêm nhanh vật tư (ẩn mặc định)
        '<div id="quick-add-vt" style="display:none;padding:14px 18px;background:#f0fff4;border-bottom:2px solid #27ae60">' +
          '<div style="font-weight:700;color:#27ae60;margin-bottom:10px"><i class="fas fa-plus-circle"></i> Thêm vật tư mới vào danh mục</div>' +
          '<div style="display:grid;grid-template-columns:1fr 2fr 1fr 1fr 1fr 1fr;gap:8px;align-items:end">' +
            '<div><label style="font-size:11px;color:#555;display:block;margin-bottom:3px">Mã hàng <span style="color:red">*</span></label>' +
              '<input id="qvt-ma" class="misa-input" placeholder="VD: VT001" style="width:100%"/></div>' +
            '<div><label style="font-size:11px;color:#555;display:block;margin-bottom:3px">Tên hàng <span style="color:red">*</span></label>' +
              '<input id="qvt-ten" class="misa-input" placeholder="Tên vật tư..." style="width:100%"/></div>' +
            '<div><label style="font-size:11px;color:#555;display:block;margin-bottom:3px">ĐVT</label>' +
              '<input id="qvt-dvt" class="misa-input" placeholder="m2, cái..." style="width:100%"/></div>' +
            '<div><label style="font-size:11px;color:#555;display:block;margin-bottom:3px">TK Kho</label>' +
              '<input id="qvt-tk" class="misa-input" placeholder="1561" value="1561" style="width:100%"/></div>' +
            '<div><label style="font-size:11px;color:#555;display:block;margin-bottom:3px">Giá mua</label>' +
              '<input id="qvt-gia" class="misa-input" type="number" placeholder="0" style="width:100%"/></div>' +
            '<div><label style="font-size:11px;color:#555;display:block;margin-bottom:3px">Thuế %</label>' +
              '<select id="qvt-thue" class="misa-input" style="width:100%">' +
                '<option value="0">0%</option><option value="5">5%</option>' +
                '<option value="8">8%</option><option value="10" selected>10%</option>' +
              '</select></div>' +
          '</div>' +
          '<div style="margin-top:10px;display:flex;gap:8px;justify-content:flex-end">' +
            '<button onclick="PurchaseModule._toggleAddVatTu()" style="padding:6px 14px;border:1px solid #ccc;border-radius:5px;background:#fff;cursor:pointer">Hủy</button>' +
            '<button onclick="PurchaseModule._saveQuickVatTu()" style="padding:6px 14px;background:#27ae60;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:600"><i class="fas fa-save"></i> Lưu & chọn</button>' +
          '</div>' +
        '</div>' +
        '<div class="misa-picker-search">' +
          '<input type="text" placeholder="Nhập mã hoặc tên để tìm..." id="purch-pick-q" autofocus oninput="PurchaseModule._filterPicker(this.value)"></div>' +
        '<div class="misa-picker-body">' +
          '<table class="misa-pick-table"><thead><tr>' +
            c.cols.map(function(col){return '<th>'+col+'</th>';}).join('') +
            (canAdd ? '<th style="width:60px;text-align:center">Sửa</th>' : '') +
          '</tr></thead><tbody id="purch-pick-tbody">'+_pickerRows('')+'</tbody></table>' +
        '</div>' +
        (canAdd ? '<div style="padding:8px 16px;background:#f8f9fa;border-top:1px solid #e3e9ef;font-size:12px;color:#6c757d">' +
          '<i class="fas fa-lightbulb" style="color:#f59e0b"></i> Chọn dòng để dùng ngay. Bấm <b>Thêm mới</b> để tạo vật tư và lưu vào danh mục.' +
        '</div>' : '') +
      '</div>';
    document.body.appendChild(host);
  }

  function _toggleAddVatTu(){
    var frm = document.getElementById('quick-add-vt');
    if (!frm) return;
    var show = frm.style.display === 'none';
    frm.style.display = show ? 'block' : 'none';
    if (show) { var el = document.getElementById('qvt-ma'); if(el) el.focus(); }
  }

  function _saveQuickVatTu(){
    var ma  = (document.getElementById('qvt-ma') ||{}).value || '';
    var ten = (document.getElementById('qvt-ten')||{}).value || '';
    if (!ma.trim()) { alert('Vui lòng nhập mã hàng'); return; }
    if (!ten.trim()){ alert('Vui lòng nhập tên hàng'); return; }
    ma = ma.trim().toUpperCase();
    // Kiểm tra trùng mã
    if ((AppData.vatTu||[]).find(function(v){ return v.ma === ma; })){
      alert('Mã hàng "'+ma+'" đã tồn tại trong danh mục!'); return;
    }
    var dvt   = (document.getElementById('qvt-dvt') ||{}).value || '';
    var tk    = (document.getElementById('qvt-tk')  ||{}).value || '1561';
    var gia   = parseFloat((document.getElementById('qvt-gia') ||{}).value) || 0;
    var thue  = parseFloat((document.getElementById('qvt-thue')||{}).value) || 0;

    var newVt = {
      ma: ma, ten: ten.trim(), dvt: dvt.trim(),
      tkKho: tk.trim(), tkGiaVon: '632', tkDoanhThu: '5111',
      giaMuaGanNhat: gia, thueSuat: thue,
      slToiThieu: 0, slTonHienTai: 0,
      nhomHH: '', maQRBarcode: ''
    };
    // Lưu vào AppData.vatTu (danh mục)
    AppData.vatTu = AppData.vatTu || [];
    AppData.vatTu.push(newVt);

    // Tự động chọn vật tư vừa tạo vào dòng hiện tại
    var i = _picker.idx;
    if (_picker.target === 'nk' && _eNK && _eNK.hangHoa[i]) {
      var rr = _eNK.hangHoa[i];
      rr.ma = newVt.ma; rr.ten = newVt.ten; rr.dvt = newVt.dvt;
      rr.donGia = newVt.giaMuaGanNhat; rr.thueSuat = newVt.thueSuat;
      if (_eNK.loai==='nhap-kho'||_eNK.loai==='nhap-khau-kho') rr.tkKho = newVt.tkKho;
      if (_eNK.loai==='khong-qua-kho') rr.tkChiPhi = newVt.tkGiaVon;
      _syncCPMHRows();
      document.getElementById('nk-inner-content').innerHTML = renderInnerTab();
      rcNK();
    } else if (_picker.target === 'dmh' && _eDMH && _eDMH.hangHoa[i]) {
      var rd = _eDMH.hangHoa[i];
      rd.ma = newVt.ma; rd.ten = newVt.ten; rd.dvt = newVt.dvt;
      rd.donGia = newVt.giaMuaGanNhat; rd.thueSuat = newVt.thueSuat;
      calcDMH(i); document.getElementById('pur-content').innerHTML = formDMH(); rcDMH();
    }
    _closePicker();
    showToast('Đã thêm "'+newVt.ten+'" vào danh mục vật tư!', 'success');
  }

  function _pickerRows(q){
    var c = _pickerCfg[_picker.type];
    var canAdd = (_picker.type === 'vatTu');
    var data = c.data().filter(function(d){return c.filter(d,q);});
    var colSpan = c.cols.length + (canAdd ? 1 : 0);
    if (!data.length) return '<tr><td colspan="'+colSpan+'" style="text-align:center;padding:30px;color:#94a3b8">' +
      (q ? 'Không tìm thấy &ldquo;'+escAttr(q)+'&rdquo;' : 'Chưa có dữ liệu') +
      (canAdd ? '<br><small style="color:#27ae60;cursor:pointer" onclick="PurchaseModule._toggleAddVatTu()"><i class=\"fas fa-plus\"></i> Thêm mới vật tư này</small>' : '') +
      '</td></tr>';
    return data.map(function(d){
      var key = d.code||d.ma;
      var cells = c.cells(d).map(function(x){return '<td>'+(x==null?'':x)+'</td>';}).join('');
      var editBtn = canAdd ? '<td style="text-align:center;width:40px"><button onclick="event.stopPropagation();PurchaseModule._quickEditVatTu(\''+escAttr(key)+'\')" style="background:none;border:none;color:#4a89dc;cursor:pointer" title="Sửa"><i class="fas fa-edit"></i></button></td>' : '';
      return '<tr class="misa-pick-row" onclick="PurchaseModule._pickRow(\''+escAttr(key)+'\')">'+cells+editBtn+'</tr>';
    }).join('');
  }
  function _filterPicker(q){
    var tb = document.getElementById('purch-pick-tbody');
    if (tb) tb.innerHTML = _pickerRows(q||'');
  }
  function _pickRow(key){
    var c = _pickerCfg[_picker.type];
    var d = c.data().find(function(x){return (x.code||x.ma)===key;});
    if (d) c.onPick(d);
    _closePicker();
  }
  function _quickEditVatTu(ma){
    // Điền thông tin vật tư hiện có vào form để sửa
    var vt = (AppData.vatTu||[]).find(function(v){return v.ma===ma;});
    if (!vt) return;
    var frm = document.getElementById('quick-add-vt');
    if (!frm) return;
    frm.style.display = 'block';
    frm.querySelector('.misa-picker-modal div[style*="font-weight:700"]') && 
      (frm.querySelector('div[style*="font-weight:700"]').innerHTML = '<i class="fas fa-edit"></i> Sửa vật tư: '+escAttr(vt.ten));
    var set = function(id, v){ var el=document.getElementById(id); if(el) el.value=v||''; };
    set('qvt-ma', vt.ma); set('qvt-ten', vt.ten); set('qvt-dvt', vt.dvt||'');
    set('qvt-tk', vt.tkKho||'1561'); set('qvt-gia', vt.giaMuaGanNhat||0);
    var thueEl = document.getElementById('qvt-thue');
    if (thueEl) thueEl.value = String(vt.thueSuat||0);
    // Đánh dấu đang sửa
    frm._editMa = vt.ma;
    var maEl = document.getElementById('qvt-ma');
    if (maEl) maEl.readOnly = true; // không cho đổi mã khi sửa
  }

  function _closePicker(){
    var h=document.getElementById('purch-picker-host'); if(h)h.remove(); _picker=null;
  }

  // entry points cho các nút lookup
  function openPickerNCC(target){
    _picker = { type:'ncc', target:target||'nk-header' };
    _renderPicker();
  }
  function openPickerNV(target){
    _picker = { type:'nv', target:target||'nk-header' };
    _renderPicker();
  }
  function pickVatTu(idx, target){
    _picker = { type:'vatTu', target: target||'nk', idx: idx };
    _renderPicker();
  }
  function pickKho(idx){
    _picker = { type:'kho', target:'nk', idx: idx };
    _renderPicker();
  }
  function pickRowVal(target, idx, type){
    // For DMH/NK rows: target='_eDMH' or 'nk'; type=congTrinh|donDatHang|khoanMucCP
    var t = target==='_eDMH' ? 'dmh' : 'nk';
    _picker = { type: type, target: t, idx: idx, field: type };
    _renderPicker();
  }
  function pickRowValNK(idx, field, type){
    _picker = { type: type, target:'nk', idx: idx, field: field };
    _renderPicker();
  }
  function pickDoiTuongNK(idx){
    _picker = { type:'doiTuong', target:'nk', idx:idx };
    _renderPicker();
  }
  function pickCPNCC(idx){
    _picker = { type:'ncc', target:'nk-cp', idx:idx };
    _renderPicker();
  }
  function pickCPKMCP(idx){
    _picker = { type:'khoanMucCP', target:'nk', subTarget:'cp', idx:idx };
    _renderPicker();
  }

  // ============================================================
  // PART 8 — SAVE / DELETE NK
  // ============================================================
  // Ghi sổ / Bỏ ghi từ danh sách (không cần mở form)
  function toggleGhiSo(id, val){
    var ct = (AppData.purchaseVouchers||[]).find(function(v){return v.id===id;});
    if (!ct) return;
    if (val && ct.thanhToan === 'Chưa thanh toán') {
      if (!confirm('Chứng từ chưa thanh toán. Vẫn ghi sổ?')) return;
    }
    ct.daGhiSo = val;
    showToast(val ? 'Đã ghi sổ '+id : 'Đã bỏ ghi sổ '+id, val ? 'success' : 'info');
    reList();
  }

  // Ghi sổ / Bỏ ghi từ bên trong form (cập nhật _eNK rồi re-render)
  function ghiSoNK(val){
    if (!_eNK) return;
    if (val && _eNK.thanhToan === 'Chưa thanh toán') {
      if (!confirm('Chứng từ chưa thanh toán. Vẫn ghi sổ?')) return;
    }
    _eNK.daGhiSo = val;
    // Lưu vào AppData ngay
    var idx = (AppData.purchaseVouchers||[]).findIndex(function(v){return v.id===_eNK.id;});
    if (idx>=0) AppData.purchaseVouchers[idx].daGhiSo = val;
    // Re-render form để cập nhật badge + nút
    document.getElementById('pur-content').innerHTML = formNK();
    rcNK();
    showToast(val ? 'Đã ghi sổ '+_eNK.id : 'Đã bỏ ghi sổ '+_eNK.id, val ? 'success' : 'info');
  }

  function saveNK(close){
    if (!_eNK) return;
    if (!_eNK.ncc){ showToast('Vui lòng chọn nhà cung cấp', 'warning'); return; }
    if (!_eNK.hangHoa || _eNK.hangHoa.length===0) { showToast('Phiếu chưa có dòng hàng', 'warning'); return; }

    // Đảm bảo tính toán đầy đủ trước khi lưu
    rcNK();

    // Đồng bộ thêm các tổng phụ (đã được rcNK set, nhưng để chắc chắn)
    _eNK.tongCPMH = (_eNK.chiPhiMuaHang||[]).reduce(function(s,c){return s+(parseN(c.soTien)||0);},0);
    _eNK.tongGiaTriNhapKho = _eNK.hangHoa.reduce(function(s,r){return s+(parseN(r.giaTriNhapKho)||0);},0);

    // lưu/cập nhật
    AppData.purchaseVouchers = AppData.purchaseVouchers || [];
    var idx = AppData.purchaseVouchers.findIndex(function(v){return v.id===_eNK.id;});
    if (idx>=0) AppData.purchaseVouchers[idx] = _eNK;
    else AppData.purchaseVouchers.unshift(_eNK);

    // Nếu là dịch vụ + "Là chi phí mua hàng": lưu vào danh sách CP có thể phân bổ
    if (_eNK.loai==='dich-vu' && _eNK.laChiPhiMuaHang) {
      AppData.serviceCosts = AppData.serviceCosts || [];
      var sc = AppData.serviceCosts.findIndex(function(s){return s.voucherId===_eNK.id;});
      var entry = {
        voucherId: _eNK.id,
        ngay: _eNK.ngayCT,
        ncc: _eNK.ncc,
        tenNcc: _eNK.tenNcc,
        soTien: _eNK.tongTT,
        dienGiai: _eNK.dienGiai,
        daPhanBo: false  // sau này khi NK khác kéo CP này thì set true
      };
      if (sc>=0) AppData.serviceCosts[sc]=entry; else AppData.serviceCosts.unshift(entry);
    }

    // Cập nhật công nợ phải trả NCC nếu chưa thanh toán
    if (_eNK.thanhToan==='Chưa thanh toán' && _eNK.ncc) {
      var p = (AppData.partners||[]).find(function(x){return x.code===_eNK.ncc;});
      if (p) p.payable = (p.payable||0) + (_eNK.tongTT||0);
    }

    _commitPaymentDoc(); // lưu phiếu chi / UNC vào AppData
    var savedId = _eNK.id;
    var savedLoai = _eNK.loai;
    // Tự động tạo phiếu nhập kho trong module Kho
    if ((savedLoai==='nhap-kho'||savedLoai==='nhap-khau-kho') && typeof WarehouseModule !== 'undefined') {
      var savedVoucher = (AppData.purchaseVouchers||[]).find(function(v){return v.id===savedId;});
      if (savedVoucher) WarehouseModule.nhapTuMuaHang(savedVoucher);
    }
    showToast('Đã lưu '+savedId, 'success');
    _eNK = null;
    _tab = 'nk';
    if (typeof renderPurchase==='function') renderPurchase();
    else { var pc=document.getElementById('pageContent'); if(pc) pc.innerHTML=render(); }
  }

  function delNK(id){
    if (!confirm('Xóa chứng từ '+id+'?')) return;
    AppData.purchaseVouchers = (AppData.purchaseVouchers||[]).filter(function(v){return v.id!==id;});
    AppData.serviceCosts = (AppData.serviceCosts||[]).filter(function(s){return s.voucherId!==id;});
    showToast('Đã xóa '+id, 'success');
    if (typeof renderPurchase==='function') renderPurchase();
    else { var pc=document.getElementById('pageContent'); if(pc) pc.innerHTML=render(); }
  }

  function searchNK(q){
    _searchNK = q||'';
    var listHost = document.getElementById('pur-content');
    if (listHost) listHost.innerHTML = listNK();
  }

  function searchDMH(q){
    _searchDMH = q||'';
    var listHost = document.getElementById('pur-content');
    if (listHost) listHost.innerHTML = listDMH();
  }

  // ============================================================
  // RETURN — public API
  // ============================================================
  return {
    render: render,
    switchTab: switchTab,
    reList: reList,
    // DMH
    openDMH: openDMH,
    addRowDMH: addRowDMH,
    delRowDMH: delRowDMH,
    clearRowsDMH: clearRowsDMH,
    calcDMH: calcDMH,
    rcDMH: rcDMH,
    onChangeRowDMH: onChangeRowDMH,
    saveDMH: saveDMH,
    delDMH: delDMH,
    dmhToNK: dmhToNK,
    dmhToCT: dmhToCT,
    searchDMH: searchDMH,
    // NK
    openNK: openNK,
    addRowNK: addRowNK,
    delRowNK: delRowNK,
    clearRowsNK: clearRowsNK,
    calcNK: calcNK,
    rcNK: rcNK,
    onChangeRowNK: onChangeRowNK,
    saveNK: saveNK,
    setThanhToan: setThanhToan,
    setPhuongThuc: setPhuongThuc,
    _setPayDoc: _setPayDoc,
    toggleGhiSo: toggleGhiSo,
    ghiSoNK: ghiSoNK,
    delNK: delNK,
    changeLoai: changeLoai,
    switchInnerTab: switchInnerTab,
    addCP: addCP,
    delCP: delCP,
    onChangeCP: onChangeCP,
    addCPType: addCPType,
    addThue: addThue,
    delThue: delThue,
    onChangeThue: onChangeThue,
    recalcThue: recalcThue,
    searchNK: searchNK,
    // Allocation
    openAllocModal: openAllocModal,
    _setAllocTT: _setAllocTT,
    _setAllocRow: _setAllocRow,
    _setAllocTongPB: _setAllocTongPB,
    _closeAlloc: _closeAlloc,
    _applyAlloc: _applyAlloc,
    // Pickers
    openPickerNCC: openPickerNCC,
    openPickerNV: openPickerNV,
    pickVatTu: pickVatTu,
    pickKho: pickKho,
    pickRowVal: pickRowVal,
    pickRowValNK: pickRowValNK,
    pickDoiTuongNK: pickDoiTuongNK,
    pickCPNCC: pickCPNCC,
    pickCPKMCP: pickCPKMCP,
    openPickerCTCP: openPickerCTCP,
    _filterCTCP: _filterCTCP,
    _filterCTCPLoai: _filterCTCPLoai,
    _toggleAddVatTu: _toggleAddVatTu,
    _saveQuickVatTu: _saveQuickVatTu,
    _quickEditVatTu: _quickEditVatTu,
    _toggleCTCP: _toggleCTCP,
    _selectAllCTCP: _selectAllCTCP,
    _applyPickerCTCP: _applyPickerCTCP,
    _closePickerCTCP: _closePickerCTCP,
    _filterPicker: _filterPicker,
    _pickRow: _pickRow,
    _closePicker: _closePicker,
    toggleAddMenu: toggleAddMenu,
    _parseN: parseN
  };
})();

// outer entry: app.js gọi renderPurchase()
function renderPurchase(){
  document.getElementById('pageContent').innerHTML = PurchaseModule.render();
}
