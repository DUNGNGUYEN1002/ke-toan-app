// ===== MODULE: NHẬP SỐ DƯ BAN ĐẦU =====
// Tích hợp:
// 1. Thêm <script src="js/modules/opening-balance.js"></script> vào index.html
// 2. Thêm vào pageInfo trong app.js:
//    'opening-balance': {title:'Nhập số dư ban đầu', bread:'Kế toán / Nhập số dư ban đầu', fn:renderOpeningBalance},
// 3. Thêm nav-item vào sidebar

var OpeningBalanceModule = (function() {

  // ============================================================
  // 10 NHÓM CHÍNH (đúng như MISA)
  // ============================================================
  const CARDS = [
    {
      key: 'so-du-tai-khoan',
      label: 'Số dư tài khoản',
      icon: 'ob-icon-account',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <rect x="6" y="8" width="36" height="42" rx="4" fill="#E8F5E9"/>
        <rect x="6" y="8" width="36" height="42" rx="4" stroke="#43A047" stroke-width="1.5"/>
        <rect x="12" y="16" width="16" height="3" rx="1.5" fill="#43A047"/>
        <rect x="12" y="23" width="22" height="3" rx="1.5" fill="#A5D6A7"/>
        <rect x="12" y="30" width="18" height="3" rx="1.5" fill="#A5D6A7"/>
        <rect x="12" y="37" width="20" height="3" rx="1.5" fill="#A5D6A7"/>
        <circle cx="40" cy="40" r="10" fill="#FDD835"/>
        <text x="40" y="44" text-anchor="middle" font-size="11" fill="#5D4037" font-weight="700" font-family="sans-serif">$</text>
      </svg>`,
    },
    {
      key: 'so-du-tk-ngan-hang',
      label: 'Số dư TK ngân hàng',
      icon: 'ob-icon-bank',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <rect x="6" y="10" width="36" height="38" rx="4" fill="#E8F5E9"/>
        <rect x="6" y="10" width="36" height="38" rx="4" stroke="#43A047" stroke-width="1.5"/>
        <rect x="12" y="18" width="14" height="3" rx="1.5" fill="#43A047"/>
        <rect x="12" y="25" width="22" height="3" rx="1.5" fill="#A5D6A7"/>
        <rect x="12" y="32" width="18" height="3" rx="1.5" fill="#A5D6A7"/>
        <rect x="28" y="36" width="20" height="14" rx="3" fill="#FDD835"/>
        <rect x="31" y="40" width="6" height="6" rx="1" fill="#5D4037"/>
        <rect x="39" y="40" width="6" height="6" rx="1" fill="#5D4037"/>
      </svg>`,
    },
    {
      key: 'cong-no-khach-hang',
      label: 'Công nợ khách hàng',
      icon: 'ob-icon-customer',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <rect x="6" y="8" width="36" height="42" rx="4" fill="#E8F5E9"/>
        <rect x="6" y="8" width="36" height="42" rx="4" stroke="#43A047" stroke-width="1.5"/>
        <rect x="12" y="16" width="16" height="3" rx="1.5" fill="#43A047"/>
        <rect x="12" y="23" width="22" height="3" rx="1.5" fill="#A5D6A7"/>
        <rect x="12" y="30" width="18" height="3" rx="1.5" fill="#A5D6A7"/>
        <circle cx="40" cy="40" r="10" fill="#FFC107"/>
        <circle cx="40" cy="37" r="3" fill="#fff"/>
        <path d="M33 47c0-3.86 3.13-7 7-7s7 3.14 7 7" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
    },
    {
      key: 'cong-no-nha-cung-cap',
      label: 'Công nợ nhà cung cấp',
      icon: 'ob-icon-supplier',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <rect x="6" y="8" width="36" height="42" rx="4" fill="#E8F5E9"/>
        <rect x="6" y="8" width="36" height="42" rx="4" stroke="#43A047" stroke-width="1.5"/>
        <rect x="12" y="16" width="16" height="3" rx="1.5" fill="#43A047"/>
        <rect x="12" y="23" width="22" height="3" rx="1.5" fill="#A5D6A7"/>
        <rect x="12" y="30" width="18" height="3" rx="1.5" fill="#A5D6A7"/>
        <circle cx="40" cy="40" r="10" fill="#FF7043"/>
        <circle cx="40" cy="37" r="3" fill="#fff"/>
        <path d="M33 47c0-3.86 3.13-7 7-7s7 3.14 7 7" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
    },
    {
      key: 'cong-no-nhan-vien',
      label: 'Công nợ nhân viên',
      icon: 'ob-icon-employee',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <rect x="6" y="8" width="36" height="42" rx="4" fill="#E8F5E9"/>
        <rect x="6" y="8" width="36" height="42" rx="4" stroke="#43A047" stroke-width="1.5"/>
        <rect x="12" y="16" width="16" height="3" rx="1.5" fill="#43A047"/>
        <rect x="12" y="23" width="22" height="3" rx="1.5" fill="#A5D6A7"/>
        <rect x="12" y="30" width="18" height="3" rx="1.5" fill="#A5D6A7"/>
        <circle cx="40" cy="40" r="10" fill="#66BB6A"/>
        <circle cx="40" cy="37" r="3" fill="#fff"/>
        <path d="M33 47c0-3.86 3.13-7 7-7s7 3.14 7 7" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
    },
    {
      key: 'ton-kho',
      label: 'Tồn kho vật tư, hàng hóa và CCDC',
      icon: 'ob-icon-warehouse',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <path d="M8 30L28 16l20 14v18H8V30z" fill="#E8F5E9" stroke="#43A047" stroke-width="1.5"/>
        <rect x="20" y="34" width="16" height="14" rx="2" fill="#A5D6A7"/>
        <rect x="24" y="34" width="8" height="8" rx="1" fill="#43A047"/>
        <circle cx="42" cy="42" r="8" fill="#FDD835"/>
        <rect x="39" y="39" width="6" height="2" rx="1" fill="#5D4037"/>
        <rect x="39" y="43" width="6" height="2" rx="1" fill="#5D4037"/>
      </svg>`,
    },
    {
      key: 'ccdc-dang-su-dung',
      label: 'CCDC đang sử dụng đầu kỳ',
      icon: 'ob-icon-tools',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <rect x="8" y="12" width="32" height="36" rx="4" fill="#E8F5E9" stroke="#43A047" stroke-width="1.5"/>
        <rect x="14" y="20" width="20" height="2.5" rx="1.25" fill="#43A047"/>
        <rect x="14" y="26" width="20" height="2.5" rx="1.25" fill="#A5D6A7"/>
        <rect x="14" y="32" width="14" height="2.5" rx="1.25" fill="#A5D6A7"/>
        <circle cx="40" cy="42" r="9" fill="#FFC107"/>
        <path d="M37 42l2 2 4-4" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
    },
    {
      key: 'tai-san-co-dinh',
      label: 'Tài sản cố định đầu kỳ',
      icon: 'ob-icon-asset',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <path d="M10 34L28 20l18 14v12H10V34z" fill="#E8F5E9" stroke="#43A047" stroke-width="1.5"/>
        <rect x="22" y="34" width="12" height="12" rx="1" fill="#A5D6A7"/>
        <rect x="25" y="37" width="6" height="4" rx="1" fill="#43A047"/>
        <rect x="18" y="24" width="6" height="6" rx="1" fill="#43A047" opacity=".5"/>
        <circle cx="42" cy="42" r="8" fill="#42A5F5"/>
        <path d="M39 42h6M42 39v6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    },
    {
      key: 'chi-phi-tra-truoc',
      label: 'Chi phí trả trước đầu kỳ',
      icon: 'ob-icon-prepaid',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <rect x="8" y="12" width="32" height="36" rx="4" fill="#E8F5E9" stroke="#43A047" stroke-width="1.5"/>
        <rect x="14" y="20" width="20" height="3" rx="1.5" fill="#43A047"/>
        <rect x="14" y="27" width="20" height="2.5" rx="1.25" fill="#A5D6A7"/>
        <rect x="14" y="33" width="14" height="2.5" rx="1.25" fill="#A5D6A7"/>
        <circle cx="40" cy="42" r="9" fill="#FDD835"/>
        <path d="M37 42h2v-3h2v3h2" stroke="#5D4037" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M36 45h8" stroke="#5D4037" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
    },
    {
      key: 'chi-phi-do-dang',
      label: 'Chi phí dở dang',
      icon: 'ob-icon-wip',
      svgIcon: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" width="52" height="52">
        <rect x="8" y="12" width="32" height="36" rx="4" fill="#E8F5E9" stroke="#43A047" stroke-width="1.5"/>
        <rect x="14" y="20" width="20" height="3" rx="1.5" fill="#43A047"/>
        <rect x="14" y="27" width="20" height="2.5" rx="1.25" fill="#A5D6A7"/>
        <rect x="14" y="33" width="14" height="2.5" rx="1.25" fill="#A5D6A7"/>
        <circle cx="40" cy="42" r="9" fill="#FF7043"/>
        <path d="M37 39l3 3-3 3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M43 39l-3 3 3 3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
    },
  ];

  // ============================================================
  // DỮ LIỆU CHO TỪNG MÀN HÌNH CON
  // ============================================================
  const SCREENS = {
    'so-du-tai-khoan': {
      title: 'Số dư tài khoản',
      subtitle: 'Nhập số dư đầu kỳ cho các tài khoản kế toán',
      cols: ['Mã TK', 'Tên tài khoản', 'Loại TK', 'Số dư Nợ', 'Số dư Có', 'Ghi chú'],
      fields: [
        {label:'Mã tài khoản',  key:'maTK',    type:'text', required:true},
        {label:'Tên tài khoản', key:'tenTK',   type:'text', required:true},
        {label:'Loại TK',       key:'loaiTK',  type:'select', opts:['Tài sản','Nợ phải trả','Vốn chủ sở hữu','Doanh thu','Chi phí','Hạch toán']},
        {label:'Số dư Nợ',      key:'soDuNo',  type:'number'},
        {label:'Số dư Có',      key:'soDuCo',  type:'number'},
        {label:'Ghi chú',       key:'ghiChu',  type:'text'},
      ],
      rows: [
        {maTK:'111',tenTK:'Tiền mặt',                  loaiTK:'Tài sản',           soDuNo:150000000, soDuCo:0,          ghiChu:''},
        {maTK:'112',tenTK:'Tiền gửi ngân hàng',        loaiTK:'Tài sản',           soDuNo:850000000, soDuCo:0,          ghiChu:''},
        {maTK:'131',tenTK:'Phải thu của khách hàng',   loaiTK:'Tài sản',           soDuNo:320000000, soDuCo:0,          ghiChu:''},
        {maTK:'156',tenTK:'Hàng hóa',                  loaiTK:'Tài sản',           soDuNo:480000000, soDuCo:0,          ghiChu:''},
        {maTK:'211',tenTK:'TSCĐ hữu hình',             loaiTK:'Tài sản',           soDuNo:1200000000,soDuCo:0,          ghiChu:''},
        {maTK:'214',tenTK:'Hao mòn TSCĐ',              loaiTK:'Tài sản',           soDuNo:0,         soDuCo:360000000,  ghiChu:''},
        {maTK:'331',tenTK:'Phải trả người bán',        loaiTK:'Nợ phải trả',       soDuNo:0,         soDuCo:210000000,  ghiChu:''},
        {maTK:'334',tenTK:'Phải trả người lao động',   loaiTK:'Nợ phải trả',       soDuNo:0,         soDuCo:85000000,   ghiChu:''},
        {maTK:'411',tenTK:'Vốn đầu tư của CSH',       loaiTK:'Vốn chủ sở hữu',    soDuNo:0,         soDuCo:2000000000, ghiChu:''},
        {maTK:'421',tenTK:'Lợi nhuận chưa phân phối', loaiTK:'Vốn chủ sở hữu',    soDuNo:0,         soDuCo:345000000,  ghiChu:''},
      ],
      summaryFn: (rows) => {
        const totalNo = rows.reduce((s,r)=>s+(+r.soDuNo||0),0);
        const totalCo = rows.reduce((s,r)=>s+(+r.soDuCo||0),0);
        return `<div class="ob-summary-row"><span>Tổng số dư Nợ:</span><b class="color-blue">${fmtMoney(totalNo)}</b></div>
                <div class="ob-summary-row"><span>Tổng số dư Có:</span><b class="color-blue">${fmtMoney(totalCo)}</b></div>
                <div class="ob-summary-row ${totalNo===totalCo?'balanced':'unbalanced'}">
                  <span>Chênh lệch:</span>
                  <b class="${totalNo===totalCo?'color-green':'color-danger'}">${fmtMoney(Math.abs(totalNo-totalCo))} ${totalNo===totalCo?'✓ Cân bằng':'⚠ Mất cân bằng'}</b>
                </div>`;
      }
    },
    'so-du-tk-ngan-hang': {
      title: 'Số dư TK ngân hàng',
      subtitle: 'Nhập số dư đầu kỳ cho các tài khoản ngân hàng',
      cols: ['Số TK', 'Ngân hàng', 'Chi nhánh', 'Loại tiền', 'Số dư', 'Ghi chú'],
      fields: [
        {label:'Số tài khoản', key:'soTK',     type:'text', required:true},
        {label:'Ngân hàng',    key:'nganHang', type:'select', opts:['Vietcombank','VietinBank','BIDV','Techcombank','MB Bank','ACB','Agribank','Sacombank']},
        {label:'Chi nhánh',    key:'chiNhanh', type:'text'},
        {label:'Loại tiền',    key:'loaiTien', type:'select', opts:['VND','USD','EUR','CNY']},
        {label:'Tỷ giá',       key:'tyGia',    type:'number'},
        {label:'Số dư',        key:'soDu',     type:'number', required:true},
        {label:'Ghi chú',      key:'ghiChu',   type:'text'},
      ],
      rows: [
        {soTK:'0123456789012', nganHang:'Vietcombank', chiNhanh:'Hà Nội',    loaiTien:'VND', tyGia:1,     soDu:650000000, ghiChu:'TK chính'},
        {soTK:'9876543210001', nganHang:'Techcombank', chiNhanh:'TP.HCM',    loaiTien:'VND', tyGia:1,     soDu:200000000, ghiChu:''},
        {soTK:'1111222233334', nganHang:'BIDV',        chiNhanh:'Hà Nội',    loaiTien:'USD', tyGia:25400, soDu:10000,     ghiChu:'TK USD'},
      ],
    },
    'cong-no-khach-hang': {
      title: 'Công nợ khách hàng',
      subtitle: 'Nhập số dư công nợ đầu kỳ khách hàng — đúng chuẩn MISA',
      cols: ['Số TK công nợ', 'Mã khách hàng', 'Loại tiền', 'Dư Nợ', 'Dư Nợ quy đổi', 'Dư Có', 'Dư Có quy đổi'],
      showCols: ['tkCongNo','maKH','loaiTien','duNoNT','duNoQD','duCoNT','duCoQD'],
      fields: [
        {label:'Số TK công nợ (*)',  key:'tkCongNo',    type:'text',   required:true},
        {label:'Mã khách hàng (*)',  key:'maKH',        type:'text',   required:true},
        {label:'Tên khách hàng',     key:'tenKH',       type:'text'},
        {label:'Loại tiền',          key:'loaiTien',    type:'select', opts:['VND','USD','EUR','CNY']},
        {label:'Tỷ giá',             key:'tyGia',       type:'number'},
        {label:'Dư Nợ (nguyên tệ)', key:'duNoNT',      type:'number'},
        {label:'Dư Nợ quy đổi',     key:'duNoQD',      type:'number'},
        {label:'Dư Có (nguyên tệ)', key:'duCoNT',      type:'number'},
        {label:'Dư Có quy đổi',     key:'duCoQD',      type:'number'},
        {label:'Ghi chú',            key:'ghiChu',      type:'text'},
      ],
      rows: [
        {tkCongNo:'131',maKH:'VANLONG', tenKH:'Công ty Vạn Long',   loaiTien:'VND',tyGia:1,    duNoNT:15000000,  duNoQD:15000000,  duCoNT:0,    duCoQD:0,    ghiChu:''},
        {tkCongNo:'131',maKH:'THANHTHAI',tenKH:'Cty Thanh Thái',    loaiTien:'USD',tyGia:25400,duNoNT:0,         duNoQD:0,         duCoNT:1500, duCoQD:34020000,ghiChu:''},
        {tkCongNo:'131',maKH:'KH003',  tenKH:'Cty XNK Phú Thịnh',  loaiTien:'VND',tyGia:1,    duNoNT:85000000,  duNoQD:85000000,  duCoNT:0,    duCoQD:0,    ghiChu:''},
      ],
    },
    'cong-no-nha-cung-cap': {
      title: 'Công nợ nhà cung cấp',
      subtitle: 'Nhập số dư công nợ đầu kỳ nhà cung cấp — đúng chuẩn MISA',
      cols: ['Số TK công nợ', 'Mã nhà cung cấp', 'Loại tiền', 'Dư Nợ', 'Dư Nợ quy đổi', 'Dư Có', 'Dư Có quy đổi'],
      showCols: ['tkCongNo','maNCC','loaiTien','duNoNT','duNoQD','duCoNT','duCoQD'],
      fields: [
        {label:'Số TK công nợ (*)',   key:'tkCongNo',  type:'text',   required:true},
        {label:'Mã nhà cung cấp (*)', key:'maNCC',     type:'text',   required:true},
        {label:'Tên nhà cung cấp',    key:'tenNCC',    type:'text'},
        {label:'Loại tiền',           key:'loaiTien',  type:'select', opts:['VND','USD','EUR','CNY']},
        {label:'Tỷ giá',              key:'tyGia',     type:'number'},
        {label:'Dư Nợ (nguyên tệ)',  key:'duNoNT',    type:'number'},
        {label:'Dư Nợ quy đổi',      key:'duNoQD',    type:'number'},
        {label:'Dư Có (nguyên tệ)',  key:'duCoNT',    type:'number'},
        {label:'Dư Có quy đổi',      key:'duCoQD',    type:'number'},
        {label:'Ghi chú',             key:'ghiChu',    type:'text'},
      ],
      rows: [
        {tkCongNo:'331',maNCC:'LAN_TAN', tenNCC:'Cty Lan Tân',          loaiTien:'VND',tyGia:1,    duNoNT:0,    duNoQD:0,    duCoNT:5000000,  duCoQD:5000000,  ghiChu:''},
        {tkCongNo:'331',maNCC:'HA_LIEN', tenNCC:'Cty Hà Liên',          loaiTien:'USD',tyGia:25400,duNoNT:1500, duNoQD:33000000,duCoNT:0,       duCoQD:0,       ghiChu:''},
        {tkCongNo:'331',maNCC:'NCC003',  tenNCC:'Công ty Quốc tế Sunrise',loaiTien:'USD',tyGia:25400,duNoNT:0,   duNoQD:0,    duCoNT:3000,    duCoQD:76200000, ghiChu:''},
      ],
    },
    'cong-no-nhan-vien': {
      title: 'Công nợ nhân viên',
      subtitle: 'Nhập số dư tạm ứng / công nợ nhân viên đầu kỳ',
      cols: ['Mã NV', 'Họ tên', 'Bộ phận', 'Loại công nợ', 'Số tiền', 'Ngày phát sinh'],
      fields: [
        {label:'Mã nhân viên',  key:'maNV',    type:'text', required:true},
        {label:'Họ và tên',     key:'tenNV',   type:'text', required:true},
        {label:'Bộ phận',       key:'boPhan',  type:'text'},
        {label:'Loại công nợ',  key:'loaICN',  type:'select', opts:['Tạm ứng chưa thanh toán','Lương chưa trả','Phụ cấp chưa trả','Khác']},
        {label:'Số tiền',       key:'soTien',  type:'number', required:true},
        {label:'Ngày phát sinh',key:'ngayPS',  type:'date'},
        {label:'Ghi chú',       key:'ghiChu',  type:'text'},
      ],
      rows: [
        {maNV:'NV001',tenNV:'Nguyễn Văn Admin',  boPhan:'Quản lý',  loaICN:'Tạm ứng chưa thanh toán',soTien:15000000,ngayPS:'2025-12-01',ghiChu:'Tạm ứng công tác'},
        {maNV:'NV002',tenNV:'Trần Thị Kế',       boPhan:'Kế toán',  loaICN:'Lương chưa trả',          soTien:12500000,ngayPS:'2025-12-31',ghiChu:'Lương tháng 12/2025'},
        {maNV:'NV003',tenNV:'Lê Văn Kho',         boPhan:'Kho',      loaICN:'Tạm ứng chưa thanh toán',soTien:5000000, ngayPS:'2025-12-15',ghiChu:''},
      ],
    },
    'ton-kho': {
      title: 'Tồn kho vật tư, hàng hóa và CCDC',
      subtitle: 'Nhập số lượng và giá trị tồn kho đầu kỳ',
      cols: ['Mã hàng', 'Tên hàng', 'Kho', 'ĐVT', 'Số lượng', 'Đơn giá', 'Thành tiền'],
      fields: [
        {label:'Mã hàng hóa', key:'maHH',    type:'text', required:true},
        {label:'Tên hàng',    key:'tenHH',   type:'text', required:true},
        {label:'Kho',         key:'kho',     type:'select', opts:['Kho chính','Kho phụ','Kho thành phẩm','Kho nguyên liệu']},
        {label:'Đơn vị tính', key:'dvt',     type:'text'},
        {label:'Số lượng',    key:'soLuong', type:'number', required:true},
        {label:'Đơn giá',     key:'donGia',  type:'number', required:true},
        {label:'Thành tiền',  key:'thanhTien',type:'number'},
        {label:'Số lô',       key:'soLo',    type:'text'},
        {label:'HSD',         key:'hsd',     type:'date'},
        {label:'Ghi chú',     key:'ghiChu',  type:'text'},
      ],
      rows: [
        {maHH:'VAI001',tenHH:'Vải polyester 300D', kho:'Kho nguyên liệu',soLuong:500, donGia:150000,thanhTien:75000000, dvt:'m2', soLo:'L001',hsd:'',ghiChu:''},
        {maHH:'VAI002',tenHH:'Vải cotton trắng',   kho:'Kho nguyên liệu',soLuong:300, donGia:120000,thanhTien:36000000, dvt:'m2', soLo:'L002',hsd:'',ghiChu:''},
        {maHH:'TP001', tenHH:'Thảm nylon 5mm',     kho:'Kho thành phẩm', soLuong:120, donGia:350000,thanhTien:42000000, dvt:'m2', soLo:'',    hsd:'',ghiChu:''},
        {maHH:'CC001', tenHH:'Máy cắt vải CN',     kho:'Kho chính',      soLuong:2,   donGia:8500000,thanhTien:17000000,dvt:'cái',soLo:'',    hsd:'',ghiChu:'CCDC'},
        {maHH:'NVL005',tenHH:'Chỉ nylon trắng',    kho:'Kho nguyên liệu',soLuong:150, donGia:45000, thanhTien:6750000,  dvt:'kg', soLo:'L005',hsd:'',ghiChu:''},
      ],
      computeRow: (row) => {
        row.thanhTien = (parseFloat(row.soLuong)||0) * (parseFloat(row.donGia)||0);
        return row;
      }
    },
    'ccdc-dang-su-dung': {
      title: 'CCDC đang sử dụng đầu kỳ',
      subtitle: 'Nhập thông tin công cụ dụng cụ đang sử dụng đầu kỳ',
      cols: ['Mã CCDC', 'Tên CCDC', 'Bộ phận', 'Nguyên giá', 'Số kỳ PB', 'Đã PB', 'Còn lại'],
      fields: [
        {label:'Mã CCDC',             key:'maCCDC',  type:'text', required:true},
        {label:'Tên CCDC',            key:'tenCCDC', type:'text', required:true},
        {label:'Bộ phận sử dụng',     key:'boPhan',  type:'select', opts:['Sản xuất','Bán hàng','Quản lý','Kho']},
        {label:'Nguyên giá',          key:'nguyenGia',type:'number', required:true},
        {label:'Tổng số kỳ phân bổ',  key:'tongSoKy', type:'number'},
        {label:'Số kỳ đã phân bổ',    key:'daPhB',    type:'number'},
        {label:'Giá trị còn lại',     key:'conLai',   type:'number'},
        {label:'Ngày đưa vào SD',     key:'ngaySD',   type:'date'},
        {label:'Ghi chú',             key:'ghiChu',   type:'text'},
      ],
      rows: [
        {maCCDC:'CC001',tenCCDC:'Máy tính văn phòng HP',boPhan:'Quản lý',nguyenGia:18000000,tongSoKy:36,daPhB:12,conLai:12000000,ngaySD:'2024-01-01',ghiChu:''},
        {maCCDC:'CC002',tenCCDC:'Bàn ghế văn phòng',   boPhan:'Quản lý',nguyenGia:6500000, tongSoKy:24,daPhB:6, conLai:4875000, ngaySD:'2024-07-01',ghiChu:''},
        {maCCDC:'CC003',tenCCDC:'Máy cắt vải nhỏ',     boPhan:'Sản xuất',nguyenGia:8500000,tongSoKy:24,daPhB:18,conLai:2125000, ngaySD:'2023-07-01',ghiChu:''},
        {maCCDC:'CC004',tenCCDC:'Giá kệ kho',           boPhan:'Kho',     nguyenGia:4200000,tongSoKy:12,daPhB:6, conLai:2100000, ngaySD:'2025-07-01',ghiChu:''},
      ],
    },
    'tai-san-co-dinh': {
      title: 'Tài sản cố định đầu kỳ',
      subtitle: 'Nhập thông tin tài sản cố định và hao mòn đầu kỳ',
      cols: ['Mã TSCĐ', 'Tên tài sản', 'Loại', 'Nguyên giá', 'Giá trị HM', 'Giá trị còn lại', 'Thời gian KH'],
      fields: [
        {label:'Mã TSCĐ',            key:'maTSCD',   type:'text', required:true},
        {label:'Tên tài sản',        key:'tenTS',    type:'text', required:true},
        {label:'Loại tài sản',       key:'loaiTS',   type:'select', opts:['Nhà xưởng','Máy móc thiết bị','Phương tiện vận tải','Thiết bị VP','Tài sản khác']},
        {label:'Nguyên giá',         key:'nguyenGia',type:'number', required:true},
        {label:'Giá trị hao mòn',    key:'giaTriHM', type:'number'},
        {label:'Giá trị còn lại',    key:'conLai',   type:'number'},
        {label:'Ngày mua',           key:'ngayMua',  type:'date'},
        {label:'Ngày bắt đầu KH',    key:'ngayBDKH', type:'date'},
        {label:'Thời gian KH (tháng)',key:'tgKH',    type:'number'},
        {label:'PP khấu hao',        key:'ppKH',     type:'select', opts:['Đường thẳng','Số dư giảm dần']},
        {label:'Bộ phận SD',         key:'boPhan',   type:'select', opts:['Sản xuất','Bán hàng','Quản lý']},
        {label:'Ghi chú',            key:'ghiChu',   type:'text'},
      ],
      rows: [
        {maTSCD:'TS001',tenTS:'Nhà xưởng sản xuất',  loaiTS:'Nhà xưởng',          nguyenGia:800000000, giaTriHM:160000000,conLai:640000000,ngayMua:'2021-01-01',ngayBDKH:'2021-01-01',tgKH:240,ppKH:'Đường thẳng',boPhan:'Sản xuất',ghiChu:''},
        {maTSCD:'TS002',tenTS:'Máy dệt tự động CN',  loaiTS:'Máy móc thiết bị',   nguyenGia:250000000, giaTriHM:75000000, conLai:175000000,ngayMua:'2022-06-01',ngayBDKH:'2022-06-01',tgKH:120,ppKH:'Đường thẳng',boPhan:'Sản xuất',ghiChu:''},
        {maTSCD:'TS003',tenTS:'Xe tải 2.5 tấn',      loaiTS:'Phương tiện vận tải', nguyenGia:450000000, giaTriHM:135000000,conLai:315000000,ngayMua:'2023-01-01',ngayBDKH:'2023-01-01',tgKH:96, ppKH:'Đường thẳng',boPhan:'Bán hàng',ghiChu:''},
        {maTSCD:'TS004',tenTS:'Máy tính bàn VP',     loaiTS:'Thiết bị VP',         nguyenGia:35000000,  giaTriHM:14000000, conLai:21000000, ngayMua:'2024-01-01',ngayBDKH:'2024-01-01',tgKH:60, ppKH:'Đường thẳng',boPhan:'Quản lý',ghiChu:''},
      ],
    },
    'chi-phi-tra-truoc': {
      title: 'Chi phí trả trước đầu kỳ',
      subtitle: 'Nhập chi phí trả trước cần phân bổ đầu kỳ',
      cols: ['Mã CT', 'Nội dung', 'Bộ phận', 'Giá trị', 'Đã PB', 'Còn lại', 'Số kỳ còn lại'],
      fields: [
        {label:'Mã chứng từ',       key:'maCT',    type:'text', required:true},
        {label:'Nội dung',          key:'noiDung', type:'text', required:true},
        {label:'Bộ phận',           key:'boPhan',  type:'select', opts:['Sản xuất','Bán hàng','Quản lý']},
        {label:'TK chi phí',        key:'tkCP',    type:'text'},
        {label:'Tổng giá trị',      key:'tongGT',  type:'number', required:true},
        {label:'Đã phân bổ',        key:'daPhanBo',type:'number'},
        {label:'Còn lại',           key:'conLai',  type:'number'},
        {label:'Tổng số kỳ',        key:'tongSoKy',type:'number'},
        {label:'Số kỳ còn lại',     key:'soKyConLai',type:'number'},
        {label:'Ngày bắt đầu PB',   key:'ngayBD',  type:'date'},
        {label:'Ghi chú',           key:'ghiChu',  type:'text'},
      ],
      rows: [
        {maCT:'CPTT001',noiDung:'Bảo hiểm xe tải 2024-2025',    boPhan:'Bán hàng',tkCP:'641',tongGT:18000000,daPhanBo:9000000, conLai:9000000,tongSoKy:12,soKyConLai:6, ngayBD:'2025-01-01',ghiChu:''},
        {maCT:'CPTT002',noiDung:'Tiền thuê nhà kho Q1/2026',     boPhan:'Sản xuất',tkCP:'627',tongGT:36000000,daPhanBo:0,       conLai:36000000,tongSoKy:3, soKyConLai:3, ngayBD:'2026-01-01',ghiChu:''},
        {maCT:'CPTT003',noiDung:'Phần mềm kế toán 2025-2026',    boPhan:'Quản lý', tkCP:'642',tongGT:12000000,daPhanBo:6000000, conLai:6000000,tongSoKy:12,soKyConLai:6, ngayBD:'2025-07-01',ghiChu:''},
        {maCT:'CPTT004',noiDung:'Chi phí nghiên cứu thị trường', boPhan:'Bán hàng',tkCP:'641',tongGT:24000000,daPhanBo:8000000, conLai:16000000,tongSoKy:6, soKyConLai:4, ngayBD:'2025-09-01',ghiChu:''},
      ],
    },
    'chi-phi-do-dang': {
      title: 'Chi phí dở dang',
      subtitle: 'Nhập chi phí sản xuất dở dang đầu kỳ',
      cols: ['Mã SP/CT', 'Tên sản phẩm/CT', 'Kho', 'NVL', 'Nhân công', 'SXC', 'Tổng CP'],
      fields: [
        {label:'Mã SP/Công trình', key:'maSP',   type:'text', required:true},
        {label:'Tên SP/CT',        key:'tenSP',  type:'text', required:true},
        {label:'Kho/Bộ phận',      key:'kho',    type:'select', opts:['Phân xưởng 1','Phân xưởng 2','Kho sản xuất','Bộ phận gia công']},
        {label:'CP nguyên vật liệu',key:'cpNVL', type:'number'},
        {label:'CP nhân công',     key:'cpNC',   type:'number'},
        {label:'CP sản xuất chung',key:'cpSXC',  type:'number'},
        {label:'Tổng chi phí',     key:'tongCP', type:'number'},
        {label:'Mức độ hoàn thành',key:'mucDo',  type:'select', opts:['10%','20%','30%','40%','50%','60%','70%','80%','90%']},
        {label:'Ghi chú',          key:'ghiChu', type:'text'},
      ],
      rows: [
        {maSP:'SP001-DD',tenSP:'Thảm nylon 5mm (đang sx)',  kho:'Phân xưởng 1',cpNVL:85000000, cpNC:22000000,cpSXC:18000000,tongCP:125000000,mucDo:'70%',ghiChu:''},
        {maSP:'SP002-DD',tenSP:'Vải tổng hợp (đang dệt)',  kho:'Phân xưởng 2',cpNVL:42000000, cpNC:12000000,cpSXC:9000000, tongCP:63000000, mucDo:'50%',ghiChu:''},
        {maSP:'CT001-DD',tenSP:'Gia công đơn PO.26040',    kho:'Kho sản xuất', cpNVL:108000000,cpNC:35000000,cpSXC:28000000,tongCP:171000000,mucDo:'60%',ghiChu:'Cho Minh Quang'},
      ],
    },
  };

  let currentScreen = null;

  // ============================================================
  // RENDER TRANG CHÍNH — GRID 10 CARD MISA STYLE
  // ============================================================
  function render() {
    return `
    <div class="ob-page">
      <div class="ob-header">
        <div class="ob-title-wrap">
          <div class="ob-icon-header"><i class="fas fa-database"></i></div>
          <div>
            <h2 class="ob-main-title">Nhập số dư ban đầu</h2>
            <p class="ob-main-sub">Khai báo số liệu đầu kỳ để bắt đầu hạch toán kế toán</p>
          </div>
        </div>
        <div class="ob-header-actions">
          <div class="ob-period-badge"><i class="fas fa-calendar-alt"></i> Kỳ kế toán: <b>01/01/2026</b></div>
          <button class="misa-btn-primary" style="margin-left:10px" onclick="navigate('import-excel')">
            <i class="fas fa-file-upload"></i> Import Excel
          </button>
        </div>
      </div>

      <div class="ob-grid">
        ${CARDS.map(card => `
          <div class="ob-card" onclick="OpeningBalanceModule.openScreen('${card.key}')">
            <div class="ob-card-icon-wrap">
              ${card.svgIcon}
            </div>
            <div class="ob-card-label">${card.label}</div>
            <div class="ob-card-arrow"><i class="fas fa-chevron-right"></i></div>
          </div>
        `).join('')}
      </div>

      <div class="ob-notice">
        <i class="fas fa-info-circle"></i>
        <span>Số dư ban đầu cần được nhập <strong>trước khi phát sinh các nghiệp vụ kế toán</strong> trong kỳ. Sau khi hoàn thành, hệ thống sẽ tự động cân đối số liệu.</span>
      </div>
    </div>`;
  }

  // ============================================================
  // MỞ MÀN HÌNH CON
  // ============================================================
  function openScreen(key) {
    currentScreen = key;
    const cfg = SCREENS[key];
    if (!cfg) { if(typeof showToast==='function') showToast('Chức năng đang phát triển...','info'); return; }
    _renderList(key, cfg.rows);
  }

  function _renderList(key, rows) {
    const cfg = SCREENS[key];
    const summaryHtml = cfg.summaryFn ? `<div class="ob-summary">${cfg.summaryFn(cfg.rows)}</div>` : '';

    document.getElementById('pageContent').innerHTML = `
    <div class="page-inner">
      <div class="ob-list-card card">
        <div class="ob-list-head">
          <div class="ob-list-head-left">
            <button class="misa-btn-default ob-back-btn" onclick="renderOpeningBalance()">
              <i class="fas fa-chevron-left"></i> Số dư ban đầu
            </button>
            <div>
              <div class="ob-list-title">${cfg.title}</div>
              <div class="ob-list-sub">${cfg.subtitle}</div>
            </div>
          </div>
          <div class="ob-list-head-right">
            <div class="misa-search">
              <i class="fas fa-search"></i>
              <input placeholder="Tìm kiếm..." oninput="OpeningBalanceModule.searchRows(this.value,'${key}')"/>
            </div>
            <button class="misa-btn-default" onclick="OpeningBalanceModule.exportExcel('${key}')">
              <i class="fas fa-file-excel"></i> Xuất Excel
            </button>
            <button class="misa-btn-primary" onclick="OpeningBalanceModule.openForm('${key}',null)">
              <i class="fas fa-plus"></i> Thêm mới
            </button>
          </div>
        </div>

        ${summaryHtml}

        <div class="table-wrap">
          <table class="data-table ob-table" id="ob-table-${key}">
            <thead><tr>
              <th style="width:40px"><input type="checkbox" onchange="OpeningBalanceModule.checkAll(this,'${key}')"/></th>
              <th style="width:40px">STT</th>
              ${cfg.cols.map(c=>`<th>${c}</th>`).join('')}
              <th style="width:90px;text-align:center">Thao tác</th>
            </tr></thead>
            <tbody id="ob-tbody-${key}">${_buildRows(key, rows)}</tbody>
            ${_buildFooter(key, rows)}
          </table>
        </div>
        <div class="ob-list-footer">
          <span>Tổng cộng: <b id="ob-count-${key}">${rows.length}</b> bản ghi</span>
        </div>
      </div>
    </div>`;
  }

  function _buildRows(key, rows) {
    const cfg = SCREENS[key];
    // showCols: list các field key muốn hiện trong bảng (nếu có), ngược lại map theo index cols=fields
    const colKeys = cfg.showCols || cfg.cols.map((_, ci) => cfg.fields[ci]?.key);
    if (!rows.length) {
      return `<tr><td colspan="${cfg.cols.length+3}" class="ob-empty">
        <i class="fas fa-inbox"></i><br>Chưa có dữ liệu. Nhấn <b>Thêm mới</b> để bắt đầu nhập số dư.
      </td></tr>`;
    }
    return rows.map((row, i) => {
      const cells = cfg.cols.map((col, ci) => {
        const fk = colKeys[ci];
        const val = fk ? (row[fk] ?? '') : '';
        const fieldDef = cfg.fields.find(f => f.key === fk);
        const isNum = typeof val === 'number' || fieldDef?.type === 'number';
        const display = isNum && val !== '' ? `<span class="ob-num">${fmtMoney(val)}</span>` : `<span>${val}</span>`;
        return `<td class="${isNum?'num':''}">${display}</td>`;
      }).join('');
      return `<tr>
        <td><input type="checkbox" class="ob-row-cb"/></td>
        <td class="ob-stt">${i+1}</td>
        ${cells}
        <td class="ob-actions-cell">
          <button class="act-btn" title="Sửa" onclick="OpeningBalanceModule.openForm('${key}',${i})"><i class="fas fa-edit"></i></button>
          <button class="act-btn danger" title="Xóa" onclick="OpeningBalanceModule.deleteRow('${key}',${i})"><i class="fas fa-trash"></i></button>
        </td>
      </tr>`;
    }).join('');
  }

  function _buildFooter(key, rows) {
    const cfg = SCREENS[key];
    const colKeys = cfg.showCols || cfg.cols.map((_, ci) => cfg.fields[ci]?.key);
    const numCols = cfg.fields.filter(f => f.type === 'number');
    if (!numCols.length || !rows.length) return '';
    const cells = cfg.cols.map((col, ci) => {
      const fk = colKeys[ci];
      const fieldDef = cfg.fields.find(f => f.key === fk);
      const isNum = fieldDef?.type === 'number';
      if (isNum && fk) {
        const total = rows.reduce((s,r)=>s+(parseFloat(r[fk])||0),0);
        return `<td class="num ob-footer-total">${fmtMoney(total)}</td>`;
      }
      return `<td class="ob-footer-label">${ci===0?'<b>Tổng cộng</b>':''}</td>`;
    }).join('');
    return `<tfoot><tr><td></td><td></td>${cells}<td></td></tr></tfoot>`;
  }

  function searchRows(q, key) {
    const cfg = SCREENS[key];
    const filtered = q
      ? cfg.rows.filter(r => Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()))
      : cfg.rows;
    const tbody = document.getElementById(`ob-tbody-${key}`);
    if (tbody) tbody.innerHTML = _buildRows(key, filtered);
    const countEl = document.getElementById(`ob-count-${key}`);
    if (countEl) countEl.textContent = filtered.length;
  }

  function checkAll(cb, key) {
    document.querySelectorAll('.ob-row-cb').forEach(el => el.checked = cb.checked);
  }

  function exportExcel(key) {
    if (typeof showToast === 'function') showToast('Đang xuất Excel...', 'info');
  }

  // ============================================================
  // FORM THÊM / SỬA
  // ============================================================
  function openForm(key, idx) {
    const cfg = SCREENS[key];
    const row = idx !== null ? { ...cfg.rows[idx] } : {};
    const isEdit = idx !== null;

    const half = Math.ceil(cfg.fields.length / 2);
    const col1 = cfg.fields.slice(0, half);
    const col2 = cfg.fields.slice(half);

    function buildField(f) {
      const val = row[f.key] ?? '';
      const req = f.required ? '<span class="ob-req">*</span>' : '';
      let input = '';
      if (f.type === 'select') {
        input = `<select class="form-control" id="obf-${f.key}">
          ${(f.opts||[]).map(o=>`<option ${val==o?'selected':''}>${o}</option>`).join('')}
        </select>`;
      } else if (f.type === 'date') {
        input = `<input class="form-control" type="date" id="obf-${f.key}" value="${val}"/>`;
      } else {
        input = `<input class="form-control" type="${f.type==='number'?'number':'text'}"
          id="obf-${f.key}" value="${val}" ${f.type==='number'?'step="any" min="0"':''}
          placeholder="Nhập ${f.label.toLowerCase()}"/>`;
      }
      return `<div class="ob-form-field">
        <label class="form-label">${f.label} ${req}</label>
        ${input}
      </div>`;
    }

    const html = `
      <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
        <div class="modal modal-lg ob-modal">
          <div class="modal-header ob-modal-header">
            <div class="ob-modal-title-wrap">
              <div class="ob-modal-icon"><i class="fas fa-${isEdit?'edit':'plus-circle'}"></i></div>
              <div>
                <h3>${isEdit?'Chỉnh sửa':'Thêm mới'} — ${cfg.title}</h3>
                <p class="ob-modal-sub">${cfg.subtitle}</p>
              </div>
            </div>
            <button class="modal-close" onclick="closeModal()">×</button>
          </div>
          <div class="modal-body ob-form-body">
            <div class="ob-form-grid">
              <div class="ob-form-col">${col1.map(buildField).join('')}</div>
              <div class="ob-form-col">${col2.map(buildField).join('')}</div>
            </div>
          </div>
          <div class="modal-footer ob-modal-footer">
            <button class="btn btn-light" onclick="closeModal()"><i class="fas fa-times"></i> Hủy bỏ</button>
            <button class="btn btn-primary" onclick="OpeningBalanceModule.saveRow('${key}',${idx})">
              <i class="fas fa-save"></i> ${isEdit?'Cập nhật':'Lưu lại'}
            </button>
          </div>
        </div>
      </div>`;

    if (typeof openModal === 'function') openModal(html);
  }

  function saveRow(key, idx) {
    const cfg = SCREENS[key];
    const row = {};
    cfg.fields.forEach(f => {
      const el = document.getElementById(`obf-${f.key}`);
      if (!el) return;
      row[f.key] = f.type === 'number' ? (parseFloat(el.value) || 0) : el.value;
    });
    // auto-compute if needed
    if (cfg.computeRow) cfg.computeRow(row);

    if (idx !== null) cfg.rows[idx] = row;
    else cfg.rows.push(row);

    if (typeof closeModal === 'function') closeModal();
    _renderList(key, cfg.rows);
    if (typeof showToast === 'function') showToast(idx!==null?'Cập nhật thành công!':'Thêm mới thành công!', 'success');
  }

  function deleteRow(key, idx) {
    if (!confirm('Bạn có chắc muốn xóa bản ghi này?')) return;
    SCREENS[key].rows.splice(idx, 1);
    _renderList(key, SCREENS[key].rows);
    if (typeof showToast === 'function') showToast('Đã xóa bản ghi!', 'success');
  }

  // Public helper: cho phép module khác lấy/set rows theo key
  function _getScreenRows(key){ return SCREENS[key] ? SCREENS[key].rows : []; }
  function _setScreenRows(key, rows){ if(SCREENS[key]) SCREENS[key].rows = rows; }

  return { render, openScreen, openForm, saveRow, deleteRow, searchRows, exportExcel, checkAll, _getScreenRows, _setScreenRows };
})();

function renderOpeningBalance() {
  document.getElementById('pageContent').innerHTML = `<div class="page-inner">${OpeningBalanceModule.render()}</div>`;
}
