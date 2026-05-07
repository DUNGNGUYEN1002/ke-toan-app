// ===== MODULE: IMPORT EXCEL (v6 - clean rewrite) =====

// Pre-load SheetJS ngay khi script load
(function () {
  if (!window.XLSX) {
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    document.head.appendChild(s);
  }
})();

// =========================================================
// STATE TOÀN CỤC — dùng object để tránh hoisting/scope bugs
// =========================================================
var ImpState = {
  selectedType : null,
  parsedRows   : [],
  errorRows    : [],
  showErrOnly  : false,
  lastKey      : null,
};

// =========================================================
// DANH SÁCH LOẠI IMPORT
// =========================================================
var ImpTypes = [
  { group:'Số dư ban đầu', key:'ob-so-du-tai-khoan',    label:'Số dư tài khoản',            icon:'fas fa-list-ol',             color:'green',
    targetKey:'so-du-tai-khoan',
    headers:['Mã TK','Tên tài khoản','Loại TK','Số dư Nợ','Số dư Có','Ghi chú'],
    fields: ['maTK','tenTK','loaiTK','soDuNo','soDuCo','ghiChu'],
    nums:   ['soDuNo','soDuCo'], req:['maTK','tenTK'],
    sample:[['111','Tiền mặt','Tài sản','150000000','0',''],['331','Phải trả người bán','Nợ phải trả','0','210000000','']],
  },
  { group:'Số dư ban đầu', key:'ob-so-du-tk-ngan-hang', label:'Số dư TK ngân hàng',          icon:'fas fa-university',          color:'green',
    targetKey:'so-du-tk-ngan-hang',
    headers:['Số tài khoản','Ngân hàng','Chi nhánh','Loại tiền','Tỷ giá','Số dư','Ghi chú'],
    fields: ['soTK','nganHang','chiNhanh','loaiTien','tyGia','soDu','ghiChu'],
    nums:   ['tyGia','soDu'], req:['soTK','soDu'],
    sample:[['0123456789012','Vietcombank','Hà Nội','VND','1','650000000','TK chính']],
  },
  { group:'Số dư ban đầu', key:'ob-cong-no-khach-hang', label:'Công nợ khách hàng',          icon:'fas fa-users',               color:'green',
    targetKey:'cong-no-khach-hang',
    headers:['Số TK công nợ (*)','Mã khách hàng (*)','Loại tiền','Dư Nợ','Dư Nợ quy đổi','Dư Có','Dư Có quy đổi'],
    fields: ['tkCongNo','maKH','loaiTien','duNoNT','duNoQD','duCoNT','duCoQD'],
    nums:   ['duNoNT','duNoQD','duCoNT','duCoQD'], req:['tkCongNo','maKH'],
    sample:[
      ['131','VANLONG','VND','15000000','15000000','0','0'],
      ['131','THANHTHAI','USD','0','0','1500','34020000'],
    ],
  },
  { group:'Số dư ban đầu', key:'ob-cong-no-ncc',        label:'Công nợ nhà cung cấp',        icon:'fas fa-truck',               color:'green',
    targetKey:'cong-no-nha-cung-cap',
    headers:['Số TK công nợ (*)','Mã nhà cung cấp (*)','Loại tiền','Dư Nợ','Dư Nợ quy đổi','Dư Có','Dư Có quy đổi'],
    fields: ['tkCongNo','maNCC','loaiTien','duNoNT','duNoQD','duCoNT','duCoQD'],
    nums:   ['duNoNT','duNoQD','duCoNT','duCoQD'], req:['tkCongNo','maNCC'],
    sample:[
      ['331','LAN_TAN','VND','0','0','5000000','5000000'],
      ['331','HA_LIEN','USD','1500','33000000','0','0'],
    ],
  },
  { group:'Số dư ban đầu', key:'ob-cong-no-nhan-vien',  label:'Công nợ nhân viên',           icon:'fas fa-id-badge',            color:'green',
    targetKey:'cong-no-nhan-vien',
    headers:['Mã NV','Họ tên','Bộ phận','Loại công nợ','Số tiền','Ngày PS','Ghi chú'],
    fields: ['maNV','tenNV','boPhan','loaICN','soTien','ngayPS','ghiChu'],
    nums:   ['soTien'], req:['maNV','tenNV','soTien'],
    sample:[['NV001','Nguyễn Văn Admin','Quản lý','Tạm ứng chưa thanh toán','15000000','2025-12-01','']],
  },
  { group:'Số dư ban đầu', key:'ob-ton-kho',            label:'Tồn kho VT/HH/CCDC',         icon:'fas fa-boxes',               color:'green',
    targetKey:'ton-kho',
    headers:['Mã hàng','Tên hàng','Kho','ĐVT','Số lượng','Đơn giá','Thành tiền','Số lô','HSD','Ghi chú'],
    fields: ['maHH','tenHH','kho','dvt','soLuong','donGia','thanhTien','soLo','hsd','ghiChu'],
    nums:   ['soLuong','donGia','thanhTien'], req:['maHH','tenHH','soLuong','donGia'],
    sample:[['VAI001','Vải polyester 300D','Kho nguyên liệu','m2','500','150000','75000000','L001','','']],
  },
  { group:'Số dư ban đầu', key:'ob-ccdc',               label:'CCDC đang sử dụng đầu kỳ',   icon:'fas fa-tools',               color:'green',
    targetKey:'ccdc-dang-su-dung',
    headers:['Mã CCDC','Tên CCDC','Bộ phận SD','Nguyên giá','Tổng kỳ PB','Đã PB','Còn lại','Ngày SD','Ghi chú'],
    fields: ['maCCDC','tenCCDC','boPhan','nguyenGia','tongSoKy','daPhB','conLai','ngaySD','ghiChu'],
    nums:   ['nguyenGia','tongSoKy','daPhB','conLai'], req:['maCCDC','tenCCDC','nguyenGia'],
    sample:[['CC001','Máy tính HP','Quản lý','18000000','36','12','12000000','2024-01-01','']],
  },
  { group:'Số dư ban đầu', key:'ob-tscd',               label:'Tài sản cố định đầu kỳ',     icon:'fas fa-building',            color:'green',
    targetKey:'tai-san-co-dinh',
    headers:['Mã TSCĐ','Tên tài sản','Loại','Nguyên giá','Hao mòn','Còn lại','Ngày mua','Ngày KH','TG KH','PP KH','Bộ phận','Ghi chú'],
    fields: ['maTSCD','tenTS','loaiTS','nguyenGia','giaTriHM','conLai','ngayMua','ngayBDKH','tgKH','ppKH','boPhan','ghiChu'],
    nums:   ['nguyenGia','giaTriHM','conLai','tgKH'], req:['maTSCD','tenTS','nguyenGia'],
    sample:[['TS001','Nhà xưởng','Nhà xưởng','800000000','160000000','640000000','2021-01-01','2021-01-01','240','Đường thẳng','Sản xuất','']],
  },
  { group:'Số dư ban đầu', key:'ob-cptt',               label:'Chi phí trả trước đầu kỳ',   icon:'fas fa-file-invoice-dollar', color:'green',
    targetKey:'chi-phi-tra-truoc',
    headers:['Mã CT','Nội dung','Bộ phận','TK CP','Tổng GT','Đã PB','Còn lại','Tổng kỳ','Kỳ còn lại','Ngày BĐ','Ghi chú'],
    fields: ['maCT','noiDung','boPhan','tkCP','tongGT','daPhanBo','conLai','tongSoKy','soKyConLai','ngayBD','ghiChu'],
    nums:   ['tongGT','daPhanBo','conLai','tongSoKy','soKyConLai'], req:['maCT','noiDung','tongGT'],
    sample:[['CPTT001','Bảo hiểm xe tải 2024-2025','Bán hàng','641','18000000','9000000','9000000','12','6','2025-01-01','']],
  },
  { group:'Số dư ban đầu', key:'ob-cpdd',               label:'Chi phí dở dang',            icon:'fas fa-spinner',             color:'green',
    targetKey:'chi-phi-do-dang',
    headers:['Mã SP/CT','Tên SP/CT','Kho/BP','CP NVL','CP NC','CP SXC','Tổng CP','Mức HT','Ghi chú'],
    fields: ['maSP','tenSP','kho','cpNVL','cpNC','cpSXC','tongCP','mucDo','ghiChu'],
    nums:   ['cpNVL','cpNC','cpSXC','tongCP'], req:['maSP','tenSP','tongCP'],
    sample:[['SP001-DD','Thảm nylon 5mm','Phân xưởng 1','85000000','22000000','18000000','125000000','70%','']],
  },
  { group:'Nghiệp vụ phát sinh', key:'ps-phieu-thu-chi',    label:'Phiếu thu / Chi',           icon:'fas fa-exchange-alt',  color:'blue', targetKey:null,
    headers:['Loại phiếu','Số phiếu','Ngày','Đối tượng','Diễn giải','TK Nợ','TK Có','Số tiền','Ghi chú'],
    fields: ['loaiPhieu','soPhieu','ngay','doiTuong','dienGiai','tkNo','tkCo','soTien','ghiChu'],
    nums:['soTien'], req:['loaiPhieu','ngay','soTien'],
    sample:[['Thu','PT001','2026-01-05','KH001','Thu tiền bán hàng','111','131','50000000','']],
  },
  { group:'Nghiệp vụ phát sinh', key:'ps-hoa-don-ban-hang', label:'Hóa đơn bán hàng',         icon:'fas fa-cash-register', color:'blue', targetKey:null,
    headers:['Số HĐ','Ngày HĐ','Mã KH','Tên KH','Mã hàng','Tên hàng','ĐVT','SL','Đơn giá','Thuế%','T.Tiền','T.Thuế','Tổng'],
    fields: ['soHD','ngayHD','maKH','tenKH','maHang','tenHang','dvt','soLuong','donGia','thueSuat','thanhTien','tienThue','tongTien'],
    nums:['soLuong','donGia','thueSuat','thanhTien','tienThue','tongTien'], req:['soHD','ngayHD','maKH','maHang','soLuong','donGia'],
    sample:[['HD001','2026-01-10','KH001','Công ty Minh Quang','TP001','Thảm nylon 5mm','m2','50','450000','10','22500000','2250000','24750000']],
  },
  { group:'Nghiệp vụ phát sinh', key:'ps-don-mua-hang',     label:'Đơn / HĐ mua hàng',        icon:'fas fa-shopping-cart', color:'blue', targetKey:null,
    headers:['Số HĐ','Ngày HĐ','Mã NCC','Tên NCC','Mã hàng','Tên hàng','ĐVT','SL','Đơn giá','Thuế%','T.Tiền','T.Thuế','Tổng','Kho nhập'],
    fields: ['soHD','ngayHD','maNCC','tenNCC','maHang','tenHang','dvt','soLuong','donGia','thueSuat','thanhTien','tienThue','tongTien','khoNhap'],
    nums:['soLuong','donGia','thueSuat','thanhTien','tienThue','tongTien'], req:['soHD','ngayHD','maNCC','maHang','soLuong','donGia'],
    sample:[['MH001','2026-01-08','NCC001','Cty NL Hà Nam','VAI001','Vải polyester','m2','200','145000','10','29000000','2900000','31900000','Kho NL']],
  },
  { group:'Nghiệp vụ phát sinh', key:'ps-nhap-xuat-kho',    label:'Phiếu nhập / Xuất kho',    icon:'fas fa-warehouse',     color:'blue', targetKey:null,
    headers:['Loại phiếu','Số phiếu','Ngày','Kho','Mã hàng','Tên hàng','ĐVT','SL','Đơn giá','T.Tiền','Diễn giải','Ghi chú'],
    fields: ['loaiPhieu','soPhieu','ngay','kho','maHang','tenHang','dvt','soLuong','donGia','thanhTien','dienGiai','ghiChu'],
    nums:['soLuong','donGia','thanhTien'], req:['loaiPhieu','ngay','kho','maHang','soLuong'],
    sample:[['Nhập','PN001','2026-01-08','Kho NL','VAI001','Vải polyester','m2','200','145000','29000000','Nhập MH001','']],
  },
];

// =========================================================
// MODULE
// =========================================================
var ImportExcelModule = (function () {

  function safe(v) { return (v === undefined || v === null) ? '' : String(v).trim(); }
  function toNum(v) { var n = parseFloat(safe(v).replace(/[,\s]/g,'')); return isNaN(n) ? 0 : n; }
  function fmt(v)   { return typeof fmtMoney === 'function' ? fmtMoney(v) : v; }

  // ---------- RENDER ----------
  function render() {
    var groups = [];
    ImpTypes.forEach(function(t){ if (groups.indexOf(t.group) < 0) groups.push(t.group); });

    return '<div class="imp-page">' +

    // Header + step bar
    '<div class="imp-header">' +
      '<div class="imp-header-left">' +
        '<div class="imp-header-icon"><i class="fas fa-file-upload"></i></div>' +
        '<div><h2 class="imp-title">Import dữ liệu từ Excel</h2>' +
        '<p class="imp-sub">Tải lên file Excel để nhập hàng loạt dữ liệu đầu kỳ hoặc nghiệp vụ phát sinh</p></div>' +
      '</div>' +
      '<div class="imp-step-bar">' +
        '<div class="imp-step active" id="imp-step-1"><span class="imp-step-num">1</span> Chọn loại</div><div class="imp-step-line"></div>' +
        '<div class="imp-step" id="imp-step-2"><span class="imp-step-num">2</span> Upload file</div><div class="imp-step-line"></div>' +
        '<div class="imp-step" id="imp-step-3"><span class="imp-step-num">3</span> Kiểm tra</div><div class="imp-step-line"></div>' +
        '<div class="imp-step" id="imp-step-4"><span class="imp-step-num">4</span> Hoàn tất</div>' +
      '</div>' +
    '</div>' +

    // Panel 1: Chọn loại
    '<div id="imp-panel-type" class="imp-panel">' +
      groups.map(function(g) {
        var items = ImpTypes.filter(function(t){ return t.group === g; });
        var isOB  = g === 'Số dư ban đầu';
        return '<div class="imp-group-block">' +
          '<div class="imp-group-label"><span class="imp-group-dot ' + (isOB?'green':'blue') + '"></span>' + g + '</div>' +
          '<div class="imp-type-grid">' +
          items.map(function(t) {
            return '<div class="imp-type-card ' + (isOB?'ob':'ps') + '" id="imp-type-' + t.key + '"' +
              ' onclick="ImportExcelModule.selectType(\'' + t.key + '\')">' +
              '<div class="imp-type-icon ' + (isOB?'green':'blue') + '"><i class="' + t.icon + '"></i></div>' +
              '<div class="imp-type-label">' + t.label + '</div>' +
              '<div class="imp-type-check"><i class="fas fa-check-circle"></i></div>' +
            '</div>';
          }).join('') +
          '</div></div>';
      }).join('') +
      '<div class="imp-action-bar">' +
        '<button class="misa-btn-primary" id="imp-btn-next-1" onclick="ImportExcelModule.goToUpload()" disabled>' +
          '<i class="fas fa-arrow-right"></i> Tiếp theo' +
        '</button>' +
      '</div>' +
    '</div>' +

    // Panel 2: Upload
    '<div id="imp-panel-upload" class="imp-panel" style="display:none">' +
      '<div class="imp-upload-card card">' +
        '<div class="imp-upload-info" id="imp-upload-info"></div>' +
        _dropzoneHTML() +
        '<div class="imp-template-section">' +
          '<div class="imp-template-title"><i class="fas fa-download"></i> Tải file mẫu (template)</div>' +
          '<p class="imp-template-desc">Tải file Excel mẫu, điền đúng cột rồi upload lại.</p>' +
          '<button class="misa-btn-default" onclick="ImportExcelModule.downloadTemplate()">' +
            '<i class="fas fa-file-excel" style="color:#27ae60"></i> Tải template Excel mẫu' +
          '</button>' +
          '<div id="imp-col-preview" class="imp-col-preview"></div>' +
        '</div>' +
      '</div>' +
      '<div class="imp-action-bar">' +
        '<button class="misa-btn-default" onclick="ImportExcelModule.goToType()"><i class="fas fa-arrow-left"></i> Quay lại</button>' +
      '</div>' +
    '</div>' +

    // Panel 3: Preview
    '<div id="imp-panel-preview" class="imp-panel" style="display:none">' +
      '<div class="imp-preview-wrap card">' +
        '<div class="imp-preview-head">' +
          '<div class="imp-preview-stat">' +
            '<div class="imp-stat-item ok"><i class="fas fa-check-circle"></i> <span id="imp-ok-count">0</span> dòng hợp lệ</div>' +
            '<div class="imp-stat-item err"><i class="fas fa-times-circle"></i> <span id="imp-err-count">0</span> dòng lỗi</div>' +
            '<div class="imp-stat-item total"><i class="fas fa-list"></i> Tổng: <span id="imp-total-count">0</span></div>' +
          '</div>' +
          '<div style="display:flex;gap:8px">' +
            '<button class="misa-btn-default" id="imp-err-toggle" onclick="ImportExcelModule.toggleErrOnly()"><i class="fas fa-filter"></i> Chỉ hiện lỗi</button>' +
            '<button class="misa-btn-default" onclick="ImportExcelModule.goToUpload()"><i class="fas fa-redo"></i> Upload lại</button>' +
          '</div>' +
        '</div>' +
        '<div class="table-wrap" style="max-height:400px;overflow-y:auto">' +
          '<table class="data-table"><thead id="imp-preview-thead"></thead><tbody id="imp-preview-tbody"></tbody></table>' +
        '</div>' +
      '</div>' +
      '<div class="imp-action-bar">' +
        '<button class="misa-btn-default" onclick="ImportExcelModule.goToUpload()"><i class="fas fa-arrow-left"></i> Quay lại</button>' +
        '<button class="misa-btn-primary" id="imp-btn-import" onclick="ImportExcelModule.doImport()">' +
          '<i class="fas fa-database"></i> Import dữ liệu' +
        '</button>' +
      '</div>' +
    '</div>' +

    // Panel 4: Done
    '<div id="imp-panel-done" class="imp-panel" style="display:none">' +
      '<div class="imp-done-card card">' +
        '<div class="imp-done-icon"><i class="fas fa-check-circle"></i></div>' +
        '<h3 class="imp-done-title">Import thành công!</h3>' +
        '<p class="imp-done-sub" id="imp-done-sub"></p>' +
        '<div class="imp-done-actions">' +
          '<button class="misa-btn-default" onclick="ImportExcelModule.doReset()"><i class="fas fa-redo"></i> Import thêm</button>' +
          '<button class="misa-btn-primary" id="imp-done-view-btn" style="display:none" onclick="ImportExcelModule.viewResult()">' +
            '<i class="fas fa-eye"></i> Xem dữ liệu vừa import' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '</div>'; // .imp-page
  }

  function _dropzoneHTML() {
    return '<div class="imp-dropzone" id="imp-dropzone"' +
      ' ondragover="event.preventDefault();this.classList.add(\'drag-over\')"' +
      ' ondragleave="this.classList.remove(\'drag-over\')"' +
      ' ondrop="ImportExcelModule.onDrop(event)">' +
      '<div class="imp-drop-icon"><i class="fas fa-cloud-upload-alt"></i></div>' +
      '<div class="imp-drop-text">Kéo thả file Excel vào đây</div>' +
      '<div class="imp-drop-sub">hoặc</div>' +
      '<label class="misa-btn-primary" style="cursor:pointer"><i class="fas fa-folder-open"></i> Chọn file' +
        '<input type="file" accept=".xlsx,.xls,.csv" style="display:none" onchange="ImportExcelModule.onFileChange(event)"/>' +
      '</label>' +
      '<div class="imp-drop-hint">Hỗ trợ: .xlsx, .xls, .csv</div>' +
    '</div>';
  }

  // ---------- STEP ----------
  function setStep(n) {
    [1,2,3,4].forEach(function(i) {
      var el = document.getElementById('imp-step-' + i);
      if (el) el.classList.toggle('active', i <= n);
    });
    ['type','upload','preview','done'].forEach(function(p, i) {
      var el = document.getElementById('imp-panel-' + p);
      if (el) el.style.display = (i + 1 === n) ? '' : 'none';
    });
  }

  // ---------- CHỌN LOẠI ----------
  function selectType(key) {
    ImpState.selectedType = null;
    for (var i = 0; i < ImpTypes.length; i++) {
      if (ImpTypes[i].key === key) { ImpState.selectedType = ImpTypes[i]; break; }
    }
    document.querySelectorAll('.imp-type-card').forEach(function(el){ el.classList.remove('selected'); });
    var card = document.getElementById('imp-type-' + key);
    if (card) card.classList.add('selected');
    var btn = document.getElementById('imp-btn-next-1');
    if (btn) btn.removeAttribute('disabled');
  }

  function goToType() { setStep(1); }

  function goToUpload() {
    if (!ImpState.selectedType) return;
    setStep(2);
    var t = ImpState.selectedType;

    var infoDiv = document.getElementById('imp-upload-info');
    if (infoDiv) infoDiv.innerHTML =
      '<div class="imp-upload-type-badge">' +
        '<i class="' + t.icon + '" style="color:' + (t.color==='green'?'#27ae60':'#1e5fa8') + '"></i> ' +
        'Đang import: <b>' + t.label + '</b> ' +
        '<span class="imp-group-chip ' + t.color + '">' + t.group + '</span>' +
      '</div>';

    var colDiv = document.getElementById('imp-col-preview');
    if (colDiv) colDiv.innerHTML =
      '<div class="imp-col-list">' +
        '<div class="imp-col-list-title">Các cột template:</div>' +
        t.headers.map(function(h, i) {
          var isReq = t.req.indexOf(t.fields[i]) >= 0;
          return '<span class="imp-col-chip ' + (isReq?'req':'opt') + '">' + h + (isReq?'<sup>*</sup>':'') + '</span>';
        }).join('') +
      '</div><div style="font-size:12px;color:#6b7a8d;margin-top:6px"><sup>*</sup> Bắt buộc</div>';

    // Reset dropzone
    var dz = document.getElementById('imp-dropzone');
    if (dz) dz.outerHTML = _dropzoneHTML();
  }

  // ---------- FILE ----------
  function onFileChange(e) {
    var f = e.target && e.target.files && e.target.files[0];
    if (f) processFile(f);
  }
  function onDrop(e) {
    e.preventDefault();
    var dz = document.getElementById('imp-dropzone');
    if (dz) dz.classList.remove('drag-over');
    var f = e.dataTransfer && e.dataTransfer.files[0];
    if (f) processFile(f);
  }

  function processFile(file) {
    var dz = document.getElementById('imp-dropzone');
    if (dz) dz.innerHTML =
      '<div class="imp-drop-icon" style="color:#1e5fa8"><i class="fas fa-file-excel"></i></div>' +
      '<div class="imp-drop-text">' + file.name + '</div>' +
      '<div class="imp-drop-sub" style="color:#6b7a8d">' + (file.size/1024).toFixed(1) + ' KB — Đang xử lý...</div>' +
      '<div class="imp-loading-bar"><div class="imp-loading-fill"></div></div>';

    function doRead() {
      if (!window.XLSX) {
        if (typeof showToast==='function') showToast('Thư viện chưa sẵn sàng, thử lại!','error'); return;
      }
      readXLS(file);
    }
    if (!window.XLSX) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      s.onload = doRead;
      s.onerror = function(){ if(typeof showToast==='function') showToast('Không tải được thư viện Excel!','error'); };
      document.head.appendChild(s);
    } else { doRead(); }
  }

  function readXLS(file) {
    var reader = new FileReader();
    reader.onload = function(ev) {
      try {
        var wb  = XLSX.read(new Uint8Array(ev.target.result), { type:'array', raw:false });
        var ws  = wb.Sheets[wb.SheetNames[0]];
        var raw = XLSX.utils.sheet_to_json(ws, { header:1, defval:'', raw:false });
        if (!raw || raw.length < 2) {
          if(typeof showToast==='function') showToast('File không có dữ liệu!','error'); return;
        }
        doParse(raw);
      } catch(err) {
        console.error('XLS read error:', err);
        if(typeof showToast==='function') showToast('Lỗi đọc file: ' + err.message,'error');
      }
    };
    reader.onerror = function(){ if(typeof showToast==='function') showToast('Lỗi đọc file!','error'); };
    reader.readAsArrayBuffer(file);
  }

  // ---------- PARSE ----------
  function doParse(raw) {
    var t = ImpState.selectedType;
    if (!t) return;

    // Tìm header row
    var hRow = 0;
    var fh = t.headers[0].toLowerCase();
    for (var i = 0; i < Math.min(5, raw.length); i++) {
      if (raw[i].map(function(c){ return safe(c).toLowerCase(); }).join('|').indexOf(fh) >= 0) { hRow = i; break; }
    }

    var data = raw.slice(hRow + 1).filter(function(r){
      return r.some(function(c){ return safe(c) !== ''; });
    });

    ImpState.parsedRows = [];
    ImpState.errorRows  = [];

    data.forEach(function(r, idx) {
      var obj = { _row: idx + hRow + 2, _errs: [], _ok: true };
      t.fields.forEach(function(fk, ci) {
        var raw = safe(r[ci]);
        obj[fk] = (t.nums.indexOf(fk) >= 0) ? toNum(raw) : raw;
      });
      t.req.forEach(function(fk) {
        var v = obj[fk];
        if (typeof v === 'string' && v === '') {
          var hi = t.fields.indexOf(fk);
          obj._errs.push('Thiếu "' + (t.headers[hi] || fk) + '"');
        }
      });
      obj._ok = obj._errs.length === 0;
      ImpState.parsedRows.push(obj);
      if (!obj._ok) ImpState.errorRows.push(obj);
    });

    renderPreview(false);
  }

  // ---------- PREVIEW ----------
  function renderPreview(errOnly) {
    ImpState.showErrOnly = !!errOnly;
    setStep(3);
    var ok   = ImpState.parsedRows.filter(function(r){ return r._ok; }).length;
    var err  = ImpState.errorRows.length;
    var tot  = ImpState.parsedRows.length;

    var el; 
    el = document.getElementById('imp-ok-count');    if (el) el.textContent = ok;
    el = document.getElementById('imp-err-count');   if (el) el.textContent = err;
    el = document.getElementById('imp-total-count'); if (el) el.textContent = tot;

    var tog = document.getElementById('imp-err-toggle');
    if (tog) tog.classList.toggle('active', errOnly);

    var btn = document.getElementById('imp-btn-import');
    if (btn) {
      btn.disabled = ok === 0;
      btn.innerHTML = '<i class="fas fa-database"></i> Import ' + ok + ' dòng hợp lệ';
    }

    buildTable(errOnly ? ImpState.errorRows : ImpState.parsedRows);
  }

  function buildTable(rows) {
    var t = ImpState.selectedType;
    var thead = document.getElementById('imp-preview-thead');
    var tbody = document.getElementById('imp-preview-tbody');
    if (!thead || !tbody || !t) return;

    thead.innerHTML = '<tr><th style="width:40px">Dòng</th><th style="width:90px">Trạng thái</th>' +
      t.headers.map(function(h){ return '<th>' + h + '</th>'; }).join('') + '</tr>';

    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="' + (t.headers.length+2) + '" class="ob-empty"><i class="fas fa-inbox"></i><br>Không có dữ liệu</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map(function(row) {
      var st = row._ok
        ? '<span class="imp-row-ok"><i class="fas fa-check"></i> Hợp lệ</span>'
        : '<span class="imp-row-err"><i class="fas fa-times"></i> Lỗi</span><div class="imp-err-detail">' + row._errs.join('<br>') + '</div>';
      var cells = t.fields.map(function(fk) {
        var v = (row[fk] !== undefined) ? row[fk] : '';
        var isN = t.nums.indexOf(fk) >= 0;
        return '<td class="' + (isN?'num':'') + '">' + (isN && v ? fmt(v) : v) + '</td>';
      }).join('');
      return '<tr class="' + (row._ok?'':'imp-err-row') + '">' +
        '<td class="ob-stt">' + row._row + '</td><td>' + st + '</td>' + cells + '</tr>';
    }).join('');
  }

  function toggleErrOnly() { renderPreview(!ImpState.showErrOnly); }

  // ---------- IMPORT ----------
  function doImport() {
    var t = ImpState.selectedType;
    if (!t) return;

    var valid = ImpState.parsedRows.filter(function(r){ return r._ok; }).map(function(r) {
      var c = {};
      t.fields.forEach(function(fk){ c[fk] = r[fk]; });
      return c;
    });
    if (!valid.length) {
      if (typeof showToast==='function') showToast('Không có dòng hợp lệ!','error'); return;
    }

    if (t.targetKey && typeof OpeningBalanceModule !== 'undefined' && typeof OpeningBalanceModule._getScreenRows === 'function') {
      var existing = OpeningBalanceModule._getScreenRows(t.targetKey) || [];
      if (existing.length > 0) {
        showMergeDialog(t, valid, existing);
        return;
      }
    }
    execImport(t, valid, 'append', []);
  }

  // ---------- MERGE DIALOG ----------
  function showMergeDialog(t, valid, existing) {
    var old = document.getElementById('imp-merge-overlay');
    if (old) old.remove();

    var overlay = document.createElement('div');
    overlay.id = 'imp-merge-overlay';
    overlay.className = 'modal-overlay';
    overlay.innerHTML =
      '<div class="modal" style="max-width:480px">' +
        '<div class="modal-header" style="background:linear-gradient(135deg,#fff8e1,#fffde7)">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
            '<div style="width:38px;height:38px;background:#f59e0b;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;flex-shrink:0"><i class="fas fa-exclamation-triangle"></i></div>' +
            '<div><h3 style="margin:0;font-size:16px">Đã có dữ liệu sẵn!</h3><p style="margin:0;font-size:12px;color:#6b7a8d">' + t.label + '</p></div>' +
          '</div>' +
          '<button class="modal-close" id="_mc">×</button>' +
        '</div>' +
        '<div class="modal-body" style="padding:22px 24px">' +
          '<div class="imp-merge-info">' +
            '<div class="imp-merge-row"><i class="fas fa-database"></i> Hiện có <b>' + existing.length + ' bản ghi</b> trong "' + t.label + '"</div>' +
            '<div class="imp-merge-row"><i class="fas fa-file-excel" style="color:#27ae60"></i> File Excel có <b>' + valid.length + ' bản ghi</b> hợp lệ</div>' +
          '</div>' +
          '<p style="font-size:13px;color:#374151;margin:16px 0 6px">Chọn cách xử lý:</p>' +
          '<div class="imp-merge-options">' +
            '<label class="imp-merge-opt"><input type="radio" name="imp_mode" value="append" checked/>' +
              '<div class="imp-merge-opt-body">' +
                '<div class="imp-merge-opt-icon" style="background:#e8f0fb;color:#1e5fa8"><i class="fas fa-plus"></i></div>' +
                '<div><div class="imp-merge-opt-title">Gộp thêm vào</div>' +
                '<div class="imp-merge-opt-desc">Giữ ' + existing.length + ' cũ + thêm ' + valid.length + ' mới → Tổng: ' + (existing.length+valid.length) + '</div>' +
              '</div></div>' +
            '</label>' +
            '<label class="imp-merge-opt"><input type="radio" name="imp_mode" value="overwrite"/>' +
              '<div class="imp-merge-opt-body">' +
                '<div class="imp-merge-opt-icon" style="background:#fde8e6;color:#e74c3c"><i class="fas fa-sync-alt"></i></div>' +
                '<div><div class="imp-merge-opt-title">Ghi đè toàn bộ</div>' +
                '<div class="imp-merge-opt-desc imp-merge-warn">⚠ Xóa ' + existing.length + ' bản ghi cũ, thay bằng ' + valid.length + ' từ Excel</div>' +
              '</div></div>' +
            '</label>' +
          '</div>' +
        '</div>' +
        '<div class="modal-footer" style="background:#fafbfc;display:flex;justify-content:flex-end;gap:8px">' +
          '<button class="btn btn-light" id="_mcancel"><i class="fas fa-times"></i> Hủy</button>' +
          '<button class="btn btn-primary" id="_mconfirm"><i class="fas fa-check"></i> Xác nhận</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);

    function closeMe() { overlay.remove(); }
    document.getElementById('_mc').addEventListener('click', closeMe);
    document.getElementById('_mcancel').addEventListener('click', closeMe);
    document.getElementById('_mconfirm').addEventListener('click', function() {
      var sel = overlay.querySelector('input[name="imp_mode"]:checked');
      var mode = sel ? sel.value : 'append';
      overlay.remove();
      execImport(t, valid, mode, existing);
    });
  }

  // ---------- EXECUTE ----------
  function execImport(t, valid, mode, existing) {
    var final = (mode === 'overwrite') ? valid : existing.concat(valid);

    // Ghi vào SCREENS
    if (t.targetKey && typeof OpeningBalanceModule !== 'undefined' && typeof OpeningBalanceModule._setScreenRows === 'function') {
      OpeningBalanceModule._setScreenRows(t.targetKey, final);
      var check = OpeningBalanceModule._getScreenRows(t.targetKey);
      console.log('[Import] Wrote', final.length, 'rows to', t.targetKey, '| verify:', check.length);
    }

    // Lưu key vào ImpState
    ImpState.lastKey = t.targetKey || null;
    console.log('[Import] ImpState.lastKey =', ImpState.lastKey);

    setStep(4);

    var sub = document.getElementById('imp-done-sub');
    if (sub) sub.innerHTML =
      '<b>' + valid.length + ' bản ghi</b> đã import vào <b>' + t.label + '</b> (' + (mode==='overwrite'?'Ghi đè':'Gộp thêm') + ').' +
      (ImpState.errorRows.length ? '<br><span style="color:#e74c3c">' + ImpState.errorRows.length + ' dòng bị bỏ qua do lỗi.</span>' : '') +
      '<br>Tổng số bản ghi hiện tại: <b>' + final.length + '</b>';

    var vb = document.getElementById('imp-done-view-btn');
    if (vb) vb.style.display = t.targetKey ? '' : 'none';

    if (typeof showToast==='function') showToast('Import ' + valid.length + ' bản ghi thành công!', 'success');
  }

  // ---------- VIEW RESULT ----------
  function viewResult() {
    var key = ImpState.lastKey;
    console.log('[Import] viewResult key =', key);
    if (!key) { if(typeof showToast==='function') showToast('Không xác định được dữ liệu!','error'); return; }
    if (typeof OpeningBalanceModule === 'undefined') { if(typeof showToast==='function') showToast('Module chưa sẵn sàng!','error'); return; }

    document.querySelectorAll('.nav-item').forEach(function(el){
      el.classList.toggle('active', el.dataset.page === 'opening-balance');
    });
    var t = document.getElementById('pageTitle');
    var b = document.getElementById('breadcrumb');
    if (t) t.textContent = 'Nhập số dư ban đầu';
    if (b) b.textContent = 'Kế toán / Nhập số dư ban đầu';

    OpeningBalanceModule.openScreen(key);
  }

  // ---------- TEMPLATE ----------
  function downloadTemplate() {
    var t = ImpState.selectedType;
    if (!t) { if(typeof showToast==='function') showToast('Chọn loại import trước!','error'); return; }
    function gen() {
      var wb = XLSX.utils.book_new();
      var ws = XLSX.utils.aoa_to_sheet([t.headers].concat(t.sample));
      ws['!cols'] = t.headers.map(function(){ return {wch:22}; });
      var instrData = [
        ['HƯỚNG DẪN ĐIỀN DỮ LIỆU'],[''],['Loại import:', t.label],[],
        ['Cột','Mô tả','Bắt buộc','Ví dụ'],
      ].concat(t.headers.map(function(h,i){
        return [h, h, t.req.indexOf(t.fields[i])>=0?'Bắt buộc':'Tùy chọn', t.sample[0]?t.sample[0][i]:''];
      })).concat([[],['Lưu ý:'],
        ['- Không xóa hàng tiêu đề (hàng 1 của sheet DuLieu)'],
        ['- Số tiền nhập không dấu phẩy: 150000000'],
        ['- Ngày tháng: YYYY-MM-DD (vd: 2026-01-15)'],
      ]);
      var wsI = XLSX.utils.aoa_to_sheet(instrData);
      wsI['!cols'] = [{wch:30},{wch:30},{wch:15},{wch:25}];
      XLSX.utils.book_append_sheet(wb, ws, 'DuLieu');
      XLSX.utils.book_append_sheet(wb, wsI, 'HuongDan');
      XLSX.writeFile(wb, 'Template_' + t.label.replace(/\s/g,'_') + '.xlsx');
      if(typeof showToast==='function') showToast('Đã tải template!','success');
    }
    if (!window.XLSX) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      s.onload = gen; document.head.appendChild(s);
    } else gen();
  }

  // ---------- RESET ----------
  function doReset() {
    ImpState.selectedType = null;
    ImpState.parsedRows   = [];
    ImpState.errorRows    = [];
    ImpState.showErrOnly  = false;
    // lastKey giữ nguyên để có thể viewResult sau reset
    renderImportPage();
  }

  return {
    render: render, selectType: selectType, goToType: goToType,
    goToUpload: goToUpload, onFileChange: onFileChange, onDrop: onDrop,
    downloadTemplate: downloadTemplate, toggleErrOnly: toggleErrOnly,
    doImport: doImport, doReset: doReset, viewResult: viewResult,
  };

})();

function renderImportPage() {
  document.getElementById('pageContent').innerHTML =
    '<div class="page-inner">' + ImportExcelModule.render() + '</div>';
}
