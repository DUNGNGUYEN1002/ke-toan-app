// ===== MODULE: CÔNG CỤ DỤNG CỤ & CHI PHÍ TRẢ TRƯỚC =====
// Nghiệp vụ: Ghi tăng → Điều chuyển → Phân bổ → Điều chỉnh → Ghi giảm → Kiểm kê
// Công thức phân bổ đúng chuẩn MISA:
//   Mức phân bổ kỳ = Giá trị còn lại / Số kỳ còn lại
//   Giá trị còn lại sau PB = Giá trị còn lại - Mức PB kỳ này
//   TK hạch toán: Nợ TK chi phí / Có TK 242 (CPTT) hoặc TK 153 (CCDC)

var CCDCModule = (function () {

  // ============================================================
  // DỮ LIỆU — lấy từ OpeningBalanceModule nếu có, fallback mẫu
  // ============================================================
  function getCCDCList() {
    if (_ccdcCleared) return [];
    if (typeof OpeningBalanceModule !== 'undefined') {
      var rows = OpeningBalanceModule._getScreenRows('ccdc-dang-su-dung');
      if (rows && rows.length) return JSON.parse(JSON.stringify(rows));
    }
    return [
      {maCCDC:'CC001',tenCCDC:'Máy tính văn phòng HP', boPhan:'Quản lý', tkCP:'642',tkCo:'153',nguyenGia:18000000,tongSoKy:36,daPhB:12,conLai:12000000,ngaySD:'2024-01-01',trangThai:'Đang dùng'},
      {maCCDC:'CC002',tenCCDC:'Bàn ghế văn phòng',    boPhan:'Quản lý', tkCP:'642',tkCo:'153',nguyenGia:6500000, tongSoKy:24,daPhB:6, conLai:4875000, ngaySD:'2024-07-01',trangThai:'Đang dùng'},
      {maCCDC:'CC003',tenCCDC:'Máy cắt vải nhỏ',      boPhan:'Sản xuất',tkCP:'627',tkCo:'153',nguyenGia:8500000, tongSoKy:24,daPhB:18,conLai:2125000, ngaySD:'2023-07-01',trangThai:'Đang dùng'},
      {maCCDC:'CC004',tenCCDC:'Giá kệ kho',            boPhan:'Kho',     tkCP:'627',tkCo:'153',nguyenGia:4200000, tongSoKy:12,daPhB:6, conLai:2100000, ngaySD:'2025-07-01',trangThai:'Đang dùng'},
    ];
  }

  function getCPTTList() {
    if (_cpttCleared) return [];
    if (typeof OpeningBalanceModule !== 'undefined') {
      var rows = OpeningBalanceModule._getScreenRows('chi-phi-tra-truoc');
      if (rows && rows.length) return JSON.parse(JSON.stringify(rows));
    }
    return [
      {maCT:'CPTT001',noiDung:'Bảo hiểm xe tải 2024-2025',    boPhan:'Bán hàng',tkCP:'641',tkCo:'242',tongGT:18000000,daPhanBo:9000000, conLai:9000000, tongSoKy:12,soKyConLai:6, ngayBD:'2025-01-01'},
      {maCT:'CPTT002',noiDung:'Tiền thuê nhà kho Q1/2026',     boPhan:'Sản xuất',tkCP:'627',tkCo:'242',tongGT:36000000,daPhanBo:0,        conLai:36000000,tongSoKy:3, soKyConLai:3, ngayBD:'2026-01-01'},
      {maCT:'CPTT003',noiDung:'Phần mềm kế toán 2025-2026',    boPhan:'Quản lý', tkCP:'642',tkCo:'242',tongGT:12000000,daPhanBo:6000000,  conLai:6000000, tongSoKy:12,soKyConLai:6, ngayBD:'2025-07-01'},
      {maCT:'CPTT004',noiDung:'Chi phí nghiên cứu thị trường', boPhan:'Bán hàng',tkCP:'641',tkCo:'242',tongGT:24000000,daPhanBo:8000000,  conLai:16000000,tongSoKy:6, soKyConLai:4, ngayBD:'2025-09-01'},
    ];
  }

  // Lịch sử phiếu (ghi tăng, phân bổ, ghi giảm...)
  var _phieuList = [];
  // Track whether user has explicitly cleared demo data
  var _ccdcCleared = false;
  var _cpttCleared = false;
  var _kyHienTai = '2026-01';
  var _tab = 'quy-trinh'; // quy-trinh | theo-doi | quan-ly | cptt | bao-cao

  // ============================================================
  // CÔNG THỨC PHÂN BỔ — CHUẨN MISA
  // ============================================================
  function tinhPhanBo(conLai, soKyConLai) {
    if (!soKyConLai || soKyConLai <= 0) return 0;
    // Làm tròn để tránh số lẻ
    return Math.round(conLai / soKyConLai);
  }

  function tinhPhanBoKy(item, ky) {
    // Mức PB mỗi kỳ = Nguyên giá / Tổng số kỳ (đường thẳng, không âm)
    var mucPBKy = item.tongSoKy > 0 ? Math.round(item.nguyenGia / item.tongSoKy) : 0;
    var conLai  = Math.max(0, item.conLai);
    // Kỳ cuối: phân bổ toàn bộ số còn lại
    var soKyConLai = item.tongSoKy - item.daPhB;
    if (soKyConLai <= 1) return conLai;
    return Math.min(mucPBKy, conLai);
  }

  // ============================================================
  // RENDER MAIN
  // ============================================================
  function render() {
    return '<div class="ccdc-page">' + renderTabBar() + '<div id="ccdc-content">' + renderTabContent() + '</div></div>';
  }

  function renderTabBar() {
    var tabs = [
      {key:'quy-trinh', label:'Quy trình',                icon:'fas fa-project-diagram'},
      {key:'theo-doi',  label:'Sổ theo dõi CCDC',         icon:'fas fa-list-alt'},
      {key:'quan-ly',   label:'Quản lý CCDC',              icon:'fas fa-tools'},
      {key:'cptt',      label:'Chi phí trả trước',         icon:'fas fa-file-invoice-dollar'},
      {key:'bao-cao',   label:'Báo cáo',                   icon:'fas fa-chart-bar'},
    ];
    return '<div class="ccdc-tabbar">' +
      tabs.map(function(t) {
        return '<button class="ccdc-tab' + (_tab === t.key ? ' active' : '') + '" onclick="CCDCModule.switchTab(\'' + t.key + '\')">' +
          '<i class="' + t.icon + '"></i> ' + t.label + '</button>';
      }).join('') +
      '<div class="ccdc-tab-right"><span class="ccdc-ky-label"><i class="fas fa-calendar-alt"></i> Kỳ: </span>' +
        '<input type="month" class="ccdc-ky-input" value="' + _kyHienTai + '" onchange="CCDCModule.doiKy(this.value)"/>' +
      '</div>' +
    '</div>';
  }

  function renderTabContent() {
    if (_tab === 'quy-trinh') return renderQuyTrinh();
    if (_tab === 'theo-doi')  return renderTheoDoi();
    if (_tab === 'quan-ly')   return renderQuanLy();
    if (_tab === 'cptt')      return renderCPTT();
    if (_tab === 'bao-cao')   return renderBaoCao();
    return '';
  }

  // ============================================================
  // TAB 1: QUY TRÌNH (như MISA)
  // ============================================================
  function renderQuyTrinh() {
    var ccdc = getCCDCList();
    var cptt = getCPTTList();
    var tongCCDC   = ccdc.length;
    var tongPBThang = ccdc.reduce(function(s,r){ return s + tinhPhanBoKy(r, _kyHienTai); }, 0);
    var tongCPTT   = cptt.reduce(function(s,r){ return s + (r.conLai || 0); }, 0);
    var tongPBCPTT = cptt.filter(function(r){ return (r.soKyConLai||0)>0; })
                         .reduce(function(s,r){ return s + tinhPhanBo(r.conLai, r.soKyConLai); }, 0);

    return '<div class="ccdc-quytrinh">' +

    // Stat cards
    '<div class="ccdc-stat-row">' +
      statCard('fas fa-tools',                'CCDC đang theo dõi',    tongCCDC + ' công cụ',         'green') +
      statCard('fas fa-calendar-check',       'Phân bổ CCDC tháng này', fmt(tongPBThang) + ' đ',      'blue') +
      statCard('fas fa-file-invoice-dollar',  'CP trả trước còn lại',   fmt(tongCPTT) + ' đ',         'orange') +
      statCard('fas fa-calculator',           'Phân bổ CPTT tháng này', fmt(tongPBCPTT) + ' đ',       'purple') +
    '</div>' +

    // Flow diagram
    '<div class="ccdc-flow-wrap">' +
      '<div class="ccdc-flow-title">NGHIỆP VỤ CÔNG CỤ DỤNG CỤ, CHI PHÍ TRẢ TRƯỚC</div>' +
      '<div class="ccdc-flow-body">' +
        // timeline
        '<div class="ccdc-timeline">' +
          flowNode('fas fa-plus-circle','Ghi tăng','ghi-tang','green',true) +
          '<div class="ccdc-flow-line"></div>' +
          '<div class="ccdc-flow-branch">' +
            '<div class="ccdc-branch-top">' +
              flowNode('fas fa-exchange-alt','Điều chuyển','dieu-chuyen','green',false) +
              flowNode('fas fa-share-alt','Phân bổ','phan-bo','green',false) +
            '</div>' +
            '<div class="ccdc-branch-mid"><div class="ccdc-branch-line"></div></div>' +
            '<div class="ccdc-branch-bot">' +
              flowNode('fas fa-edit','Điều chỉnh','dieu-chinh','green',false) +
              flowNode('fas fa-minus-circle','Ghi giảm','ghi-giam','green',false) +
              flowNode('fas fa-clipboard-check','Kiểm kê','kiem-ke','green',false) +
            '</div>' +
          '</div>' +
        '</div>' +

        // Quick actions
        '<div class="ccdc-quick-actions">' +
          quickBtn('fas fa-plus','Ghi tăng CCDC','ghi-tang','green') +
          quickBtn('fas fa-share-alt','Phân bổ CCDC kỳ này','phan-bo-ccdc','blue') +
          quickBtn('fas fa-file-invoice-dollar','Phân bổ CP trả trước','phan-bo-cptt','orange') +
          quickBtn('fas fa-minus-circle','Ghi giảm CCDC','ghi-giam','red') +
        '</div>' +
      '</div>' +

      // Báo cáo nhanh bên phải
      '<div class="ccdc-flow-reports">' +
        '<div class="ccdc-report-title">BÁO CÁO</div>' +
        reportLink('Bảng tính phân bổ chi phí trả trước') +
        reportLink('Bảng tính phân bổ công cụ dụng cụ') +
        reportLink('Bảng tính phân bổ CCDC theo năm') +
        reportLink('Báo cáo chi tiết giảm CCDC') +
        reportLink('Đối chiếu sổ theo dõi CCDC và sổ cái') +
        '<a class="ccdc-report-all" onclick="CCDCModule.switchTab(\'bao-cao\')">Tất cả báo cáo →</a>' +
      '</div>' +
    '</div>' +

    // Loại CCDC & Cơ cấu tổ chức shortcuts
    '<div class="ccdc-shortcut-row">' +
      shortcutCard('fas fa-sitemap','Cơ cấu tổ chức','Bo phan su dung CCDC') +
      shortcutCard('fas fa-tags','Loại công cụ dụng cụ','Phan loai CCDC theo nhom') +
      shortcutCard('fas fa-cog','Tùy chọn','Cai dat phuong phap phan bo') +
    '</div>' +

    '</div>';
  }

  function statCard(icon, label, val, color) {
    return '<div class="ccdc-stat-card ccdc-stat-' + color + '">' +
      '<div class="ccdc-stat-icon"><i class="' + icon + '"></i></div>' +
      '<div><div class="ccdc-stat-label">' + label + '</div>' +
      '<div class="ccdc-stat-val">' + val + '</div></div>' +
    '</div>';
  }

  function flowNode(icon, label, key, color, isStart) {
    return '<div class="ccdc-flow-node' + (isStart?' ccdc-flow-start':'') + '" onclick="CCDCModule.openNghiepVu(\'' + key + '\')">' +
      '<div class="ccdc-node-icon ccdc-node-' + color + '"><i class="' + icon + '"></i></div>' +
      '<div class="ccdc-node-label">' + label + '</div>' +
    '</div>';
  }

  function quickBtn(icon, label, key, color) {
    return '<button class="ccdc-quick-btn ccdc-btn-' + color + '" onclick="CCDCModule.openNghiepVu(\'' + key + '\')">' +
      '<i class="' + icon + '"></i> ' + label + '</button>';
  }

  function reportLink(label) {
    return '<div class="ccdc-report-link"><span class="ccdc-report-dot"></span>' + label + '</div>';
  }

  function shortcutCard(icon, title, desc) {
    return '<div class="ccdc-shortcut-card"><i class="' + icon + '"></i><div class="ccdc-shortcut-title">' + title + '</div><div class="ccdc-shortcut-desc">' + desc + '</div></div>';
  }

  // ============================================================
  // TAB 2: SỔ THEO DÕI CCDC
  // ============================================================
  function renderTheoDoi() {
    var ccdc = getCCDCList();
    var rows = ccdc.map(function(r, i) {
      var mucPBKy  = tinhPhanBoKy(r, _kyHienTai);
      var conLaiSau = Math.max(0, (r.conLai || 0) - mucPBKy);
      var soKyCL   = Math.max(0, (r.tongSoKy||0) - (r.daPhB||0));
      var pct      = r.tongSoKy > 0 ? Math.round((r.daPhB||0)/r.tongSoKy*100) : 0;
      return '<tr>' +
        '<td><input type="checkbox" class="ccdc-row-cb"/></td>' +
        '<td class="ob-stt">' + (i+1) + '</td>' +
        '<td><b>' + r.maCCDC + '</b></td>' +
        '<td>' + r.tenCCDC + '</td>' +
        '<td><span class="ccdc-bp-badge">' + (r.boPhan||'') + '</span></td>' +
        '<td class="num">' + fmt(r.nguyenGia) + '</td>' +
        '<td class="num ccdc-pb-cell">' + fmt(r.conLai) + '</td>' +
        '<td><div class="ccdc-progress-wrap"><div class="ccdc-progress-bar" style="width:' + pct + '%"></div></div>' +
           '<span class="ccdc-progress-text">' + (r.daPhB||0) + '/' + (r.tongSoKy||0) + ' kỳ</span></td>' +
        '<td class="num ccdc-highlight">' + fmt(mucPBKy) + '</td>' +
        '<td class="num">' + fmt(conLaiSau) + '</td>' +
        '<td class="num">' + soKyCL + '</td>' +
        '<td>' + (r.tkCP||'') + ' / ' + (r.tkCo||'153') + '</td>' +
        '<td><span class="ccdc-status-badge ' + (r.trangThai==='Đã ghi giảm'?'done':'active') + '">' + (r.trangThai||'Đang dùng') + '</span></td>' +
        '<td class="ob-actions-cell">' +
          '<button class="act-btn" title="Xem" onclick="CCDCModule.xemChiTiet(' + i + ',\'ccdc\')"><i class="fas fa-eye"></i></button>' +
          '<button class="act-btn" title="Phân bổ ngay" onclick="CCDCModule.phanBoMotCai(' + i + ')"><i class="fas fa-share-alt"></i></button>' +
        '</td>' +
      '</tr>';
    }).join('');

    var tongPB = ccdc.reduce(function(s,r){ return s + tinhPhanBoKy(r,_kyHienTai); },0);
    var tongCL = ccdc.reduce(function(s,r){ return s + (r.conLai||0); },0);

    return '<div class="ccdc-panel">' +
      '<div class="ccdc-panel-head">' +
        '<div class="ccdc-panel-title"><i class="fas fa-list-alt"></i> Sổ theo dõi công cụ dụng cụ — Kỳ ' + _kyHienTai + '</div>' +
        '<div style="display:flex;gap:8px">' +
          '<button class="misa-btn-default" onclick="CCDCModule.xoaTatCaDemo(\'ccdc\')" style="color:#e74c3c;border-color:#e74c3c" title="Xóa toàn bộ dữ liệu demo"><i class="fas fa-trash"></i> Xóa demo</button>' +
          '<button class="misa-btn-default" onclick="CCDCModule.openNghiepVu(\'ghi-tang\')"><i class="fas fa-plus"></i> Ghi tăng</button>' +
          '<button class="misa-btn-primary" onclick="CCDCModule.phanBoTatCa()"><i class="fas fa-share-alt"></i> Phân bổ tất cả kỳ này</button>' +
        '</div>' +
      '</div>' +
      '<div class="ccdc-summary-bar">' +
        '<span>Phân bổ kỳ <b>' + _kyHienTai + '</b>: <b class="color-blue">' + fmt(tongPB) + ' đ</b></span>' +
        '<span>Giá trị còn lại: <b class="color-blue">' + fmt(tongCL) + ' đ</b></span>' +
        '<span>Tổng CCDC: <b>' + ccdc.length + '</b></span>' +
      '</div>' +
      '<div class="table-wrap"><table class="data-table ob-table">' +
        '<thead><tr>' +
          '<th style="width:36px"><input type="checkbox"/></th>' +
          '<th style="width:36px">STT</th>' +
          '<th>Mã CCDC</th><th>Tên công cụ</th><th>Bộ phận</th>' +
          '<th>Nguyên giá</th><th>Giá trị CL</th><th>Tiến độ PB</th>' +
          '<th class="ccdc-col-highlight">PB kỳ ' + _kyHienTai + '</th>' +
          '<th>CL sau PB</th><th>Kỳ còn lại</th><th>TK Nợ/Có</th><th>Trạng thái</th><th>Thao tác</th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
        '<tfoot><tr>' +
          '<td colspan="5" style="font-weight:700;padding:10px 14px">Tổng cộng</td>' +
          '<td class="num" style="font-weight:700">' + fmt(ccdc.reduce(function(s,r){return s+(r.nguyenGia||0);},0)) + '</td>' +
          '<td class="num" style="font-weight:700">' + fmt(tongCL) + '</td>' +
          '<td></td>' +
          '<td class="num ccdc-highlight" style="font-weight:700">' + fmt(tongPB) + '</td>' +
          '<td class="num" style="font-weight:700">' + fmt(tongCL - tongPB) + '</td>' +
          '<td colspan="4"></td>' +
        '</tr></tfoot>' +
      '</table></div>' +
    '</div>';
  }

  // ============================================================
  // TAB 3: QUẢN LÝ CCDC (Ghi tăng / Ghi giảm / Điều chuyển)
  // ============================================================
  function renderQuanLy() {
    var phieus = _phieuList.filter(function(p){ return p.loai !== 'cptt'; });
    var rows = phieus.length ? phieus.map(function(p, i) {
      return '<tr>' +
        '<td><input type="checkbox"/></td>' +
        '<td class="ob-stt">' + (i+1) + '</td>' +
        '<td><b>' + p.soPhieu + '</b></td>' +
        '<td>' + typeBadge(p.loai) + '</td>' +
        '<td>' + p.ngay + '</td>' +
        '<td>' + p.maCCDC + '</td>' +
        '<td>' + (p.tenCCDC||'') + '</td>' +
        '<td class="num">' + fmt(p.soTien||0) + '</td>' +
        '<td>' + (p.dienGiai||'') + '</td>' +
        '<td class="ob-actions-cell">' +
          '<button class="act-btn" onclick="CCDCModule.xemPhieu(' + i + ')"><i class="fas fa-eye"></i></button>' +
          '<button class="act-btn danger" onclick="CCDCModule.xoaPhieu(' + i + ')"><i class="fas fa-trash"></i></button>' +
        '</td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="10" class="ob-empty"><i class="fas fa-inbox"></i><br>Chưa có phiếu nào. Nhấn <b>Ghi tăng</b> để bắt đầu.</td></tr>';

    return '<div class="ccdc-panel">' +
      '<div class="ccdc-panel-head">' +
        '<div class="ccdc-panel-title"><i class="fas fa-tools"></i> Quản lý công cụ dụng cụ</div>' +
        '<div style="display:flex;gap:8px">' +
          '<button class="misa-btn-default" onclick="CCDCModule.openNghiepVu(\'ghi-tang\')"><i class="fas fa-plus"></i> Ghi tăng</button>' +
          '<button class="misa-btn-default" onclick="CCDCModule.openNghiepVu(\'dieu-chuyen\')"><i class="fas fa-exchange-alt"></i> Điều chuyển</button>' +
          '<button class="misa-btn-default" onclick="CCDCModule.openNghiepVu(\'ghi-giam\')"><i class="fas fa-minus-circle"></i> Ghi giảm</button>' +
        '</div>' +
      '</div>' +
      '<div class="table-wrap"><table class="data-table ob-table">' +
        '<thead><tr><th style="width:36px"><input type="checkbox"/></th><th style="width:36px">STT</th>' +
          '<th>Số phiếu</th><th>Loại</th><th>Ngày</th><th>Mã CCDC</th><th>Tên CCDC</th><th>Số tiền</th><th>Diễn giải</th><th>Thao tác</th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>' +
    '</div>';
  }

  function typeBadge(loai) {
    var map = {
      'ghi-tang':   ['green','Ghi tăng'],
      'ghi-giam':   ['red','Ghi giảm'],
      'dieu-chuyen':['blue','Điều chuyển'],
      'phan-bo':    ['orange','Phân bổ'],
      'dieu-chinh': ['purple','Điều chỉnh'],
      'kiem-ke':    ['gray','Kiểm kê'],
    };
    var v = map[loai] || ['gray', loai];
    return '<span class="ccdc-type-badge ccdc-type-' + v[0] + '">' + v[1] + '</span>';
  }

  // ============================================================
  // TAB 4: CHI PHÍ TRẢ TRƯỚC
  // ============================================================
  function renderCPTT() {
    var cptt = getCPTTList();
    var rows = cptt.map(function(r, i) {
      var soKyCL   = r.soKyConLai || (r.tongSoKy - Math.round(r.daPhanBo / (r.tongGT / r.tongSoKy || 1)));
      var mucPBKy  = r.soKyConLai > 0 ? Math.round(r.conLai / r.soKyConLai) : 0;
      var conLaiSau = Math.max(0, r.conLai - mucPBKy);
      var pct = r.tongSoKy > 0 ? Math.round(r.daPhanBo / r.tongGT * 100) : 0;
      var isDone = r.conLai <= 0 || r.soKyConLai <= 0;
      return '<tr class="' + (isDone ? 'ccdc-done-row' : '') + '">' +
        '<td><input type="checkbox"/></td>' +
        '<td class="ob-stt">' + (i+1) + '</td>' +
        '<td><b>' + r.maCT + '</b></td>' +
        '<td>' + r.noiDung + '</td>' +
        '<td><span class="ccdc-bp-badge">' + (r.boPhan||'') + '</span></td>' +
        '<td>' + (r.tkCP||'') + ' / ' + (r.tkCo||'242') + '</td>' +
        '<td class="num">' + fmt(r.tongGT) + '</td>' +
        '<td class="num">' + fmt(r.daPhanBo) + '</td>' +
        '<td class="num ccdc-pb-cell">' + fmt(r.conLai) + '</td>' +
        '<td><div class="ccdc-progress-wrap"><div class="ccdc-progress-bar ' + (isDone?'done':'') + '" style="width:' + Math.min(100,pct) + '%"></div></div>' +
           '<span class="ccdc-progress-text">' + pct + '%</span></td>' +
        '<td class="num ccdc-highlight">' + (isDone ? '<span style="color:#6b7a8d">—</span>' : fmt(mucPBKy)) + '</td>' +
        '<td class="num">' + (isDone ? '<span style="color:#6b7a8d">—</span>' : fmt(conLaiSau)) + '</td>' +
        '<td>' + (r.soKyConLai||0) + '</td>' +
        '<td>' + (isDone ? '<span class="ccdc-status-badge done">Đã PB hết</span>' : '<span class="ccdc-status-badge active">Đang PB</span>') + '</td>' +
        '<td class="ob-actions-cell">' +
          '<button class="act-btn" title="Phân bổ kỳ này" ' + (isDone?'disabled':'onclick="CCDCModule.phanBoCPTTMotCai(' + i + ')"') + '><i class="fas fa-share-alt"></i></button>' +
        '</td>' +
      '</tr>';
    }).join('');

    var tongPB   = cptt.filter(function(r){return r.soKyConLai>0;}).reduce(function(s,r){return s+Math.round(r.conLai/r.soKyConLai);},0);
    var tongCL   = cptt.reduce(function(s,r){return s+(r.conLai||0);},0);
    var tongTong = cptt.reduce(function(s,r){return s+(r.tongGT||0);},0);

    return '<div class="ccdc-panel">' +
      '<div class="ccdc-panel-head">' +
        '<div class="ccdc-panel-title"><i class="fas fa-file-invoice-dollar"></i> Chi phí trả trước — Kỳ ' + _kyHienTai + '</div>' +
        '<div style="display:flex;gap:8px">' +
          '<button class="misa-btn-default" onclick="CCDCModule.xoaTatCaDemo(\'cptt\')" style="color:#e74c3c;border-color:#e74c3c" title="Xóa toàn bộ dữ liệu demo"><i class="fas fa-trash"></i> Xóa demo</button>' +
          '<button class="misa-btn-default" onclick="CCDCModule.ghiTangCPTT()"><i class="fas fa-plus"></i> Ghi tăng CPTT</button>' +
          '<button class="misa-btn-primary" onclick="CCDCModule.phanBoTatCaCPTT()"><i class="fas fa-share-alt"></i> Phân bổ tất cả kỳ này</button>' +
        '</div>' +
      '</div>' +
      '<div class="ccdc-summary-bar">' +
        '<span>Tổng CPTT: <b>' + fmt(tongTong) + ' đ</b></span>' +
        '<span>Còn lại chưa PB: <b class="color-blue">' + fmt(tongCL) + ' đ</b></span>' +
        '<span>PB kỳ <b>' + _kyHienTai + '</b>: <b class="color-blue">' + fmt(tongPB) + ' đ</b></span>' +
      '</div>' +
      '<div class="table-wrap"><table class="data-table ob-table">' +
        '<thead><tr><th style="width:36px"><input type="checkbox"/></th><th style="width:36px">STT</th>' +
          '<th>Mã CT</th><th>Nội dung</th><th>Bộ phận</th><th>TK Nợ/Có</th>' +
          '<th>Tổng GT</th><th>Đã PB</th><th>Còn lại</th><th>Tiến độ</th>' +
          '<th class="ccdc-col-highlight">PB kỳ này</th><th>CL sau PB</th><th>Kỳ còn lại</th><th>Trạng thái</th><th>Thao tác</th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
        '<tfoot><tr>' +
          '<td colspan="6" style="font-weight:700;padding:10px 14px">Tổng cộng</td>' +
          '<td class="num" style="font-weight:700">' + fmt(tongTong) + '</td>' +
          '<td class="num" style="font-weight:700">' + fmt(cptt.reduce(function(s,r){return s+(r.daPhanBo||0);},0)) + '</td>' +
          '<td class="num" style="font-weight:700">' + fmt(tongCL) + '</td>' +
          '<td></td>' +
          '<td class="num ccdc-highlight" style="font-weight:700">' + fmt(tongPB) + '</td>' +
          '<td class="num" style="font-weight:700">' + fmt(tongCL - tongPB) + '</td>' +
          '<td colspan="3"></td>' +
        '</tr></tfoot>' +
      '</table></div>' +
    '</div>';
  }

  // ============================================================
  // TAB 5: BÁO CÁO
  // ============================================================
  function renderBaoCao() {
    var ccdc = getCCDCList();
    var cptt = getCPTTList();

    // Bảng phân bổ CCDC chi tiết
    var ccdcRows = ccdc.map(function(r) {
      var mucPB = tinhPhanBoKy(r, _kyHienTai);
      var clSau = Math.max(0, r.conLai - mucPB);
      return '<tr>' +
        '<td><b>' + r.maCCDC + '</b></td><td>' + r.tenCCDC + '</td>' +
        '<td>' + (r.boPhan||'') + '</td>' +
        '<td class="num">' + fmt(r.nguyenGia) + '</td>' +
        '<td class="num">' + fmt(r.conLai) + '</td>' +
        '<td class="num ccdc-highlight">' + fmt(mucPB) + '</td>' +
        '<td class="num">' + fmt(clSau) + '</td>' +
        '<td>' + (r.tkCP||'') + '</td><td>153</td>' +
      '</tr>';
    }).join('');

    // Bảng phân bổ CPTT chi tiết
    var cpttRows = cptt.map(function(r) {
      var mucPB = r.soKyConLai > 0 ? Math.round(r.conLai / r.soKyConLai) : 0;
      var clSau = Math.max(0, r.conLai - mucPB);
      return '<tr>' +
        '<td><b>' + r.maCT + '</b></td><td>' + r.noiDung + '</td>' +
        '<td>' + (r.boPhan||'') + '</td>' +
        '<td class="num">' + fmt(r.tongGT) + '</td>' +
        '<td class="num">' + fmt(r.conLai) + '</td>' +
        '<td class="num ccdc-highlight">' + fmt(mucPB) + '</td>' +
        '<td class="num">' + fmt(clSau) + '</td>' +
        '<td>' + (r.tkCP||'') + '</td><td>242</td>' +
      '</tr>';
    }).join('');

    var tongPBCCDC = ccdc.reduce(function(s,r){return s+tinhPhanBoKy(r,_kyHienTai);},0);
    var tongPBCPTT = cptt.filter(function(r){return r.soKyConLai>0;}).reduce(function(s,r){return s+Math.round(r.conLai/r.soKyConLai);},0);

    return '<div class="ccdc-panel">' +
      '<div class="ccdc-panel-head">' +
        '<div class="ccdc-panel-title"><i class="fas fa-chart-bar"></i> Bảng tính phân bổ — Kỳ ' + _kyHienTai + '</div>' +
        '<button class="misa-btn-default" onclick="CCDCModule.inBaoCao()"><i class="fas fa-print"></i> In báo cáo</button>' +
      '</div>' +

      // Bảng CCDC
      '<div class="ccdc-report-section">' +
        '<div class="ccdc-report-section-title"><i class="fas fa-tools"></i> BẢNG TÍNH PHÂN BỔ CÔNG CỤ DỤNG CỤ</div>' +
        '<div class="table-wrap"><table class="data-table ob-table">' +
          '<thead><tr><th>Mã CCDC</th><th>Tên công cụ</th><th>Bộ phận</th>' +
            '<th>Nguyên giá</th><th>Giá trị CL</th><th class="ccdc-col-highlight">Phân bổ kỳ ' + _kyHienTai + '</th><th>CL sau PB</th>' +
            '<th>TK Nợ</th><th>TK Có</th></tr></thead>' +
          '<tbody>' + ccdcRows + '</tbody>' +
          '<tfoot><tr><td colspan="5" style="font-weight:700;padding:8px 14px">Tổng phân bổ CCDC</td>' +
            '<td class="num ccdc-highlight" style="font-weight:700">' + fmt(tongPBCCDC) + '</td>' +
            '<td colspan="3"></td></tr></tfoot>' +
        '</table></div>' +
        '<div class="ccdc-entry-note"><b>Bút toán:</b> Nợ TK chi phí (627/641/642) / Có TK 153 — Số tiền: <b>' + fmt(tongPBCCDC) + ' đ</b></div>' +
      '</div>' +

      // Bảng CPTT
      '<div class="ccdc-report-section">' +
        '<div class="ccdc-report-section-title"><i class="fas fa-file-invoice-dollar"></i> BẢNG TÍNH PHÂN BỔ CHI PHÍ TRẢ TRƯỚC</div>' +
        '<div class="table-wrap"><table class="data-table ob-table">' +
          '<thead><tr><th>Mã CT</th><th>Nội dung</th><th>Bộ phận</th>' +
            '<th>Tổng GT</th><th>Còn lại</th><th class="ccdc-col-highlight">Phân bổ kỳ ' + _kyHienTai + '</th><th>CL sau PB</th>' +
            '<th>TK Nợ</th><th>TK Có</th></tr></thead>' +
          '<tbody>' + cpttRows + '</tbody>' +
          '<tfoot><tr><td colspan="5" style="font-weight:700;padding:8px 14px">Tổng phân bổ CPTT</td>' +
            '<td class="num ccdc-highlight" style="font-weight:700">' + fmt(tongPBCPTT) + '</td>' +
            '<td colspan="3"></td></tr></tfoot>' +
        '</table></div>' +
        '<div class="ccdc-entry-note"><b>Bút toán:</b> Nợ TK chi phí (627/641/642) / Có TK 242 — Số tiền: <b>' + fmt(tongPBCPTT) + ' đ</b></div>' +
      '</div>' +

      // Tổng hợp bút toán
      '<div class="ccdc-entry-summary">' +
        '<div class="ccdc-entry-sum-title"><i class="fas fa-book"></i> Tổng hợp bút toán phân bổ kỳ ' + _kyHienTai + '</div>' +
        '<table class="data-table">' +
          '<thead><tr><th>Nội dung</th><th>TK Nợ</th><th>TK Có</th><th>Số tiền</th></tr></thead>' +
          '<tbody>' +
            entryRow('Phân bổ CCDC bộ phận Sản xuất', '627', '153', ccdc.filter(function(r){return r.boPhan==='Sản xuất';}).reduce(function(s,r){return s+tinhPhanBoKy(r,_kyHienTai);},0)) +
            entryRow('Phân bổ CCDC bộ phận Bán hàng', '641', '153', ccdc.filter(function(r){return r.boPhan==='Bán hàng';}).reduce(function(s,r){return s+tinhPhanBoKy(r,_kyHienTai);},0)) +
            entryRow('Phân bổ CCDC bộ phận Quản lý',  '642', '153', ccdc.filter(function(r){return r.boPhan==='Quản lý'||r.boPhan==='Kho';}).reduce(function(s,r){return s+tinhPhanBoKy(r,_kyHienTai);},0)) +
            entryRow('Phân bổ CPTT bộ phận Sản xuất', '627', '242', cptt.filter(function(r){return r.boPhan==='Sản xuất'&&r.soKyConLai>0;}).reduce(function(s,r){return s+Math.round(r.conLai/r.soKyConLai);},0)) +
            entryRow('Phân bổ CPTT bộ phận Bán hàng', '641', '242', cptt.filter(function(r){return r.boPhan==='Bán hàng'&&r.soKyConLai>0;}).reduce(function(s,r){return s+Math.round(r.conLai/r.soKyConLai);},0)) +
            entryRow('Phân bổ CPTT bộ phận Quản lý',  '642', '242', cptt.filter(function(r){return r.boPhan==='Quản lý'&&r.soKyConLai>0;}).reduce(function(s,r){return s+Math.round(r.conLai/r.soKyConLai);},0)) +
          '</tbody>' +
          '<tfoot><tr><td colspan="3" style="font-weight:700;padding:8px 14px">TỔNG CỘNG</td>' +
            '<td class="num" style="font-weight:700;color:#1e5fa8">' + fmt(tongPBCCDC + tongPBCPTT) + ' đ</td></tr></tfoot>' +
        '</table>' +
      '</div>' +

    '</div>';
  }

  function entryRow(nd, tkNo, tkCo, sotien) {
    if (!sotien) return '';
    return '<tr><td>' + nd + '</td><td>' + tkNo + '</td><td>' + tkCo + '</td><td class="num">' + fmt(sotien) + '</td></tr>';
  }

  // ============================================================
  // FORM NGHIỆP VỤ
  // ============================================================
  function openNghiepVu(key) {
    var forms = {
      'ghi-tang':    formGhiTang,
      'ghi-giam':    formGhiGiam,
      'dieu-chuyen': formDieuChuyen,
      'phan-bo-ccdc':function(){ phanBoTatCa(); },
      'phan-bo-cptt':function(){ phanBoTatCaCPTT(); },
      'dieu-chinh':  formDieuChinh,
      'kiem-ke':     formKiemKe,
    };
    if (forms[key]) forms[key]();
  }

  function soPhieuMoi(prefix) {
    var n = _phieuList.filter(function(p){return p.soPhieu.indexOf(prefix)===0;}).length + 1;
    return prefix + ('000'+n).slice(-3);
  }

  function showModal(html) {
    if (typeof openModal === 'function') { openModal(html); return; }
    var d = document.createElement('div'); d.innerHTML = html;
    document.body.appendChild(d.firstChild);
  }

  // Tab state cho form ghi tăng
  var _gtTab = 'don-vi';

  function formGhiTang() {
    var soP = soPhieuMoi('GTCC');
    var today = new Date().toISOString().slice(0,10);
    _gtTab = 'don-vi';
    _showGhiTangModal(soP, today);
  }

  function _showGhiTangModal(soP, today) {
    var overlay = document.createElement('div');
    overlay.id = 'gt-overlay';
    overlay.className = 'modal-overlay';
    overlay.innerHTML = _buildGhiTangHTML(soP, today);
    // Remove old if exists
    var old = document.getElementById('gt-overlay');
    if (old) old.remove();
    document.body.appendChild(overlay);
    // Init auto-calc
    setTimeout(function() { CCDCModule.gtCalc(); }, 50);
  }

  function _buildGhiTangHTML(soP, today) {
    return '<div class="gt-modal">' +
      // Header
      '<div class="gt-header">' +
        '<div class="gt-header-left">' +
          '<i class="fas fa-plus-circle" style="color:#27ae60;font-size:18px"></i>' +
          '<div>' +
            '<div class="gt-title">Ghi tăng công cụ dụng cụ <span class="gt-so-phieu" id="gt-title-so">' + soP + '</span></div>' +
            '<div class="gt-subtitle">Hạch toán: Nợ TK 153 / Có TK 242 (chờ phân bổ)</div>' +
          '</div>' +
        '</div>' +
        '<div class="gt-header-actions">' +
          '<button class="gt-btn-outline" onclick="CCDCModule.gtLayTuChungTu()"><i class="fas fa-file-import"></i> Lấy CCDC từ chứng từ xuất kho/mua hàng</button>' +
          '<button class="modal-close gt-close-btn" onclick="document.getElementById(&quot;gt-overlay&quot;).remove()">×</button>' +
        '</div>' +
      '</div>' +

      // Phần trên: các field header
      '<div class="gt-body">' +
        '<div class="gt-fields-row">' +
          // Cột 1
          '<div class="gt-field-group">' +
            gtField('Số CT ghi tăng','gt-so-ct',soP,'text',true) +
            gtField('Mã CCDC','gt-ma-ccdc','','text',true,'onchange="CCDCModule.gtCalc()"') +
            gtField('Tên CCDC','gt-ten-ccdc','','text',true) +
            gtField('Loại CCDC','gt-loai-ccdc','','select',false,'',['Dụng cụ văn phòng','Máy móc nhỏ','Thiết bị sản xuất','Công cụ kho','Khác']) +
          '</div>' +
          // Cột 2
          '<div class="gt-field-group">' +
            gtField('Ngày ghi tăng','gt-ngay',today,'date',true) +
            gtField('Nhóm CCDC','gt-nhom-ccdc','','select',false,'',['Dụng cụ văn phòng','Nhóm sản xuất','Nhóm kho']) +
            gtField('Lý do ghi tăng','gt-ly-do','Mua sắm mới','text') +
            gtField('Đơn vị tính','gt-dvt','cái','text') +
          '</div>' +
          // Cột 3
          '<div class="gt-field-group">' +
            gtField('Số kỳ phân bổ','gt-so-ky','12','number',true,'onchange="CCDCModule.gtCalc()"') +
            gtField('Số tiền PB hàng kỳ','gt-tien-pb-ky','0','number',false,'readonly') +
            gtField('TK chờ phân bổ','gt-tk-cho-pb','242','select',false,'',['242','153','335']) +
            '<label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;margin-top:6px">' +
              '<input type="checkbox" id="gt-ngung-pb"/> <span>Ngừng phân bổ</span>' +
            '</label>' +
          '</div>' +
          // Cột 4: số lượng, đơn giá, thành tiền
          '<div class="gt-field-group">' +
            gtField('Số lượng','gt-so-luong','1','number',false,'onchange="CCDCModule.gtCalc()"') +
            gtField('Đơn giá','gt-don-gia','0','number',false,'onchange="CCDCModule.gtCalc()"') +
            gtField('Thành tiền','gt-thanh-tien','0','number',false,'readonly') +
          '</div>' +
        '</div>' +

        // 4 Tab con
        '<div class="gt-tabs">' +
          '<button class="gt-tab active" id="gt-tab-btn-don-vi" data-tab="don-vi" onclick="CCDCModule.gtSwitchTab(this.dataset.tab)">Đơn vị sử dụng</button>' +
          '<button class="gt-tab" id="gt-tab-btn-thiet-lap" data-tab="thiet-lap" onclick="CCDCModule.gtSwitchTab(this.dataset.tab)">Thiết lập phân bổ</button>' +
          '<button class="gt-tab" id="gt-tab-btn-mo-ta" data-tab="mo-ta" onclick="CCDCModule.gtSwitchTab(this.dataset.tab)">Mô tả chi tiết</button>' +
          '<button class="gt-tab" id="gt-tab-btn-nguon-goc" data-tab="nguon-goc" onclick="CCDCModule.gtSwitchTab(this.dataset.tab)">Nguồn gốc hình thành</button>' +
        '</div>' +
        '<div id="gt-tab-content">' + _buildGtTabContent('don-vi') + '</div>' +
      '</div>' +

      // Footer
      '<div class="gt-footer">' +
        '<button class="btn btn-light" onclick="document.getElementById(&quot;gt-overlay&quot;).remove()"><i class="fas fa-times"></i> Hủy</button>' +
        '<button class="btn btn-primary" onclick="CCDCModule.luuGhiTang()"><i class="fas fa-save"></i> Ghi tăng</button>' +
      '</div>' +
    '</div>';
  }

  function _buildGtTabContent(tab) {
    if (tab === 'don-vi') {
      return '<div class="gt-tab-pane">' +
        '<table class="gt-inner-table">' +
          '<thead><tr><th style="width:40px">#</th><th>Mã đơn vị</th><th>Tên đơn vị sử dụng</th><th>Số lượng</th><th style="width:80px"></th></tr></thead>' +
          '<tbody id="gt-don-vi-body">' +
            '<tr>' +
              '<td>1</td>' +
              '<td><select class="gt-inner-select" onchange="CCDCModule.gtFillBoPhan(this)">' +
                '<option value="">-- Chọn --</option>' +
                '<option value="SX">Phân xưởng sản xuất</option>' +
                '<option value="BH">Phòng bán hàng</option>' +
                '<option value="QL">Phòng quản lý</option>' +
                '<option value="KHO">Kho</option>' +
              '</select></td>' +
              '<td><input class="gt-inner-input" id="gt-bp-ten-0" type="text" placeholder="Tên đơn vị"/></td>' +
              '<td><input class="gt-inner-input" type="number" value="1" min="1"/></td>' +
              '<td><button class="act-btn danger" onclick="this.parentNode.parentNode.remove()"><i class="fas fa-times"></i></button></td>' +
            '</tr>' +
          '</tbody>' +
        '</table>' +
        '<button class="gt-add-row-btn" onclick="CCDCModule.gtAddDonVi()"><i class="fas fa-plus"></i> Thêm dòng</button>' +
        '<button class="gt-add-row-btn" onclick="CCDCModule.gtXoaHetDonVi()"><i class="fas fa-trash"></i> Xóa hết dòng</button>' +
      '</div>';
    }
    if (tab === 'thiet-lap') {
      return '<div class="gt-tab-pane">' +
        '<div class="gt-formula-hint"><i class="fas fa-info-circle"></i> Thiết lập đối tượng nhận phân bổ và tỷ lệ (%). Tổng tỷ lệ phải = 100%.</div>' +
        '<table class="gt-inner-table">' +
          '<thead><tr>' +
            '<th style="width:36px">#</th>' +
            '<th>Đối tượng phân bổ</th>' +
            '<th>Tên đối tượng PB</th>' +
            '<th>Tỷ lệ PB (%)</th>' +
            '<th>TK Chi phí</th>' +
            '<th>Khoản mục CP</th>' +
            '<th>Mã thống kê</th>' +
            '<th style="width:50px"></th>' +
          '</tr></thead>' +
          '<tbody id="gt-thiet-lap-body">' +
            _gtThietLapRow(1,'','','100','627','','') +
          '</tbody>' +
        '</table>' +
        '<div style="display:flex;gap:8px;margin-top:8px">' +
          '<button class="gt-add-row-btn" onclick="CCDCModule.gtAddThietLap()"><i class="fas fa-plus"></i> Thêm dòng</button>' +
          '<button class="gt-add-row-btn" onclick="CCDCModule.gtXoaHetThietLap()"><i class="fas fa-trash"></i> Xóa hết dòng</button>' +
        '</div>' +
        '<div id="gt-ty-le-warning" style="display:none;color:#e74c3c;font-size:13px;margin-top:8px"><i class="fas fa-exclamation-triangle"></i> Tổng tỷ lệ chưa đủ 100%!</div>' +
      '</div>';
    }
    if (tab === 'mo-ta') {
      return '<div class="gt-tab-pane">' +
        '<textarea class="gt-mo-ta" id="gt-mo-ta" placeholder="Nhập mô tả chi tiết về công cụ dụng cụ..." rows="6"></textarea>' +
      '</div>';
    }
    if (tab === 'nguon-goc') {
      return '<div class="gt-tab-pane">' +
        '<div class="gt-formula-hint"><i class="fas fa-info-circle"></i> Chọn chứng từ nguồn gốc hình thành CCDC (hóa đơn mua hàng, phiếu nhập kho...).</div>' +
        '<table class="gt-inner-table">' +
          '<thead><tr>' +
            '<th style="width:36px">#</th>' +
            '<th>Ngày chứng từ</th>' +
            '<th>Số chứng từ</th>' +
            '<th>Diễn giải</th>' +
            '<th>TK Nợ</th>' +
            '<th>TK Có</th>' +
            '<th>Số tiền</th>' +
            '<th style="width:50px"></th>' +
          '</tr></thead>' +
          '<tbody id="gt-nguon-goc-body">' +
            '<tr>' +
              '<td>1</td>' +
              '<td><input class="gt-inner-input" type="date" value="2026-01-10"/></td>' +
              '<td><input class="gt-inner-input" type="text" placeholder="VD: MH001"/></td>' +
              '<td><input class="gt-inner-input" type="text" placeholder="Mua CCDC"/></td>' +
              '<td><input class="gt-inner-input" type="text" value="153" style="width:60px"/></td>' +
              '<td><input class="gt-inner-input" type="text" value="331" style="width:60px"/></td>' +
              '<td><input class="gt-inner-input" type="number" value="0" id="gt-nguon-goc-sotien-0" oninput="CCDCModule.gtSyncThanhTien()"/></td>' +
              '<td><button class="act-btn danger" onclick="this.parentNode.parentNode.remove()"><i class="fas fa-times"></i></button></td>' +
            '</tr>' +
          '</tbody>' +
        '</table>' +
        '<div style="display:flex;align-items:center;gap:8px;margin-top:8px">' +
          '<button class="gt-add-row-btn" onclick="CCDCModule.gtAddNguonGoc()"><i class="fas fa-plus"></i> Thêm dòng</button>' +
          '<button class="gt-add-row-btn" onclick="CCDCModule.gtChonCT()"><i class="fas fa-search"></i> Chọn chứng từ nguồn gốc hình thành</button>' +
        '</div>' +
        '<div class="gt-tong-row">Tổng: <b id="gt-nguon-goc-tong">0</b> đ</div>' +
      '</div>';
    }
    return '';
  }

  function _gtThietLapRow(idx, doiTuong, tenDT, tyLe, tkCP, khoanMuc, maThongKe) {
    var bpOpts = ['','SX - Phân xưởng sản xuất','BH - Phòng bán hàng','QL - Phòng quản lý','KHO - Kho'];
    var tkId = 'gt-tkcp-' + idx + '-' + Date.now();
    var kmId = 'gt-km-'   + idx + '-' + Date.now();
    return '<tr>' +
      '<td>' + idx + '</td>' +
      '<td><select class="gt-inner-select" onchange="CCDCModule.gtFillDoiTuong(this)">' +
        bpOpts.map(function(o){ return '<option value="'+o+'"'+(o===doiTuong?' selected':'')+'>'+o+'</option>'; }).join('') +
      '</select></td>' +
      '<td><input class="gt-inner-input" type="text" value="' + tenDT + '" placeholder="Tên đối tượng"/></td>' +
      '<td><input class="gt-inner-input gt-ty-le-input" type="number" value="' + tyLe + '" min="0" max="100" step="0.01" oninput="CCDCModule.gtCheckTyLe()"/></td>' +
      '<td>' + buildTKSelect(tkId, tkCP||'627', 'expense', 'gt-inner-tk') + '</td>' +
      '<td>' + buildKhoanMucSelect(kmId, khoanMuc||'', '') + '</td>' +
      '<td><input class="gt-inner-input" type="text" value="' + maThongKe + '" placeholder="Mã thống kê"/></td>' +
      '<td><button class="act-btn danger" onclick="this.parentNode.parentNode.remove();CCDCModule.gtCheckTyLe()"><i class="fas fa-times"></i></button></td>' +
    '</tr>';
  }

  // Helper input builder cho form ghi tăng
  function gtField(label, id, val, type, req, extra, opts) {
    var reqMark = req ? ' <span style="color:#e74c3c">*</span>' : '';
    var inp = '';
    if (type === 'select' && opts) {
      inp = '<select class="gt-input" id="' + id + '" ' + (extra||'') + '>' +
        opts.map(function(o){ return '<option>' + o + '</option>'; }).join('') +
      '</select>';
    } else {
      inp = '<input class="gt-input" type="' + type + '" id="' + id + '" value="' + (val||'') + '" ' +
        (type==='number'?'min="0" step="any"':'') + ' ' + (extra||'') + '/>';
    }
    return '<div class="gt-field"><label class="gt-label">' + label + reqMark + '</label>' + inp + '</div>';
  }

  // ---- PUBLIC METHODS for formGhiTang ----
  function gtSwitchTab(tab) {
    _gtTab = tab;
    document.querySelectorAll('.gt-tab').forEach(function(b){
      b.classList.toggle('active', b.id === 'gt-tab-btn-' + tab);
    });
    var pane = document.getElementById('gt-tab-content');
    if (pane) pane.innerHTML = _buildGtTabContent(tab);
  }

  function gtCalc() {
    var soLuong = parseFloat(document.getElementById('gt-so-luong')?.value) || 1;
    var donGia  = parseFloat(document.getElementById('gt-don-gia')?.value)  || 0;
    var soKy    = parseInt(document.getElementById('gt-so-ky')?.value)       || 1;
    var thanhTien = Math.round(soLuong * donGia);
    var tienPBKy  = soKy > 0 ? Math.round(thanhTien / soKy) : 0;

    var ttEl = document.getElementById('gt-thanh-tien');
    var pbEl = document.getElementById('gt-tien-pb-ky');
    if (ttEl) ttEl.value = thanhTien;
    if (pbEl) pbEl.value = tienPBKy;
  }

  function gtSyncThanhTien() {
    // Lấy tổng nguồn gốc để điền vào đơn giá nếu đơn giá chưa có
    var rows = document.querySelectorAll('#gt-nguon-goc-body input[type="number"]');
    var tong = 0;
    rows.forEach(function(r){ tong += parseFloat(r.value)||0; });
    var tongEl = document.getElementById('gt-nguon-goc-tong');
    if (tongEl) tongEl.textContent = tong.toLocaleString('vi-VN');
    // Tự fill đơn giá nếu đang bằng 0
    var dgEl = document.getElementById('gt-don-gia');
    if (dgEl && (parseFloat(dgEl.value)||0) === 0 && tong > 0) {
      dgEl.value = tong;
      gtCalc();
    }
  }

  function gtCheckTyLe() {
    var inputs = document.querySelectorAll('.gt-ty-le-input');
    var total = 0;
    inputs.forEach(function(i){ total += parseFloat(i.value)||0; });
    var warn = document.getElementById('gt-ty-le-warning');
    if (warn) warn.style.display = (Math.round(total) !== 100) ? 'block' : 'none';
  }

  function gtFillBoPhan(sel) {
    var map = {'SX':'Phân xưởng sản xuất','BH':'Phòng bán hàng','QL':'Phòng quản lý','KHO':'Kho'};
    var next = sel.closest('tr').querySelector('input[type="text"]');
    if (next) next.value = map[sel.value] || '';
  }

  function gtFillDoiTuong(sel) {
    var next = sel.closest('tr').querySelectorAll('input')[0];
    if (next) next.value = sel.value.split(' - ')[1] || '';
  }

  function gtAddDonVi() {
    var tbody = document.getElementById('gt-don-vi-body');
    if (!tbody) return;
    var idx = tbody.querySelectorAll('tr').length + 1;
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + idx + '</td>' +
      '<td><select class="gt-inner-select" onchange="CCDCModule.gtFillBoPhan(this)">' +
        '<option value="">-- Chọn --</option>' +
        '<option value="SX">Phân xưởng sản xuất</option>' +
        '<option value="BH">Phòng bán hàng</option>' +
        '<option value="QL">Phòng quản lý</option>' +
        '<option value="KHO">Kho</option>' +
      '</select></td>' +
      '<td><input class="gt-inner-input" type="text" placeholder="Tên đơn vị"/></td>' +
      '<td><input class="gt-inner-input" type="number" value="1" min="1"/></td>' +
      '<td><button class="act-btn danger" onclick="this.parentNode.parentNode.remove()"><i class="fas fa-times"></i></button></td>';
    tbody.appendChild(tr);
  }

  function gtXoaHetDonVi() {
    var b = document.getElementById('gt-don-vi-body'); if(b) b.innerHTML='';
  }

  function gtAddThietLap() {
    var tbody = document.getElementById('gt-thiet-lap-body');
    if (!tbody) return;
    var idx = tbody.querySelectorAll('tr').length + 1;
    var tr = document.createElement('tr');
    tr.innerHTML = _gtThietLapRow(idx,'','','0','627','','');
    tbody.appendChild(tr);
    gtCheckTyLe();
  }

  function gtXoaHetThietLap() {
    var b = document.getElementById('gt-thiet-lap-body'); if(b) b.innerHTML='';
    gtCheckTyLe();
  }

  function gtAddNguonGoc() {
    var tbody = document.getElementById('gt-nguon-goc-body');
    if (!tbody) return;
    var idx = tbody.querySelectorAll('tr').length + 1;
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + idx + '</td>' +
      '<td><input class="gt-inner-input" type="date" value="2026-01-10"/></td>' +
      '<td><input class="gt-inner-input" type="text" placeholder="Số CT"/></td>' +
      '<td><input class="gt-inner-input" type="text" placeholder="Diễn giải"/></td>' +
      '<td><input class="gt-inner-input" type="text" value="153" style="width:60px"/></td>' +
      '<td><input class="gt-inner-input" type="text" value="331" style="width:60px"/></td>' +
      '<td><input class="gt-inner-input" type="number" value="0" oninput="CCDCModule.gtSyncThanhTien()"/></td>' +
      '<td><button class="act-btn danger" onclick="this.parentNode.parentNode.remove();CCDCModule.gtSyncThanhTien()"><i class="fas fa-times"></i></button></td>';
    tbody.appendChild(tr);
  }

  // ============================================================
  // CHỌN CHỨNG TỪ NGUỒN GỐC HÌNH THÀNH
  // Load từ toàn bộ dữ liệu trong app: giao dịch, mua hàng, hoá đơn
  // ============================================================
  var _ctSearchTerm = '';
  var _ctLoai = 'tat-ca';
  var _ctKyBC = 'thang-nay';
  var _ctTkNoFilter = null;   // null = không lọc TK, '153' = CCDC, '242' = CPTT

  function _getAllChungTu() {
    var list = [];
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth();

    // 1. AppData.transactions — phiếu thu/chi
    if (typeof AppData !== 'undefined' && AppData.transactions) {
      AppData.transactions.forEach(function(t) {
        // Use explicit tkNo/tkCo if present (e.g. ghi tăng CCDC/CPTT)
        var tkNo = t.tkNo || (t.type === 'receipt' ? (t.account || '111') : (t.account || '111'));
        var tkCo = t.tkCo || (t.type === 'receipt' ? '131' : '331');
        var loai = t.tkNo === '153' ? 'Ghi tăng CCDC' :
                   t.tkNo === '242' ? 'Ghi tăng CPTT' :
                   t.type === 'receipt' ? 'Phiếu thu' : 'Phiếu chi';
        var loaiKey = t.tkNo === '153' ? 'ccdc-153' :
                      t.tkNo === '242' ? 'cptt-242' : 'phieu-thu-chi';
        list.push({
          soCT: t.id,
          ngayCT: t.date,
          ngayHT: t.date,
          dienGiai: t.description,
          tkNo: tkNo,
          tkCo: tkCo,
          soTien: t.amount || 0,
          loai: loai,
          loaiKey: loaiKey,
          doiTac: t.partner || '',
        });
      });
    }

    // 2. AppData.invoices — hoá đơn bán hàng
    if (typeof AppData !== 'undefined' && AppData.invoices) {
      AppData.invoices.forEach(function(inv) {
        list.push({
          soCT: inv.id,
          ngayCT: inv.date,
          ngayHT: inv.date,
          dienGiai: 'Hoá đơn bán hàng - ' + inv.customer,
          tkNo: '131',
          tkCo: '511',
          soTien: inv.total || 0,
          loai: 'Hoá đơn bán hàng',
          loaiKey: 'hoa-don-ban',
          doiTac: inv.customer || '',
        });
      });
    }

    // 3. PurchaseModule chứng từ mua hàng (nếu accessible)
    var purchaseCT = _getPurchaseCT();
    purchaseCT.forEach(function(ct) { list.push(ct); });

    // 4. CCDC._phieuList — phiếu ghi tăng/giảm đã lưu
    _phieuList.forEach(function(p) {
      list.push({
        soCT: p.soPhieu || '',
        ngayCT: p.ngay || '',
        ngayHT: p.ngay || '',
        dienGiai: p.dienGiai || '',
        tkNo: p.tkNo || '153',
        tkCo: p.tkCo || '331',
        soTien: p.soTien || 0,
        loai: p.loai === 'ghi-tang' ? 'Ghi tăng CCDC' : (p.loai || 'Phiếu khác'),
        loaiKey: p.loai || 'khac',
        doiTac: '',
      });
    });

    return list;
  }

  function _getPurchaseCT() {
    var list = [];
    // Try to access PurchaseModule internal data via window
    // Since it is var (not const), we can access it
    try {
      if (typeof PurchaseModule !== 'undefined' && PurchaseModule._getChungTu) {
        return PurchaseModule._getChungTu();
      }
    } catch(e) {}

    // Fallback: read from data.js or construct from known structure
    // Purchase module stores data in closure - we expose via _getChungTu
    // For now, use AppData purchase data if available
    return list;
  }

  function _filterCT(list, loai, fromDate, toDate, term) {
    return list.filter(function(ct) {
      // 1. Filter TK Nợ bắt buộc (153 cho CCDC, 242 cho CPTT)
      if (_ctTkNoFilter && ct.tkNo !== _ctTkNoFilter) return false;

      // 2. Filter loại chứng từ
      if (loai !== 'tat-ca' && ct.loaiKey !== loai) return false;

      // 3. Filter khoảng ngày
      if (fromDate || toDate) {
        var d = _parseDate(ct.ngayCT);
        if (d) {
          d = new Date(d.getFullYear(), d.getMonth(), d.getDate());
          if (fromDate && d < fromDate) return false;
          if (toDate   && d > toDate)   return false;
        }
      }

      // 4. Filter search term
      if (term && term.trim()) {
        var s = term.toLowerCase().trim();
        var hay = [ct.soCT, ct.dienGiai, ct.doiTac, ct.loai, ct.tkNo, ct.tkCo]
          .map(function(v){ return (v||'').toLowerCase(); }).join(' ');
        if (hay.indexOf(s) < 0) return false;
      }

      return true;
    });
  }

  function _parseDate(str) {
    if (!str) return null;
    // dd/mm/yyyy or yyyy-mm-dd
    var p = str.split('/');
    if (p.length === 3) return new Date(+p[2], +p[1]-1, +p[0]);
    var p2 = str.split('-');
    if (p2.length >= 3) return new Date(+p2[0], +p2[1]-1, +p2[2]);
    return null;
  }

  function gtChonCT() {
    _ctSearchTerm = '';
    _ctLoai = 'tat-ca';
    _ctKyBC = 'thang-nay';
    _ctTkNoFilter = '153';  // CCDC: chỉ chọn CT có TK Nợ = 153 (nguồn gốc hình thành CCDC)
    _renderChonCTModal();
  }

  function _ctInitialFilter() {
    // Filter for initial display: current month by default
    var now = new Date();
    var fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
    var toDate   = new Date(now.getFullYear(), now.getMonth()+1, 0, 23, 59, 59);
    return _filterCT(_getAllChungTu(), 'tat-ca', fromDate, toDate, '');
  }

  function _renderChonCTModal() {
    var old = document.getElementById('ct-picker-overlay');
    if (old) old.remove();

    var now = new Date();
    var d1 = new Date(now.getFullYear(), now.getMonth(), 1);
    var d2 = new Date(now.getFullYear(), now.getMonth()+1, 0);
    var fmt2 = function(d){ return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear(); };

    var overlay = document.createElement('div');
    overlay.id = 'ct-picker-overlay';
    overlay.className = 'modal-overlay';
    overlay.style.cssText = 'z-index:3000';
    overlay.innerHTML =
      '<div class="ct-picker-modal">' +
        '<div class="ct-picker-header">' +
          '<span class="ct-picker-title"><i class="fas fa-search"></i> Chọn chứng từ' +
      (_ctTkNoFilter ? ' — <span style="background:#e8f0fb;color:#1e5fa8;padding:2px 8px;border-radius:4px;font-size:12px;margin-left:6px">TK Nợ = ' + _ctTkNoFilter + '</span>' : '') +
      '</span>' +
          '<button class="modal-close" onclick="CCDCModule.ctCancelPicker()">×</button>' +
        '</div>' +
        '<div class="ct-picker-filters">' +
          '<div class="ct-filter-group">' +
            '<label class="ct-filter-label">Loại</label>' +
            '<select class="ct-filter-select" id="ct-loai-select" onchange="CCDCModule.ctFilterChange()">' +
              '<option value="tat-ca">Tất cả</option>' +
              '<option value="ccdc-153">Ghi tăng CCDC (TK 153)</option>' +
              '<option value="cptt-242">Ghi tăng CPTT (TK 242)</option>' +
              '<option value="phieu-thu-chi">Phiếu thu / Chi</option>' +
              '<option value="hoa-don-ban">Hoá đơn bán hàng</option>' +
              '<option value="nhap-kho">Mua hàng nhập kho</option>' +
              '<option value="khong-qua-kho">Mua hàng không qua kho</option>' +
              '<option value="dich-vu">Mua dịch vụ</option>' +
              '<option value="ghi-tang">Ghi tăng CCDC (nội bộ)</option>' +
              '<option value="khac">Khác</option>' +
            '</select>' +
          '</div>' +
          '<div class="ct-filter-group">' +
            '<label class="ct-filter-label">Kỳ báo cáo</label>' +
            '<select class="ct-filter-select" id="ct-ky-select" onchange="CCDCModule.ctFilterChange()">' +
              '<option value="thang-nay">Tháng này</option>' +
              '<option value="thang-truoc">Tháng trước</option>' +
              '<option value="quy-nay">Quý này</option>' +
              '<option value="nam-nay">Năm nay</option>' +
              '<option value="tat-ca">Tất cả</option>' +
            '</select>' +
          '</div>' +
          '<div class="ct-filter-group">' +
            '<label class="ct-filter-label">Từ ngày</label>' +
            '<input type="date" class="ct-filter-date" id="ct-from-date" value="' + d1.toISOString().slice(0,10) + '"/>' +
          '</div>' +
          '<div class="ct-filter-group">' +
            '<label class="ct-filter-label">Đến ngày</label>' +
            '<input type="date" class="ct-filter-date" id="ct-to-date" value="' + d2.toISOString().slice(0,10) + '"/>' +
          '</div>' +
          '<button class="ct-btn-layDL" onclick="CCDCModule.ctFilterChange()"><i class="fas fa-sync"></i> Lấy dữ liệu</button>' +
        '</div>' +
        '<div class="ct-picker-search">' +
          '<i class="fas fa-search"></i>' +
          '<input type="text" id="ct-search-input" placeholder="Nhập từ khoá tìm kiếm..." oninput="CCDCModule.ctSearch(this.value)"/>' +
        '</div>' +
        '<div class="ct-picker-table-wrap">' +
          '<table class="data-table ct-picker-table">' +
            '<thead><tr>' +
              '<th style="width:36px"><input type="checkbox" id="ct-check-all" onchange="CCDCModule.ctCheckAll(this)"/></th>' +
              '<th>Ngày hạch toán</th><th>Ngày chứng từ</th><th>Số chứng từ</th>' +
              '<th>Diễn giải</th><th>Đối tác</th><th>TK Nợ</th><th>TK Có</th>' +
              '<th class="num">Số tiền</th><th>Loại CT</th>' +
            '</tr></thead>' +
            '<tbody id="ct-picker-tbody">' + _buildCTRows(_ctInitialFilter()) + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="ct-picker-footer">' +
          '<span id="ct-count-label" style="font-size:13px;color:#6b7a8d"></span>' +
          '<div style="display:flex;gap:8px">' +
            '<button class="btn btn-light" onclick="document.getElementById(&quot;ct-picker-overlay&quot;).remove()"><i class="fas fa-times"></i> Hủy</button>' +
            '<button class="btn btn-primary" onclick="CCDCModule.ctDongY()"><i class="fas fa-check"></i> Đồng ý</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    _updateCTCount();
  }

  function _buildCTRows(list) {
    if (!list.length) {
      return '<tr><td colspan="10" class="ob-empty"><i class="fas fa-inbox"></i><br>Không có chứng từ nào phù hợp' +
        (_ctTkNoFilter ? '<br><small>Chỉ hiển thị chứng từ có TK Nợ = <b>' + _ctTkNoFilter + '</b></small>' : '') +
        '</td></tr>';
    }
    return list.map(function(ct, i) {
      var isSelected = false;
      return '<tr class="ct-picker-row" id="ct-row-' + i + '" onclick="CCDCModule.ctToggleRow(' + i + ')" style="cursor:pointer">' +
        '<td onclick="event.stopPropagation()">' +
          '<input type="checkbox" class="ct-row-cb" data-idx="' + i + '" ' +
          'onchange="CCDCModule.ctRowChange(this)"/>' +
        '</td>' +
        '<td>' + (ct.ngayHT || ct.ngayCT || '') + '</td>' +
        '<td>' + (ct.ngayCT || '') + '</td>' +
        '<td><b style="color:var(--primary)">' + (ct.soCT || '') + '</b></td>' +
        '<td>' + (ct.dienGiai || '') + '</td>' +
        '<td style="color:#6b7a8d">' + (ct.doiTac || '') + '</td>' +
        '<td><b>' + (ct.tkNo || '') + '</b></td>' +
        '<td>' + (ct.tkCo || '') + '</td>' +
        '<td class="num">' + (typeof fmtMoney === 'function' ? fmtMoney(ct.soTien) : ct.soTien) + '</td>' +
        '<td><span class="ct-type-badge">' + (ct.loai || '') + '</span></td>' +
      '</tr>';
    }).join('');
  }

  // Toggle row by clicking anywhere on it
  function ctToggleRow(idx) {
    var cb = document.querySelector('.ct-row-cb[data-idx="' + idx + '"]');
    if (cb) { cb.checked = !cb.checked; ctRowChange(cb); }
  }

  // Update row highlight + count when checkbox changes
  function ctRowChange(cb) {
    var row = document.getElementById('ct-row-' + cb.dataset.idx);
    if (row) row.style.background = cb.checked ? '#e8f0fb' : '';
    _updateCTCount();
  }

  function _updateCTCount() {
    var cbs = document.querySelectorAll('.ct-row-cb:checked');
    var totalRows = document.querySelectorAll('.ct-row-cb').length;
    var countEl = document.getElementById('ct-count-label');
    if (countEl) countEl.textContent = 'Đã chọn: ' + cbs.length + ' / Tổng: ' + totalRows + ' chứng từ';
  }

  function ctFilterChange() {
    _ctLoai = (document.getElementById('ct-loai-select') || {}).value || 'tat-ca';
    _ctKyBC = (document.getElementById('ct-ky-select')   || {}).value || 'thang-nay';

    // Khi thay đổi kỳ báo cáo → tự động cập nhật from/to date inputs
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth();
    var autoFrom = null, autoTo = null;

    if (_ctKyBC === 'thang-nay') {
      autoFrom = new Date(y, m, 1);
      autoTo   = new Date(y, m+1, 0);
    } else if (_ctKyBC === 'thang-truoc') {
      autoFrom = new Date(y, m-1, 1);
      autoTo   = new Date(y, m, 0);
    } else if (_ctKyBC === 'quy-nay') {
      var q = Math.floor(m/3);
      autoFrom = new Date(y, q*3, 1);
      autoTo   = new Date(y, q*3+3, 0);
    } else if (_ctKyBC === 'nam-nay') {
      autoFrom = new Date(y, 0, 1);
      autoTo   = new Date(y, 11, 31);
    }
    // 'tat-ca' → keep whatever is in the inputs

    // Update date inputs if autoFrom/autoTo was calculated
    var fromEl = document.getElementById('ct-from-date');
    var toEl   = document.getElementById('ct-to-date');
    if (autoFrom && fromEl) fromEl.value = _toInputDate(autoFrom);
    if (autoTo   && toEl)   toEl.value   = _toInputDate(autoTo);

    _doFilter();
  }

  function _toInputDate(d) {
    return d.getFullYear() + '-' +
      ('0'+(d.getMonth()+1)).slice(-2) + '-' +
      ('0'+d.getDate()).slice(-2);
  }

  function _doFilter() {
    var loai = (document.getElementById('ct-loai-select') || {}).value || 'tat-ca';
    var term = (document.getElementById('ct-search-input') || {}).value || '';
    var fromStr = (document.getElementById('ct-from-date') || {}).value || '';
    var toStr   = (document.getElementById('ct-to-date')   || {}).value || '';

    // Parse to Date objects (midnight)
    var fromDate = fromStr ? new Date(fromStr + 'T00:00:00') : null;
    var toDate   = toStr   ? new Date(toStr   + 'T23:59:59') : null;

    // Validate range
    if (fromDate && toDate && fromDate > toDate) {
      if (typeof showToast === 'function') showToast('Từ ngày phải nhỏ hơn Đến ngày!', 'error');
      return;
    }

    var filtered = _filterCT(_getAllChungTu(), loai, fromDate, toDate, term);
    var tbody = document.getElementById('ct-picker-tbody');
    if (tbody) tbody.innerHTML = _buildCTRows(filtered);
    _updateCTCount();
  }

  function ctSearch(term) {
    _ctSearchTerm = term;
    _doFilter();
  }

  function ctCheckAll(cb) {
    document.querySelectorAll('.ct-row-cb').forEach(function(el){
      el.checked = cb.checked;
      var row = document.getElementById('ct-row-' + el.dataset.idx);
      if (row) row.style.background = cb.checked ? '#e8f0fb' : '';
    });
    _updateCTCount();
  }

  function ctDongY() {
    // Get all checked rows and add to nguon goc tab
    var checkedCBs = document.querySelectorAll('.ct-row-cb:checked');
    if (!checkedCBs.length) {
      if (typeof showToast === 'function') showToast('Vui lòng chọn ít nhất 1 chứng từ!', 'error');
      return;
    }

    // Reconstruct filter params from DOM
    var _fromStr = (document.getElementById('ct-from-date') || {}).value || '';
    var _toStr   = (document.getElementById('ct-to-date')   || {}).value || '';
    var _fd = _fromStr ? new Date(_fromStr + 'T00:00:00') : null;
    var _td = _toStr   ? new Date(_toStr   + 'T23:59:59') : null;
    var allCT = _filterCT(_getAllChungTu(), _ctLoai, _fd, _td, _ctSearchTerm);
    var tbody = document.getElementById('gt-nguon-goc-body');
    if (!tbody) {
      // Switch to nguon-goc tab first
      gtSwitchTab('nguon-goc');
      tbody = document.getElementById('gt-nguon-goc-body');
    }
    if (!tbody) { return; }

    var added = 0;
    checkedCBs.forEach(function(cb) {
      var idx = parseInt(cb.dataset.idx);
      var ct = allCT[idx];
      if (!ct) return;

      var tr = document.createElement('tr');
      var rowIdx = tbody.querySelectorAll('tr').length + 1;
      tr.innerHTML =
        '<td>' + rowIdx + '</td>' +
        '<td><input class="gt-inner-input" type="date" value="' + (_toISODate(ct.ngayCT) || '') + '"/></td>' +
        '<td><input class="gt-inner-input" type="text" value="' + (ct.soCT || '') + '"/></td>' +
        '<td><input class="gt-inner-input" type="text" value="' + (ct.dienGiai || '') + '"/></td>' +
        '<td><input class="gt-inner-input" type="text" value="' + (ct.tkNo || '153') + '" style="width:60px"/></td>' +
        '<td><input class="gt-inner-input" type="text" value="' + (ct.tkCo || '331') + '" style="width:60px"/></td>' +
        '<td><input class="gt-inner-input" type="number" value="' + (ct.soTien || 0) + '" oninput="CCDCModule.gtSyncThanhTien()"/></td>' +
        '<td><button class="act-btn danger" onclick="this.parentNode.parentNode.remove();CCDCModule.gtSyncThanhTien()"><i class="fas fa-times"></i></button></td>';
      tbody.appendChild(tr);
      added++;
    });

    // Sync thành tiền
    gtSyncThanhTien();

    // Close picker + reset filter
    _ctTkNoFilter = null;
    var ov = document.getElementById('ct-picker-overlay');
    if (ov) ov.remove();

    if (typeof showToast === 'function') showToast('Đã thêm ' + added + ' chứng từ nguồn gốc!', 'success');
  }

  function _toISODate(str) {
    if (!str) return '';
    var p = str.split('/');
    if (p.length === 3) return p[2].slice(0,4) + '-' + ('0'+p[1]).slice(-2) + '-' + ('0'+p[0]).slice(-2);
    if (str.indexOf('-') >= 0) return str.slice(0,10);
    return '';
  }

  function gtLayTuChungTu() {
    // Same as gtChonCT but pre-filter to purchase/import vouchers
    _ctLoai = 'nhap-kho';
    _ctKyBC = 'tat-ca';
    _renderChonCTModal();
    setTimeout(function() {
      var sel = document.getElementById('ct-loai-select');
      if (sel) sel.value = 'nhap-kho';
      ctFilterChange();
    }, 100);
  }

  function formGhiGiam() {
    var ccdc = getCCDCList();
    showModal('<div class="modal-overlay" onclick="if(event.target===this)closeModal()">' +
      '<div class="modal modal-lg"><div class="modal-header ccdc-modal-header">' +
        '<div style="display:flex;align-items:center;gap:10px">' +
          '<div class="ccdc-modal-icon red"><i class="fas fa-minus-circle"></i></div>' +
          '<div><h3>Ghi giảm công cụ dụng cụ</h3><p style="font-size:12px;color:#6b7a8d;margin:2px 0 0">Hạch toán: Nợ TK liên quan / Có TK 153</p></div>' +
        '</div>' +
        '<button class="modal-close" onclick="closeModal()">×</button>' +
      '</div>' +
      '<div class="modal-body" style="max-height:65vh;overflow-y:auto;padding:20px 24px">' +
        '<div class="ob-form-grid">' +
          '<div class="ob-form-col">' +
            formField('Số phiếu','soPhieuGG','text',soPhieuMoi('GG'),true) +
            formField('Ngày ghi giảm','ngayGG','date','2026-01-15',true) +
            '<div class="ob-form-field"><label class="form-label">Chọn CCDC <span class="ob-req">*</span></label>' +
              '<select class="form-control" id="f-maCCDC-gg">' +
                ccdc.map(function(r){return '<option value="'+r.maCCDC+'">'+r.maCCDC+' — '+r.tenCCDC+' (CL: '+fmt(r.conLai)+' đ)</option>';}).join('') +
              '</select></div>' +
            formField('Lý do giảm','lyDoGiam','select','',false,['Hỏng - thanh lý','Mất mát','Điều chuyển','Hết hạn sử dụng','Khác']) +
          '</div>' +
          '<div class="ob-form-col">' +
            formField('Giá trị còn lại ghi giảm','gtGhiGiam','number','',true) +
            formField('TK Nợ','tkNoGG','text','214',true) +
            formField('TK Có','tkCoGG','text','153',true) +
            formField('Diễn giải','dienGiaiGG','text','Ghi giảm CCDC hỏng - thanh lý') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="modal-footer" style="background:#fafbfc;display:flex;justify-content:flex-end;gap:8px">' +
        '<button class="btn btn-light" onclick="closeModal()"><i class="fas fa-times"></i> Hủy</button>' +
        '<button class="btn btn-danger" onclick="CCDCModule.luuGhiGiam()"><i class="fas fa-minus-circle"></i> Lưu & Ghi giảm</button>' +
      '</div></div></div>');
  }

  function formDieuChuyen() {
    var ccdc = getCCDCList();
    showModal('<div class="modal-overlay" onclick="if(event.target===this)closeModal()">' +
      '<div class="modal"><div class="modal-header ccdc-modal-header">' +
        '<div style="display:flex;align-items:center;gap:10px">' +
          '<div class="ccdc-modal-icon blue"><i class="fas fa-exchange-alt"></i></div>' +
          '<div><h3>Điều chuyển công cụ dụng cụ</h3></div>' +
        '</div>' +
        '<button class="modal-close" onclick="closeModal()">×</button>' +
      '</div>' +
      '<div class="modal-body" style="padding:20px 24px">' +
        formField('Số phiếu','soPhieuDC','text',soPhieuMoi('DC'),true) +
        formField('Ngày điều chuyển','ngayDC','date','2026-01-20',true) +
        '<div class="ob-form-field"><label class="form-label">Chọn CCDC <span class="ob-req">*</span></label>' +
          '<select class="form-control" id="f-maCCDC-dc">' +
            ccdc.map(function(r){return '<option value="'+r.maCCDC+'">'+r.maCCDC+' — '+r.tenCCDC+'</option>';}).join('') +
          '</select></div>' +
        formField('Bộ phận chuyển đến','boPhanDen','select','',false,['Sản xuất','Bán hàng','Quản lý','Kho']) +
        formField('Diễn giải','dienGiaiDC','text','Điều chuyển CCDC') +
      '</div>' +
      '<div class="modal-footer" style="background:#fafbfc;display:flex;justify-content:flex-end;gap:8px">' +
        '<button class="btn btn-light" onclick="closeModal()">Hủy</button>' +
        '<button class="btn btn-primary" onclick="CCDCModule.luuDieuChuyen()"><i class="fas fa-save"></i> Lưu</button>' +
      '</div></div></div>');
  }

  function formDieuChinh() {
    showModal('<div class="modal-overlay" onclick="if(event.target===this)closeModal()">' +
      '<div class="modal"><div class="modal-header ccdc-modal-header">' +
        '<div style="display:flex;align-items:center;gap:10px">' +
          '<div class="ccdc-modal-icon purple"><i class="fas fa-edit"></i></div>' +
          '<div><h3>Điều chỉnh phân bổ</h3></div>' +
        '</div>' +
        '<button class="modal-close" onclick="closeModal()">×</button>' +
      '</div>' +
      '<div class="modal-body" style="padding:20px 24px">' +
        formField('Số phiếu','soPhieuDCH','text',soPhieuMoi('DC'),true) +
        formField('Ngày điều chỉnh','ngayDCH','date','2026-01-31',true) +
        formField('Nội dung điều chỉnh','noiDungDCH','text','Điều chỉnh mức phân bổ CCDC',true) +
        formField('Số tiền điều chỉnh','soTienDCH','number','',true) +
        formField('TK Nợ','tkNoDCH','text','627') +
        formField('TK Có','tkCoDCH','text','153') +
      '</div>' +
      '<div class="modal-footer" style="background:#fafbfc;display:flex;justify-content:flex-end;gap:8px">' +
        '<button class="btn btn-light" onclick="closeModal()">Hủy</button>' +
        '<button class="btn btn-primary" onclick="CCDCModule.luuPhieu(\'dieu-chinh\')"><i class="fas fa-save"></i> Lưu</button>' +
      '</div></div></div>');
  }

  function formKiemKe() {
    var ccdc = getCCDCList();
    showModal('<div class="modal-overlay" onclick="if(event.target===this)closeModal()">' +
      '<div class="modal modal-lg"><div class="modal-header ccdc-modal-header">' +
        '<div style="display:flex;align-items:center;gap:10px">' +
          '<div class="ccdc-modal-icon gray"><i class="fas fa-clipboard-check"></i></div>' +
          '<div><h3>Kiểm kê công cụ dụng cụ</h3></div>' +
        '</div>' +
        '<button class="modal-close" onclick="closeModal()">×</button>' +
      '</div>' +
      '<div class="modal-body" style="max-height:65vh;overflow-y:auto;padding:20px 24px">' +
        '<div style="display:flex;gap:12px;margin-bottom:16px">' +
          formField('Ngày kiểm kê','ngayKK','date','2026-01-31',true) +
          formField('Người kiểm kê','nguoiKK','text','Nguyễn Văn Admin') +
        '</div>' +
        '<table class="data-table"><thead><tr>' +
          '<th>Mã CCDC</th><th>Tên công cụ</th><th>Bộ phận</th>' +
          '<th>Số lượng sổ sách</th><th>Số lượng thực tế</th><th>Chênh lệch</th>' +
        '</tr></thead><tbody>' +
          ccdc.map(function(r) {
            return '<tr>' +
              '<td>' + r.maCCDC + '</td><td>' + r.tenCCDC + '</td><td>' + (r.boPhan||'') + '</td>' +
              '<td class="num">1</td>' +
              '<td><input type="number" class="form-control" style="width:80px;padding:4px 8px" value="1" min="0"/></td>' +
              '<td class="num">0</td>' +
            '</tr>';
          }).join('') +
        '</tbody></table>' +
      '</div>' +
      '<div class="modal-footer" style="background:#fafbfc;display:flex;justify-content:flex-end;gap:8px">' +
        '<button class="btn btn-light" onclick="closeModal()">Hủy</button>' +
        '<button class="btn btn-primary" onclick="CCDCModule.luuPhieu(\'kiem-ke\')"><i class="fas fa-save"></i> Lưu kiểm kê</button>' +
      '</div></div></div>');
  }

  function formField(label, id, type, val, req, opts) {
    var inp = '';
    if (type === 'select' && opts) {
      inp = '<select class="form-control" id="f-' + id + '">' + opts.map(function(o){return '<option>'+o+'</option>';}).join('') + '</select>';
    } else {
      inp = '<input class="form-control" type="' + type + '" id="f-' + id + '" value="' + (val||'') + '" ' + (type==='number'?'min="0" step="any"':'') + '/>';
    }
    return '<div class="ob-form-field"><label class="form-label">' + label + (req?' <span class="ob-req">*</span>':'') + '</label>' + inp + '</div>';
  }

  // ============================================================
  // LƯU NGHIỆP VỤ
  // ============================================================
  function g(id) { var el = document.getElementById('f-'+id); return el ? el.value : ''; }

  function luuGhiTang() {
    // Validate
    var maCCDC  = document.getElementById('gt-ma-ccdc')?.value?.trim();
    var tenCCDC = document.getElementById('gt-ten-ccdc')?.value?.trim();
    var soKy    = parseInt(document.getElementById('gt-so-ky')?.value)||0;
    var thanhTien = parseFloat(document.getElementById('gt-thanh-tien')?.value)||0;
    var soCT    = document.getElementById('gt-so-ct')?.value?.trim();
    var ngay    = document.getElementById('gt-ngay')?.value;

    if (!maCCDC) { if(typeof showToast==='function') showToast('Vui lòng nhập Mã CCDC!','error'); return; }
    if (!tenCCDC) { if(typeof showToast==='function') showToast('Vui lòng nhập Tên CCDC!','error'); return; }
    if (!soKy)   { if(typeof showToast==='function') showToast('Số kỳ phân bổ phải > 0!','error'); return; }

    // Kiểm tra tỷ lệ phân bổ
    var tyLeInputs = document.querySelectorAll('.gt-ty-le-input');
    var tongTyLe = 0;
    tyLeInputs.forEach(function(i){ tongTyLe += parseFloat(i.value)||0; });
    if (tyLeInputs.length > 0 && Math.round(tongTyLe) !== 100) {
      if (!confirm('Tổng tỷ lệ phân bổ = ' + tongTyLe + '% (chưa đủ 100%). Vẫn lưu?')) return;
    }

    var tienPBKy = soKy > 0 ? Math.round(thanhTien / soKy) : 0;

    var p = {
      soPhieu  : soCT,
      loai     : 'ghi-tang',
      ngay     : ngay,
      maCCDC   : maCCDC,
      tenCCDC  : tenCCDC,
      loaiCCDC : document.getElementById('gt-loai-ccdc')?.value || '',
      nguyenGia: thanhTien,
      soLuong  : parseFloat(document.getElementById('gt-so-luong')?.value)||1,
      donGia   : parseFloat(document.getElementById('gt-don-gia')?.value)||0,
      tongSoKy : soKy,
      daPhB    : 0,
      conLai   : thanhTien,
      tienPBKy : tienPBKy,
      tkChoPB  : document.getElementById('gt-tk-cho-pb')?.value || '242',
      nguyngPB  : document.getElementById('gt-ngung-pb')?.checked || false,
      boPhan   : '', // từ tab đơn vị sử dụng
      tkCP     : '627',
      tkCo     : '153',
      soTien   : thanhTien,
      dienGiai : 'Ghi tăng ' + tenCCDC,
      trangThai: 'Đang dùng',
      ngaySD   : ngay,
    };

    // Lấy bộ phận từ tab đơn vị sử dụng
    var bpRows = document.querySelectorAll('#gt-don-vi-body tr');
    if (bpRows.length) {
      var firstBP = bpRows[0].querySelector('select')?.value || '';
      var bpMap = {'SX':'Sản xuất','BH':'Bán hàng','QL':'Quản lý','KHO':'Kho'};
      p.boPhan = bpMap[firstBP] || 'Quản lý';
    }

    // Lấy TK Chi phí từ tab thiết lập phân bổ
    var firstTKCP = document.querySelector('#gt-thiet-lap-body select:nth-child(2)');
    // simpler: querySelector all selects in thiet-lap row
    var tkCPEl = document.querySelector('#gt-thiet-lap-body .gt-inner-select:last-of-type');
    var tkCPSelects = document.querySelectorAll('#gt-thiet-lap-body tr:first-child td:nth-child(5) select');
    if (tkCPSelects.length) p.tkCP = tkCPSelects[0].value || '627';

    _phieuList.push(p);

    // Đóng modal
    var ov = document.getElementById('gt-overlay');
    if (ov) ov.remove();

    if(typeof showToast==='function') showToast('Ghi tăng thành công! Phiếu ' + soCT + ' — ' + fmt(thanhTien) + ' đ', 'success');
    refreshContent();
  }

  function luuGhiGiam() {
    var p = {
      soPhieu: g('soPhieuGG'), loai:'ghi-giam', ngay: g('ngayGG'),
      maCCDC: g('maCCDC-gg'), soTien: parseFloat(g('gtGhiGiam'))||0,
      tkNo: g('tkNoGG'), tkCo: g('tkCoGG'),
      dienGiai: g('dienGiaiGG'),
    };
    _phieuList.push(p);
    if (typeof closeModal==='function') closeModal();
    if (typeof showToast==='function') showToast('Ghi giảm thành công!', 'success');
    refreshContent();
  }

  function luuDieuChuyen() {
    var p = {
      soPhieu: g('soPhieuDC'), loai:'dieu-chuyen', ngay: g('ngayDC'),
      maCCDC: g('maCCDC-dc'), boPhanDen: g('boPhanDen'),
      dienGiai: g('dienGiaiDC'),
    };
    _phieuList.push(p);
    if (typeof closeModal==='function') closeModal();
    if (typeof showToast==='function') showToast('Điều chuyển thành công!', 'success');
    refreshContent();
  }

  function luuPhieu(loai) {
    _phieuList.push({ loai: loai, soPhieu: soPhieuMoi('PB'), ngay: _kyHienTai + '-01' });
    if (typeof closeModal==='function') closeModal();
    if (typeof showToast==='function') showToast('Lưu thành công!', 'success');
    refreshContent();
  }

  // ============================================================
  // PHÂN BỔ
  // ============================================================
  // ============================================================
  // PHÂN BỔ CCDC — Form đầy đủ 3 tab như MISA
  // ============================================================
  var _pbTab = 'xac-dinh';     // tab hiện tại của form PB
  var _pbLoai = 'ccdc';        // 'ccdc' | 'cptt'
  var _pbPhieuData = null;     // dữ liệu phiếu đang soạn

  // Lấy danh sách CCDC/CPTT cần phân bổ trong tháng/năm cụ thể
  function _getCCDCTrongKy(thang, nam) {
    var all = getCCDCList();
    return all.filter(function(r) {
      if (!r.conLai || r.conLai <= 0) return false;
      if (r.nguyngPB) return false;
      var soKyCL = (r.tongSoKy||0) - (r.daPhB||0);
      if (soKyCL <= 0) return false;
      // CCDC ghi tăng trong tháng này hoặc trước đó đều cần phân bổ
      if (r.ngaySD) {
        var d = r.ngaySD.split('-');
        var ngaySd = new Date(+d[0], +d[1]-1, +d[2]);
        var cuoiKy = new Date(nam, thang, 0); // ngày cuối tháng
        if (ngaySd > cuoiKy) return false;    // chưa đến kỳ phân bổ
      }
      return true;
    });
  }

  function _getCPTTTrongKy(thang, nam) {
    var all = getCPTTList();
    return all.filter(function(r) {
      if (!r.conLai || r.conLai <= 0) return false;
      if (!r.soKyConLai || r.soKyConLai <= 0) return false;
      if (r.ngayBD) {
        var d = r.ngayBD.split('-');
        var ngayBD = new Date(+d[0], +d[1]-1, +d[2]);
        var cuoiKy = new Date(nam, thang, 0);
        if (ngayBD > cuoiKy) return false;
      }
      return true;
    });
  }

  function _mucPBCCDC(r) {
    // Mức PB kỳ = Nguyên giá / Tổng số kỳ (đường thẳng)
    var mucKy = r.tongSoKy > 0 ? Math.round(r.nguyenGia / r.tongSoKy) : 0;
    var soKyCL = (r.tongSoKy||0) - (r.daPhB||0);
    if (soKyCL <= 1) return r.conLai; // kỳ cuối: phân bổ hết
    return Math.min(mucKy, r.conLai);
  }

  function _mucPBCPTT(r) {
    if (!r.soKyConLai || r.soKyConLai <= 0) return 0;
    if (r.soKyConLai === 1) return r.conLai; // kỳ cuối
    return Math.round(r.conLai / r.soKyConLai);
  }

  // Tính ngày cuối tháng
  function _cuoiThang(thang, nam) {
    var d = new Date(nam, thang, 0);
    return nam + '-' + ('0'+thang).slice(-2) + '-' + ('0'+d.getDate()).slice(-2);
  }
  function _toDisplayDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    return ('0'+p[2]).slice(-2) + '/' + ('0'+p[1]).slice(-2) + '/' + p[0];
  }

  // ── MỞ FORM PHÂN BỔ ──────────────────────────────────────────
  function formPhanBo(loai) {
    _pbLoai = loai || 'ccdc';
    _pbTab  = 'xac-dinh';
    var now = new Date();
    var thang = now.getMonth() + 1;
    var nam   = now.getFullYear();
    var ngayCuoiThang = _cuoiThang(thang, nam);
    var soP = soPhieuMoi(_pbLoai === 'ccdc' ? 'PBCC' : 'PBTT');

    _pbPhieuData = {
      soPhieu: soP,
      loai: _pbLoai,
      thang: thang,
      nam: nam,
      ngayHT: ngayCuoiThang,
      ngayCT: ngayCuoiThang,
      dienGiai: 'Phân bổ chi phí ' + (_pbLoai==='ccdc'?'CCDC':'trả trước') + ' tháng ' + thang + ' năm ' + nam,
      rows: [],         // tab Xác định chi phí
      htRows: [],       // tab Hạch toán (tự tính từ rows)
    };
    _pbPhieuData.rows = _buildPBRows(thang, nam);
    _pbPhieuData.htRows = _buildHTRows(_pbPhieuData.rows);

    _renderPBModal();
  }

  function _buildPBRows(thang, nam) {
    if (_pbLoai === 'ccdc') {
      return _getCCDCTrongKy(thang, nam).map(function(r) {
        var mucPB = _mucPBCCDC(r);
        return {
          ma: r.maCCDC, ten: r.tenCCDC||r.tenCCDC,
          boPhan: r.boPhan||'',
          nguyenGia: r.nguyenGia||0,
          conLai: r.conLai||0,
          tongSoKy: r.tongSoKy||0,
          daPhB: r.daPhB||0,
          mucPB: mucPB,
          tkNo: r.tkCP||'627',
          tkCo: r.tkCo||'153',
          doiTuong: '',
          khoanMuc: '',
        };
      });
    } else {
      return _getCPTTTrongKy(thang, nam).map(function(r) {
        var mucPB = _mucPBCPTT(r);
        return {
          ma: r.maCT, ten: r.noiDung||'',
          boPhan: r.boPhan||'',
          tongGT: r.tongGT||0,
          conLai: r.conLai||0,
          soKyCL: r.soKyConLai||0,
          mucPB: mucPB,
          tkNo: r.tkCP||'641',
          tkCo: r.tkCo||'242',
          doiTuong: '',
          khoanMuc: '',
        };
      });
    }
  }

  function _buildHTRows(rows) {
    // Gộp theo TK Nợ + TK Có + bộ phận → bút toán tổng hợp
    var map = {};
    rows.forEach(function(r) {
      var k = r.tkNo + '|' + r.tkCo + '|' + r.boPhan;
      if (!map[k]) map[k] = { dienGiai: 'Phân bổ ' + r.boPhan, tkNo: r.tkNo, tkCo: r.tkCo, soTien: 0, doiTuongNo: '', doiTuongCo: '', khoanMuc: r.khoanMuc||'' };
      map[k].soTien += r.mucPB;
    });
    return Object.keys(map).map(function(k){ return map[k]; });
  }

  function _tongPB() {
    if (!_pbPhieuData) return 0;
    return _pbPhieuData.rows.reduce(function(s,r){ return s + (r.mucPB||0); }, 0);
  }

  // ── RENDER MODAL ─────────────────────────────────────────────
  function _renderPBModal() {
    var old = document.getElementById('pb-overlay');
    if (old) old.remove();
    var p = _pbPhieuData;
    var overlay = document.createElement('div');
    overlay.id = 'pb-overlay';
    overlay.className = 'modal-overlay';
    overlay.style.cssText = 'z-index:2500;align-items:flex-start;padding:20px';
    overlay.innerHTML = _buildPBHTML();
    document.body.appendChild(overlay);
  }

  function _buildPBHTML() {
    var p = _pbPhieuData;
    var tongPB = _tongPB();
    var label = _pbLoai === 'ccdc' ? 'CCDC' : 'chi phí trả trước';

    return '<div class="pb-modal">' +
      // HEADER
      '<div class="pb-header">' +
        '<div class="pb-header-left">' +
          '<div class="pb-icon"><i class="fas fa-share-alt"></i></div>' +
          '<div>' +
            '<div class="pb-title">Phân bổ chi phí ' + label + ' <span class="pb-so-phieu">' + p.soPhieu + '</span></div>' +
            '<div class="pb-subtitle">Hạch toán: Nợ TK Chi phí (627/641/642) / Có TK ' + (_pbLoai==='ccdc'?'153':'242') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="pb-header-right">' +
          '<div class="pb-tong-pb"><div class="pb-tong-label">Số tiền phân bổ</div><div class="pb-tong-val" id="pb-tong-val">' + fmt(tongPB) + '</div></div>' +
          '<button class="modal-close pb-close-btn" onclick="document.getElementById(&quot;pb-overlay&quot;).remove()">×</button>' +
        '</div>' +
      '</div>' +

      // FIELDS HEADER
      '<div class="pb-fields-wrap">' +
        '<div class="pb-field-col">' +
          pbField('Diễn giải','pb-dien-giai','text',p.dienGiai) +
          '<div style="display:flex;gap:12px">' +
            pbField('Tháng','pb-thang','number',p.thang,'style="width:80px"','onchange="CCDCModule.pbDoiKy()"') +
            pbField('Năm','pb-nam','number',p.nam,'style="width:100px"','onchange="CCDCModule.pbDoiKy()"') +
          '</div>' +
        '</div>' +
        '<div class="pb-field-col">' +
          pbField('Ngày hạch toán','pb-ngay-ht','date',p.ngayHT) +
          pbField('Ngày chứng từ','pb-ngay-ct','date',p.ngayCT) +
          pbField('Số chứng từ','pb-so-ct','text',p.soPhieu) +
        '</div>' +
      '</div>' +

      // 3 TABS
      '<div class="pb-tabs">' +
        '<button class="pb-tab active" id="pb-tab-btn-xac-dinh" data-tab="xac-dinh" onclick="CCDCModule.pbSwitchTab(this.dataset.tab)">Xác định chi phí</button>' +
        '<button class="pb-tab" id="pb-tab-btn-phan-bo" data-tab="phan-bo" onclick="CCDCModule.pbSwitchTab(this.dataset.tab)">Phân bổ</button>' +
        '<button class="pb-tab" id="pb-tab-btn-hach-toan" data-tab="hach-toan" onclick="CCDCModule.pbSwitchTab(this.dataset.tab)">Hạch toán</button>' +
      '</div>' +
      '<div id="pb-tab-content" class="pb-tab-content">' + _buildPBTabContent('xac-dinh') + '</div>' +

      // FOOTER
      '<div class="pb-footer">' +
        '<div class="pb-footer-left">' +
          '<button class="pb-btn-excel" onclick="CCDCModule.pbXuatExcel()"><i class="fas fa-file-excel"></i> Xuất bảng phân bổ ra Excel</button>' +
        '</div>' +
        '<div class="pb-footer-right">' +
          '<button class="btn btn-light" onclick="document.getElementById(&quot;pb-overlay&quot;).remove()"><i class="fas fa-times"></i> Hủy</button>' +
          '<button class="btn btn-primary" onclick="CCDCModule.pbLuu()"><i class="fas fa-save"></i> Cất</button>' +
          '<button class="btn btn-success" onclick="CCDCModule.pbLuuVaIn()"><i class="fas fa-print"></i> Cất và In</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function pbField(label, id, type, val, extraAttr, extraEvent) {
    var inp = '<input class="pb-input" type="' + type + '" id="' + id + '" value="' + (val||'') + '" ' + (extraAttr||'') + ' ' + (extraEvent||'') + '/>';
    return '<div class="pb-field"><label class="pb-label">' + label + '</label>' + inp + '</div>';
  }

  // ── TAB CONTENT ───────────────────────────────────────────────
  function _buildPBTabContent(tab) {
    _pbTab = tab;
    if (tab === 'xac-dinh') return _buildTabXacDinh();
    if (tab === 'phan-bo')  return _buildTabPhanBo();
    if (tab === 'hach-toan') return _buildTabHachToan();
    return '';
  }

  function _buildTabXacDinh() {
    var rows = _pbPhieuData ? _pbPhieuData.rows : [];
    var isCCDC = _pbLoai === 'ccdc';

    var thead = '<tr>' +
      '<th style="width:36px">#</th>' +
      '<th>Mã</th><th>' + (isCCDC?'Tên CCDC':'Nội dung CP') + '</th>' +
      '<th>Bộ phận</th>' +
      (isCCDC ? '<th>Nguyên giá</th><th>GT còn lại</th><th>Đã PB</th><th>Còn lại KY</th>' :
                '<th>Tổng GT</th><th>Đã PB</th><th>GT còn lại</th><th>Số kỳ còn lại</th>') +
      '<th class="pb-col-muc">Mức PB kỳ này</th>' +
      '<th style="width:36px"></th>' +
    '</tr>';

    var tbody = rows.length ? rows.map(function(r,i) {
      var soKyCL = isCCDC ? ((r.tongSoKy||0)-(r.daPhB||0)) : (r.soKyCL||0);
      var pct = isCCDC && r.tongSoKy > 0 ? Math.round((r.daPhB||0)/r.tongSoKy*100) : 0;
      return '<tr class="pb-data-row" id="pb-row-' + i + '">' +
        '<td class="ob-stt">' + (i+1) + '</td>' +
        '<td><b style="color:var(--primary)">' + (r.ma||'') + '</b></td>' +
        '<td>' + (r.ten||'') + '</td>' +
        '<td><span class="ccdc-bp-badge">' + (r.boPhan||'') + '</span></td>' +
        (isCCDC ?
          '<td class="num">' + fmt(r.nguyenGia||0) + '</td>' +
          '<td class="num">' + fmt(r.conLai||0) + '</td>' +
          '<td>' +
            '<div class="ccdc-progress-wrap" style="width:60px">' +
              '<div class="ccdc-progress-bar" style="width:' + pct + '%"></div>' +
            '</div>' +
            '<span class="ccdc-progress-text">' + (r.daPhB||0) + '/' + (r.tongSoKy||0) + '</span>' +
          '</td>' +
          '<td class="num">' + soKyCL + ' kỳ</td>' :
          '<td class="num">' + fmt(r.tongGT||0) + '</td>' +
          '<td class="num">' + fmt((r.tongGT||0)-(r.conLai||0)) + '</td>' +
          '<td class="num">' + fmt(r.conLai||0) + '</td>' +
          '<td class="num">' + soKyCL + ' kỳ</td>'
        ) +
        '<td class="num pb-col-muc">' +
          '<input class="pb-muc-input" type="number" value="' + (r.mucPB||0) + '" ' +
          'data-row="' + i + '" oninput="CCDCModule.pbChangeMuc(this)" min="0"/>' +
        '</td>' +
        '<td><button class="act-btn danger" title="Bỏ khỏi phân bổ" onclick="CCDCModule.pbRemoveRow(' + i + ')"><i class="fas fa-times"></i></button></td>' +
      '</tr>';
    }).join('') :
    '<tr><td colspan="10" class="ob-empty"><i class="fas fa-inbox"></i><br>Không có ' + (_pbLoai==='ccdc'?'CCDC':'CPTT') + ' nào cần phân bổ trong tháng ' + (_pbPhieuData?_pbPhieuData.thang:'') + '/' + (_pbPhieuData?_pbPhieuData.nam:'') + '</td></tr>';

    var tongPB = rows.reduce(function(s,r){ return s+(r.mucPB||0); }, 0);

    return '<div class="pb-tab-pane">' +
      '<div class="pb-xd-actions">' +
        '<span class="pb-xd-hint"><i class="fas fa-info-circle"></i> Tháng <b>' + (_pbPhieuData?_pbPhieuData.thang:'') + '/' + (_pbPhieuData?_pbPhieuData.nam:'') + '</b> — <b>' + rows.length + '</b> mục cần phân bổ</span>' +
        '<button class="gt-add-row-btn" onclick="CCDCModule.pbReload()"><i class="fas fa-sync"></i> Tải lại danh sách</button>' +
      '</div>' +
      '<div class="table-wrap" style="max-height:320px;overflow-y:auto">' +
        '<table class="data-table pb-table">' +
          '<thead>' + thead + '</thead>' +
          '<tbody id="pb-xd-tbody">' + tbody + '</tbody>' +
          '<tfoot><tr>' +
            '<td colspan="' + (isCCDC?7:7) + '" style="font-weight:700;padding:8px 14px;text-align:right">Tổng phân bổ:</td>' +
            '<td class="num pb-col-muc" style="font-weight:700;color:#e67e22;font-size:14px">' + fmt(tongPB) + '</td>' +
            '<td></td>' +
          '</tr></tfoot>' +
        '</table>' +
      '</div>' +
    '</div>';
  }

  function _buildTabPhanBo() {
    // Tab Phân bổ: xem chi tiết từng CCDC/CPTT phân bổ theo đối tượng + tỷ lệ
    var rows = _pbPhieuData ? _pbPhieuData.rows : [];
    var detailRows = rows.map(function(r, i) {
      return '<tr>' +
        '<td class="ob-stt">' + (i+1) + '</td>' +
        '<td><b style="color:var(--primary)">' + (r.ma||'') + '</b></td>' +
        '<td>' + (r.ten||'') + '</td>' +
        '<td class="num">' + fmt(r.conLai||0) + '</td>' +
        '<td class="num pb-col-muc">' + fmt(r.mucPB||0) + '</td>' +
        '<td class="num">' + fmt((r.conLai||0)-(r.mucPB||0)) + '</td>' +
        '<td>' + (r.boPhan||'') + '</td>' +
        '<td>' + (r.tkNo||'') + '</td>' +
        '<td>' + (r.tkCo||'') + '</td>' +
      '</tr>';
    }).join('') || '<tr><td colspan="9" class="ob-empty">Chưa có dữ liệu</td></tr>';

    return '<div class="pb-tab-pane">' +
      '<div class="table-wrap" style="max-height:320px;overflow-y:auto">' +
        '<table class="data-table pb-table">' +
          '<thead><tr>' +
            '<th style="width:36px">#</th><th>Mã</th><th>Tên</th>' +
            '<th>GT còn lại trước PB</th><th class="pb-col-muc">Mức PB kỳ này</th>' +
            '<th>GT còn lại sau PB</th><th>Bộ phận</th><th>TK Nợ</th><th>TK Có</th>' +
          '</tr></thead>' +
          '<tbody>' + detailRows + '</tbody>' +
        '</table>' +
      '</div>' +
    '</div>';
  }

  function _buildTabHachToan() {
    // Tab Hạch toán: bút toán tổng hợp gộp theo TK
    var rows = _pbPhieuData ? _pbPhieuData.htRows : [];
    var tongPB = rows.reduce(function(s,r){ return s+(r.soTien||0); }, 0);

    var htRows = rows.map(function(r, i) {
      return '<tr>' +
        '<td class="ob-stt">' + (i+1) + '</td>' +
        '<td><input class="pb-input" style="width:100%" type="text" value="' + (r.dienGiai||'') + '"/></td>' +
        '<td><input class="pb-input" style="width:70px" type="text" value="' + (r.tkNo||'') + '"/></td>' +
        '<td><input class="pb-input" style="width:70px" type="text" value="' + (r.tkCo||'') + '"/></td>' +
        '<td class="num" style="font-weight:600">' + fmt(r.soTien||0) + '</td>' +
        '<td><input class="pb-input" style="width:120px" type="text" value="' + (r.doiTuongNo||'') + '" placeholder="Đối tượng Nợ"/></td>' +
        '<td style="color:#6b7a8d">' + (r.doiTuongNo ? '' : '') + '</td>' +
        '<td><input class="pb-input" style="width:120px" type="text" value="' + (r.doiTuongCo||'') + '" placeholder="Đối tượng Có"/></td>' +
        '<td><input class="pb-input" style="width:100px" type="text" value="' + (r.khoanMuc||'') + '" placeholder="Khoản mục"/></td>' +
      '</tr>';
    }).join('') || '<tr><td colspan="9" class="ob-empty">Chưa có bút toán nào</td></tr>';

    return '<div class="pb-tab-pane">' +
      '<div class="pb-ht-note"><i class="fas fa-info-circle"></i> Bút toán được tự động tạo dựa trên tab Xác định chi phí. Có thể điều chỉnh TK, đối tượng trước khi cất.</div>' +
      '<div class="table-wrap" style="max-height:320px;overflow-y:auto">' +
        '<table class="data-table pb-table">' +
          '<thead><tr>' +
            '<th>#</th><th>Diễn giải</th><th>TK Nợ</th><th>TK Có</th><th>Số tiền</th>' +
            '<th>Đối tượng Nợ</th><th>Tên ĐT Nợ</th><th>Đối tượng Có</th><th>Khoản mục CP</th>' +
          '</tr></thead>' +
          '<tbody>' + htRows + '</tbody>' +
          '<tfoot><tr>' +
            '<td colspan="4" style="font-weight:700;padding:8px 14px;text-align:right">Tổng:</td>' +
            '<td class="num" style="font-weight:700;color:var(--primary);font-size:14px">' + fmt(tongPB) + '</td>' +
            '<td colspan="4"></td>' +
          '</tr></tfoot>' +
        '</table>' +
      '</div>' +
    '</div>';
  }

  // ── PUBLIC ACTIONS ────────────────────────────────────────────
  function pbSwitchTab(tab) {
    document.querySelectorAll('.pb-tab').forEach(function(b){
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    var pane = document.getElementById('pb-tab-content');
    if (pane) pane.innerHTML = _buildPBTabContent(tab);
  }

  function pbDoiKy() {
    var thang = parseInt((document.getElementById('pb-thang')||{}).value) || 1;
    var nam   = parseInt((document.getElementById('pb-nam')  ||{}).value) || 2026;
    // Validate
    if (thang < 1) thang = 1;
    if (thang > 12) thang = 12;
    if (_pbPhieuData) {
      _pbPhieuData.thang = thang;
      _pbPhieuData.nam   = nam;
      _pbPhieuData.ngayHT = _cuoiThang(thang, nam);
      _pbPhieuData.ngayCT = _cuoiThang(thang, nam);
      _pbPhieuData.dienGiai = 'Phân bổ chi phí ' + (_pbLoai==='ccdc'?'CCDC':'trả trước') + ' tháng ' + thang + ' năm ' + nam;
      _pbPhieuData.rows = _buildPBRows(thang, nam);
      _pbPhieuData.htRows = _buildHTRows(_pbPhieuData.rows);
    }
    // Re-render entire modal to refresh all fields
    _renderPBModal();
  }

  function pbReload() {
    if (!_pbPhieuData) return;
    _pbPhieuData.rows = _buildPBRows(_pbPhieuData.thang, _pbPhieuData.nam);
    _pbPhieuData.htRows = _buildHTRows(_pbPhieuData.rows);
    var pane = document.getElementById('pb-tab-content');
    if (pane) pane.innerHTML = _buildPBTabContent(_pbTab);
    _pbUpdateTong();
  }

  function pbChangeMuc(input) {
    var idx = parseInt(input.dataset.row);
    var val = parseFloat(input.value) || 0;
    if (_pbPhieuData && _pbPhieuData.rows[idx] !== undefined) {
      _pbPhieuData.rows[idx].mucPB = val;
      _pbPhieuData.htRows = _buildHTRows(_pbPhieuData.rows);
    }
    _pbUpdateTong();
  }

  function pbRemoveRow(idx) {
    if (!_pbPhieuData) return;
    _pbPhieuData.rows.splice(idx, 1);
    _pbPhieuData.htRows = _buildHTRows(_pbPhieuData.rows);
    var pane = document.getElementById('pb-tab-content');
    if (pane) pane.innerHTML = _buildPBTabContent(_pbTab);
    _pbUpdateTong();
  }

  function _pbUpdateTong() {
    var tongPB = _tongPB();
    var el = document.getElementById('pb-tong-val');
    if (el) el.textContent = fmt(tongPB);
  }

  function pbLuu() {
    if (!_pbPhieuData) return;
    var tongPB = _tongPB();
    if (!tongPB) { if(typeof showToast==='function') showToast('Chưa có phân bổ nào!','error'); return; }

    var phieu = {
      soPhieu  : (document.getElementById('pb-so-ct')||{}).value || _pbPhieuData.soPhieu,
      loai     : 'phan-bo-' + _pbLoai,
      ngay     : (document.getElementById('pb-ngay-ct')||{}).value || _pbPhieuData.ngayCT,
      ngayHT   : (document.getElementById('pb-ngay-ht')||{}).value || _pbPhieuData.ngayHT,
      thang    : _pbPhieuData.thang,
      nam      : _pbPhieuData.nam,
      soTien   : tongPB,
      dienGiai : (document.getElementById('pb-dien-giai')||{}).value || _pbPhieuData.dienGiai,
      rows     : JSON.parse(JSON.stringify(_pbPhieuData.rows)),
      htRows   : JSON.parse(JSON.stringify(_pbPhieuData.htRows)),
    };
    _phieuList.push(phieu);

    var ov = document.getElementById('pb-overlay');
    if (ov) ov.remove();
    if(typeof showToast==='function') showToast('Đã cất phiếu phân bổ ' + phieu.soPhieu + ' — ' + fmt(tongPB) + ' đ', 'success');
    refreshContent();
  }

  function pbLuuVaIn() {
    pbLuu();
    setTimeout(function(){ window.print(); }, 300);
  }

  function pbXuatExcel() {
    if(typeof showToast==='function') showToast('Đang xuất Excel...','info');
  }

  // ── WRAPPER cho openNghiepVu + phanBoTatCa ──────────────────
  function phanBoTatCa() { formPhanBo('ccdc'); }
  function phanBoMotCai(idx) {
    // Mở form PB nhưng chỉ có 1 CCDC được tích
    formPhanBo('ccdc');
    // Sau khi modal mở, xóa các rows khác
    setTimeout(function() {
      if (_pbPhieuData && _pbPhieuData.rows.length > 1) {
        var ccdc = getCCDCList();
        if (ccdc[idx]) {
          _pbPhieuData.rows = _pbPhieuData.rows.filter(function(r){ return r.ma === ccdc[idx].maCCDC; });
          _pbPhieuData.htRows = _buildHTRows(_pbPhieuData.rows);
          var pane = document.getElementById('pb-tab-content');
          if (pane) pane.innerHTML = _buildPBTabContent(_pbTab);
          _pbUpdateTong();
        }
      }
    }, 100);
  }

  function phanBoTatCaCPTT() { formPhanBo('cptt'); }
  function phanBoCPTTMotCai(idx) {
    formPhanBo('cptt');
    setTimeout(function() {
      if (_pbPhieuData && _pbPhieuData.rows.length > 1) {
        var cptt = getCPTTList();
        if (cptt[idx]) {
          _pbPhieuData.rows = _pbPhieuData.rows.filter(function(r){ return r.ma === cptt[idx].maCT; });
          _pbPhieuData.htRows = _buildHTRows(_pbPhieuData.rows);
          var pane = document.getElementById('pb-tab-content');
          if (pane) pane.innerHTML = _buildPBTabContent(_pbTab);
          _pbUpdateTong();
        }
      }
    }, 100);
  }

  // ============================================================
  // GHI TĂNG CHI PHÍ TRẢ TRƯỚC — Đúng chuẩn MISA
  // 2 Tab: Thiết lập phân bổ | Tập hợp chứng từ
  // Footer: Hủy | Cất | Cất và Thêm
  // ============================================================
  var _cpttTab = 'thiet-lap';
  var _cpttAddMore = false; // Cất và Thêm

  function ghiTangCPTT() {
    _cpttTab = 'thiet-lap';
    _cpttAddMore = false;
    var old = document.getElementById('cptt-overlay');
    if (old) old.remove();
    var soP = soPhieuMoi('CPTT');
    var today = new Date().toISOString().slice(0,10);
    var mucPBKy = 0;
    var overlay = document.createElement('div');
    overlay.id = 'cptt-overlay';
    overlay.className = 'modal-overlay';
    overlay.style.cssText = 'z-index:2200;align-items:flex-start;padding:20px;overflow-y:auto';
    overlay.innerHTML = _buildCPTTHTML(soP, today);
    document.body.appendChild(overlay);
  }

  function _buildCPTTHTML(soP, today) {
    var tkId1 = 'cptt-tk-cho-pb';
    return '<div class="gt-modal cptt-modal">' +
      // Header
      '<div class="gt-header">' +
        '<div class="gt-header-left">' +
          '<i class="fas fa-file-invoice-dollar" style="color:#e67e22;font-size:20px"></i>' +
          '<div>' +
            '<div class="gt-title">Chi phí trả trước <span class="gt-so-phieu" id="cptt-title-so"></span></div>' +
            '<div class="gt-subtitle">Hạch toán: Nợ TK 242 / Có TK 111/331 — Phân bổ dần theo kỳ</div>' +
          '</div>' +
        '</div>' +
        '<div class="gt-header-actions">' +
          '<button class="gt-btn-outline" onclick="CCDCModule.cpttChonCT()"><i class="fas fa-search"></i> Chọn chứng từ tập hợp</button>' +
          '<button class="modal-close gt-close-btn" onclick="document.getElementById(&quot;cptt-overlay&quot;).remove()">×</button>' +
        '</div>' +
      '</div>' +

      // Fields
      '<div class="cptt-fields">' +
        // Row 1
        '<div class="cptt-fields-row">' +
          cpttField('Mã chi phí trả trước','cptt-ma','text','',true) +
          cpttField('Tên chi phí trả trước','cptt-ten','text','',true,'style="width:300px"') +
          cpttField('Số kỳ phân bổ','cptt-so-ky','number','12',true,'style="width:100px"','onchange="CCDCModule.cpttCalc()"') +
          cpttField('Số tiền PB hàng kỳ','cptt-tien-pb-ky','number','0',false,'style="width:130px" readonly') +
        '</div>' +
        // Row 2
        '<div class="cptt-fields-row">' +
          cpttField('Ngày ghi nhận','cptt-ngay','date',today,true) +
          cpttField('Số tiền','cptt-so-tien','number','',true,'style="width:160px"','onchange="CCDCModule.cpttCalc()"') +
          '<div class="cptt-field">' +
            '<label class="gt-label">TK chờ phân bổ</label>' +
            '<select class="gt-input" id="cptt-tk-cho-pb" style="width:120px">' +
              '<option value="242">242</option>' +
              '<option value="335">335</option>' +
              '<option value="242">242</option>' +
            '</select>' +
          '</div>' +
          '<div class="cptt-field" style="display:flex;align-items:flex-end;gap:8px;padding-bottom:2px">' +
            '<label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer">' +
              '<input type="checkbox" id="cptt-ngung-pb"/> <span>Ngừng phân bổ</span>' +
            '</label>' +
          '</div>' +
          cpttField('Tham chiếu','cptt-tham-chieu','text','') +
        '</div>' +
      '</div>' +

      // Tabs
      '<div class="gt-tabs">' +
        '<button class="gt-tab active" id="cptt-tab-btn-thiet-lap" data-tab="thiet-lap" onclick="CCDCModule.cpttSwitchTab(this.dataset.tab)">Thiết lập phân bổ</button>' +
        '<button class="gt-tab" id="cptt-tab-btn-tap-hop" data-tab="tap-hop" onclick="CCDCModule.cpttSwitchTab(this.dataset.tab)">Tập hợp chứng từ</button>' +
      '</div>' +
      '<div id="cptt-tab-content" class="gt-tab-pane">' + _buildCPTTTabContent('thiet-lap') + '</div>' +

      // Footer
      '<div class="gt-footer">' +
        '<button class="btn btn-light" onclick="document.getElementById(&quot;cptt-overlay&quot;).remove()"><i class="fas fa-times"></i> Hủy</button>' +
        '<div style="display:flex;gap:8px">' +
          '<button class="btn btn-primary" onclick="CCDCModule.cpttLuu(false)"><i class="fas fa-save"></i> Cất</button>' +
          '<button class="btn btn-success" onclick="CCDCModule.cpttLuu(true)"><i class="fas fa-plus"></i> Cất và Thêm</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function cpttField(label, id, type, val, req, extra, evt) {
    var reqMark = req ? ' <span style="color:#e74c3c">*</span>' : '';
    var inp = '<input class="gt-input" type="' + type + '" id="' + id + '" value="' + (val||'') + '" ' +
      (type==='number'?'min="0" step="any"':'') + ' ' + (extra||'') + ' ' + (evt||'') + '/>';
    return '<div class="cptt-field"><label class="gt-label">' + label + reqMark + '</label>' + inp + '</div>';
  }

  function _buildCPTTTabContent(tab) {
    _cpttTab = tab;
    if (tab === 'thiet-lap') return _buildCPTTThietLap();
    if (tab === 'tap-hop')   return _buildCPTTTapHop();
    return '';
  }

  function _buildCPTTThietLap() {
    var rowId1 = 'cptt-tl-1-' + Date.now();
    var kmId1  = 'cptt-km-1-' + Date.now();
    return '<div class="pb-ht-note"><i class="fas fa-info-circle"></i> Thiết lập đối tượng nhận phân bổ và tỷ lệ (%). Tổng tỷ lệ phải = 100%.</div>' +
      '<div class="table-wrap">' +
        '<table class="data-table gt-inner-table cptt-tl-table">' +
          '<thead><tr>' +
            '<th style="width:36px">#</th>' +
            '<th style="width:180px">Đối tượng phân bổ</th>' +
            '<th>Tên đối tượng phân bổ</th>' +
            '<th style="width:110px">Tỷ lệ PB (%)</th>' +
            '<th style="width:160px">TK Chi phí</th>' +
            '<th style="width:200px">Khoản mục CP</th>' +
            '<th style="width:130px">Mã thống kê</th>' +
            '<th style="width:36px"></th>' +
          '</tr></thead>' +
          '<tbody id="cptt-tl-tbody">' +
            _cpttThietLapRow(1, rowId1, kmId1, '', '', '100', '641', 'CPTT', '') +
          '</tbody>' +
          '<tfoot><tr>' +
            '<td colspan="3" style="padding:7px 10px;font-weight:600;text-align:right">Tổng tỷ lệ:</td>' +
            '<td style="padding:7px 10px;font-weight:700" id="cptt-tong-ty-le">100%</td>' +
            '<td colspan="4"></td>' +
          '</tr></tfoot>' +
        '</table>' +
      '</div>' +
      '<div style="display:flex;gap:8px;margin-top:8px">' +
        '<button class="gt-add-row-btn" onclick="CCDCModule.cpttAddThietLap()"><i class="fas fa-plus"></i> Thêm dòng</button>' +
        '<button class="gt-add-row-btn" onclick="CCDCModule.cpttXoaHetThietLap()"><i class="fas fa-trash"></i> Xóa hết dòng</button>' +
      '</div>' +
      '<div id="cptt-ty-le-warn" style="display:none;color:#e74c3c;font-size:13px;margin-top:6px"><i class="fas fa-exclamation-triangle"></i> Tổng tỷ lệ chưa đủ 100%!</div>';
  }

  function _cpttThietLapRow(idx, tkId, kmId, doiTuong, tenDT, tyLe, tkCP, khoanMuc, maThongKe) {
    var bpOpts = [
      {v:'',l:'-- Chọn đối tượng --'},
      {v:'SX',l:'SX - Phân xưởng sản xuất'},
      {v:'BH',l:'BH - Phòng bán hàng'},
      {v:'QL',l:'QL - Phòng quản lý'},
      {v:'KHO',l:'KHO - Kho'},
    ];
    return '<tr>' +
      '<td class="ob-stt">' + idx + '</td>' +
      '<td><select class="gt-inner-select" onchange="CCDCModule.cpttFillDT(this)">' +
        bpOpts.map(function(o){ return '<option value="'+o.v+'"'+(o.v===doiTuong?' selected':'')+'>'+o.l+'</option>'; }).join('') +
      '</select></td>' +
      '<td><input class="gt-inner-input" type="text" value="' + (tenDT||'') + '" placeholder="Tên đối tượng"/></td>' +
      '<td><input class="gt-inner-input cptt-ty-le-input" type="number" value="' + (tyLe||'100') + '" min="0" max="100" step="0.01" style="text-align:right" oninput="CCDCModule.cpttCheckTyLe()"/></td>' +
      '<td>' + buildTKSelect(tkId, tkCP||'641', 'expense', 'gt-inner-tk') + '</td>' +
      '<td>' + buildKhoanMucSelect(kmId, khoanMuc||'CPTT', '') + '</td>' +
      '<td><input class="gt-inner-input" type="text" value="' + (maThongKe||'') + '" placeholder="Mã thống kê"/></td>' +
      '<td><button class="act-btn danger" onclick="this.parentNode.parentNode.remove();CCDCModule.cpttCheckTyLe()"><i class="fas fa-times"></i></button></td>' +
    '</tr>';
  }

  function _buildCPTTTapHop() {
    var rows = (window._cpttTapHopRows || []);
    var tong = rows.reduce(function(s,r){ return s+(r.soTien||0); }, 0);
    var tbody = rows.length ? rows.map(function(r,i){
      return '<tr>' +
        '<td class="ob-stt">' + (i+1) + '</td>' +
        '<td>' + (r.ngayCT||'') + '</td>' +
        '<td><b style="color:var(--primary)">' + (r.soCT||'') + '</b></td>' +
        '<td>' + (r.dienGiai||'') + '</td>' +
        '<td>' + (r.tkNo||'') + '</td>' +
        '<td>' + (r.tkCo||'') + '</td>' +
        '<td class="num">' + fmt(r.soTien||0) + '</td>' +
        '<td><button class="act-btn danger" onclick="CCDCModule.cpttRemoveTapHop(' + i + ')"><i class="fas fa-times"></i></button></td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="8" class="ob-empty" style="padding:20px"><i class="fas fa-inbox"></i><br>Chưa có chứng từ. Nhấn <b>Chọn chứng từ</b> để thêm.</td></tr>';

    return '<div class="table-wrap">' +
      '<table class="data-table gt-inner-table">' +
        '<thead><tr>' +
          '<th>#</th><th>Ngày chứng từ</th><th>Số chứng từ</th>' +
          '<th>Diễn giải</th><th>TK Nợ</th><th>TK Có</th>' +
          '<th class="num">Số tiền</th><th style="width:36px"></th>' +
        '</tr></thead>' +
        '<tbody id="cptt-taohop-tbody">' + tbody + '</tbody>' +
        '<tfoot><tr>' +
          '<td colspan="6" style="padding:7px 10px;font-weight:700;text-align:right">Tổng:</td>' +
          '<td class="num" style="font-weight:700;color:var(--primary)">' + fmt(tong) + '</td>' +
          '<td></td>' +
        '</tr></tfoot>' +
      '</table>' +
    '</div>' +
    '<button class="gt-add-row-btn" style="margin-top:8px" onclick="CCDCModule.cpttChonCT()"><i class="fas fa-search"></i> Chọn chứng từ</button>';
  }

  // ── Public methods ──────────────────────────────────────────
  function cpttSwitchTab(tab) {
    document.querySelectorAll('.gt-tab[id^="cptt-tab-btn"]').forEach(function(b){
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    var pane = document.getElementById('cptt-tab-content');
    if (pane) pane.innerHTML = _buildCPTTTabContent(tab);
  }

  function cpttCalc() {
    var soTien = parseFloat((document.getElementById('cptt-so-tien')||{}).value) || 0;
    var soKy   = parseInt((document.getElementById('cptt-so-ky')||{}).value)    || 1;
    var tienPBKy = soKy > 0 ? Math.round(soTien / soKy) : 0;
    var el = document.getElementById('cptt-tien-pb-ky');
    if (el) el.value = tienPBKy;
  }

  function cpttFillDT(sel) {
    var map = {'SX':'Phân xưởng sản xuất','BH':'Phòng bán hàng','QL':'Phòng quản lý','KHO':'Kho'};
    var next = sel.closest('tr').querySelector('input[type="text"]');
    if (next) next.value = map[sel.value] || '';
  }

  function cpttCheckTyLe() {
    var inputs = document.querySelectorAll('.cptt-ty-le-input');
    var total = 0;
    inputs.forEach(function(i){ total += parseFloat(i.value)||0; });
    var warn = document.getElementById('cptt-ty-le-warn');
    var label = document.getElementById('cptt-tong-ty-le');
    if (warn) warn.style.display = (Math.round(total*100)/100 !== 100) ? 'block' : 'none';
    if (label) label.textContent = (Math.round(total*100)/100) + '%';
  }

  function cpttAddThietLap() {
    var tbody = document.getElementById('cptt-tl-tbody');
    if (!tbody) return;
    var idx = tbody.querySelectorAll('tr').length + 1;
    var tkId = 'cptt-tl-' + idx + '-' + Date.now();
    var kmId = 'cptt-km-' + idx + '-' + Date.now();
    var tr = document.createElement('tr');
    tr.innerHTML = _cpttThietLapRow(idx, tkId, kmId, '', '', '0', '641', 'CPTT', '');
    tbody.appendChild(tr);
    cpttCheckTyLe();
  }

  function cpttXoaHetThietLap() {
    var b = document.getElementById('cptt-tl-tbody');
    if (b) { b.innerHTML = ''; cpttCheckTyLe(); }
  }

  function cpttChonCT() {
    // Reuse CT picker from CCDC — chỉ chọn CT có TK Nợ = 242 (chi phí trả trước)
    _ctLoai = 'tat-ca'; _ctKyBC = 'thang-nay'; _ctSearchTerm = '';
    _ctTkNoFilter = '242';  // CPTT: chỉ chọn CT có TK Nợ = 242
    _renderChonCTModal();
    // Override ctDongY to add to CPTT tap hop
    var origDongY = CCDCModule.ctDongY;
    window._cpttTapHopRows = window._cpttTapHopRows || [];
    // After picker closes, refresh tab
    var origClose = document.getElementById('ct-picker-overlay');
  }

  function cpttRemoveTapHop(idx) {
    if (window._cpttTapHopRows) {
      window._cpttTapHopRows.splice(idx, 1);
      var pane = document.getElementById('cptt-tab-content');
      if (pane && _cpttTab === 'tap-hop') pane.innerHTML = _buildCPTTTabContent('tap-hop');
    }
  }

  function cpttLuu(addMore) {
    var ma      = (document.getElementById('cptt-ma')       ||{}).value || '';
    var ten     = (document.getElementById('cptt-ten')      ||{}).value || '';
    var soKy    = parseInt((document.getElementById('cptt-so-ky')   ||{}).value) || 0;
    var soTien  = parseFloat((document.getElementById('cptt-so-tien')||{}).value) || 0;
    var ngay    = (document.getElementById('cptt-ngay')     ||{}).value || '';
    var tkChoPB = (document.getElementById('cptt-tk-cho-pb')||{}).value || '242';
    var nguyngPB= (document.getElementById('cptt-ngung-pb') ||{}).checked || false;
    var thamChieu = (document.getElementById('cptt-tham-chieu')||{}).value || '';

    if (!ma)  { if(typeof showToast==='function') showToast('Vui lòng nhập Mã chi phí!','error'); return; }
    if (!ten) { if(typeof showToast==='function') showToast('Vui lòng nhập Tên chi phí!','error'); return; }
    if (!soKy){ if(typeof showToast==='function') showToast('Số kỳ phân bổ phải > 0!','error'); return; }
    if (!soTien){ if(typeof showToast==='function') showToast('Số tiền phải > 0!','error'); return; }

    // Validate tỷ lệ
    var tyLeInputs = document.querySelectorAll('.cptt-ty-le-input');
    var tongTL = 0;
    tyLeInputs.forEach(function(i){ tongTL += parseFloat(i.value)||0; });
    if (tyLeInputs.length > 0 && Math.round(tongTL*100)/100 !== 100) {
      if (!confirm('Tổng tỷ lệ = ' + (Math.round(tongTL*100)/100) + '% (chưa đủ 100%). Vẫn lưu?')) return;
    }

    // Get thiết lập PB rows
    var tlRows = [];
    var tlTrs = document.querySelectorAll('#cptt-tl-tbody tr');
    tlTrs.forEach(function(tr) {
      var inputs = tr.querySelectorAll('input, select');
      if (inputs.length >= 4) {
        tlRows.push({
          doiTuong: inputs[0] ? inputs[0].value : '',
          tenDT:    inputs[1] ? inputs[1].value : '',
          tyLe:     parseFloat(inputs[2] ? inputs[2].value : 0) || 0,
          tkCP:     inputs[3] ? inputs[3].value : '641',
        });
      }
    });

    var tienPBKy = soKy > 0 ? Math.round(soTien / soKy) : 0;
    var newCPTT = {
      maCT: ma, noiDung: ten,
      ngayBD: ngay, boPhan: tlRows.length > 0 ? (tlRows[0].doiTuong || 'Quản lý') : 'Quản lý',
      tkCP: tlRows.length > 0 ? tlRows[0].tkCP : '641',
      tkCo: tkChoPB,
      tongGT: soTien, daPhanBo: 0, conLai: soTien,
      tongSoKy: soKy, soKyConLai: soKy,
      tienPBKy: tienPBKy,
      nguyngPB: nguyngPB,
      thamChieu: thamChieu,
      tlRows: tlRows,
      tapHopRows: window._cpttTapHopRows ? window._cpttTapHopRows.slice() : [],
    };

    // Add to AppData or OpeningBalanceModule
    if (typeof OpeningBalanceModule !== 'undefined' && typeof OpeningBalanceModule._getScreenRows === 'function') {
      var existing = OpeningBalanceModule._getScreenRows('chi-phi-tra-truoc') || [];
      existing.push(newCPTT);
      OpeningBalanceModule._setScreenRows('chi-phi-tra-truoc', existing);
    }

    _phieuList.push({ soPhieu: ma, loai:'cptt-tang', ngay: ngay, soTien: soTien, dienGiai: 'Ghi tăng CPTT: ' + ten });
    window._cpttTapHopRows = [];

    if(typeof showToast==='function') showToast('Đã cất Chi phí trả trước: ' + ma, 'success');

    if (addMore) {
      // Clear form and open new one
      ghiTangCPTT();
    } else {
      var ov = document.getElementById('cptt-overlay');
      if (ov) ov.remove();
      refreshContent();
    }
  }

  function xemChiTiet(idx, loai) {
    var list = loai === 'cptt' ? getCPTTList() : getCCDCList();
    var r = list[idx];
    if (!r) return;

    var isCCDC = loai !== 'cptt';
    var title = isCCDC ? 'Chi tiết CCDC' : 'Chi tiết Chi phí trả trước';
    var soKyCL = isCCDC
      ? Math.max(0, (r.tongSoKy||0) - (r.daPhB||0))
      : (r.soKyConLai||0);
    var mucPBKy = isCCDC ? tinhPhanBoKy(r, _kyHienTai) : _mucPBCPTT(r);
    var conLaiSau = Math.max(0, (r.conLai||0) - mucPBKy);
    var pct = isCCDC && r.tongSoKy > 0 ? Math.round((r.daPhB||0)/r.tongSoKy*100) : 0;

    var rows = isCCDC ? [
      ['Mã CCDC',           r.maCCDC||''],
      ['Tên công cụ',       r.tenCCDC||''],
      ['Loại CCDC',         r.loaiCCDC||''],
      ['Bộ phận sử dụng',   r.boPhan||''],
      ['Ngày đưa vào SD',   r.ngaySD||''],
      ['Nguyên giá',        fmt(r.nguyenGia||0) + ' đ'],
      ['Tổng số kỳ PB',     (r.tongSoKy||0) + ' kỳ'],
      ['Đã phân bổ',        (r.daPhB||0) + ' kỳ — ' + fmt(((r.nguyenGia||0)-(r.conLai||0))) + ' đ'],
      ['Giá trị còn lại',   fmt(r.conLai||0) + ' đ'],
      ['PB kỳ ' + _kyHienTai, fmt(mucPBKy) + ' đ'],
      ['CL sau PB',         fmt(conLaiSau) + ' đ'],
      ['Kỳ còn lại',        soKyCL + ' kỳ'],
      ['TK Chờ PB',         r.tkCo||'153'],
      ['TK Chi phí',        r.tkCP||''],
      ['Trạng thái',        r.trangThai||'Đang dùng'],
      ['Ngừng PB',          r.nguyngPB ? 'Có' : 'Không'],
    ] : [
      ['Mã chứng từ',       r.maCT||''],
      ['Nội dung',          r.noiDung||''],
      ['Bộ phận',           r.boPhan||''],
      ['Ngày bắt đầu PB',   r.ngayBD||''],
      ['Tổng giá trị',      fmt(r.tongGT||0) + ' đ'],
      ['Đã phân bổ',        fmt(r.daPhanBo||0) + ' đ'],
      ['Còn lại',           fmt(r.conLai||0) + ' đ'],
      ['Tổng số kỳ',        (r.tongSoKy||0) + ' kỳ'],
      ['Kỳ còn lại',        soKyCL + ' kỳ'],
      ['PB kỳ ' + _kyHienTai, fmt(mucPBKy) + ' đ'],
      ['CL sau PB',         fmt(conLaiSau) + ' đ'],
      ['TK Chờ PB',         r.tkCo||'242'],
      ['TK Chi phí',        r.tkCP||''],
      ['Ngừng PB',          r.nguyngPB ? 'Có' : 'Không'],
    ];

    var tableRows = rows.map(function(row) {
      var isHighlight = row[0].indexOf('PB kỳ') === 0 || row[0] === 'Còn lại' || row[0] === 'Giá trị còn lại';
      return '<tr' + (isHighlight ? ' style="background:#fef9e7"' : '') + '>' +
        '<td style="padding:8px 14px;color:#6b7a8d;font-size:13px;width:180px;border-bottom:1px solid #f0f0f0">' + row[0] + '</td>' +
        '<td style="padding:8px 14px;font-size:13px;font-weight:500;border-bottom:1px solid #f0f0f0;color:' + (isHighlight ? '#e67e22' : 'var(--text)') + '">' + row[1] + '</td>' +
      '</tr>';
    }).join('');

    // Progress bar
    var progressHTML = isCCDC ? (
      '<div style="margin:0 14px 16px;background:#f0f5ff;border-radius:8px;padding:12px 14px">' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;color:#6b7a8d;margin-bottom:6px">' +
          '<span>Tiến độ phân bổ</span><span>' + (r.daPhB||0) + '/' + (r.tongSoKy||0) + ' kỳ (' + pct + '%)</span>' +
        '</div>' +
        '<div style="height:8px;background:#e0e7ef;border-radius:4px;overflow:hidden">' +
          '<div style="height:100%;background:linear-gradient(90deg,#27ae60,#2ecc71);border-radius:4px;width:' + pct + '%;transition:width .4s"></div>' +
        '</div>' +
      '</div>'
    ) : '';

    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.style.zIndex = '3500';
    overlay.innerHTML =
      '<div class="modal" style="max-width:560px">' +
        '<div class="modal-header" style="background:linear-gradient(135deg,#f0f7ff,#f0fff4)">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
            '<div style="width:38px;height:38px;background:var(--primary);border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:16px">' +
              '<i class="fas fa-' + (isCCDC ? 'tools' : 'file-invoice-dollar') + '"></i>' +
            '</div>' +
            '<div>' +
              '<div style="font-size:15px;font-weight:700">' + title + '</div>' +
              '<div style="font-size:12px;color:#6b7a8d">' + (isCCDC ? (r.maCCDC||'') + ' — ' + (r.tenCCDC||'') : (r.maCT||'') + ' — ' + (r.noiDung||'')) + '</div>' +
            '</div>' +
          '</div>' +
          '<button class="modal-close" onclick="this.closest(&quot;.modal-overlay&quot;).remove()">×</button>' +
        '</div>' +
        progressHTML +
        '<div class="modal-body" style="padding:0;max-height:60vh;overflow-y:auto">' +
          '<table style="width:100%;border-collapse:collapse">' + tableRows + '</table>' +
        '</div>' +
        '<div class="modal-footer" style="background:#fafbfc;display:flex;justify-content:space-between;gap:8px">' +
          '<button class="btn btn-danger" ' +
            'data-idx="' + idx + '" data-loai="' + loai + '" ' +
            'onclick="CCDCModule.xoaCCDCBtn(this)">' +
            '<i class="fas fa-trash"></i> Xóa bản ghi' +
          '</button>' +
          '<div style="display:flex;gap:8px">' +
            '<button class="btn btn-light" onclick="this.closest(&quot;.modal-overlay&quot;).remove()">Đóng</button>' +
            '<button class="btn btn-primary" ' +
              'data-idx="' + idx + '" data-loai="' + loai + '" ' +
              'onclick="CCDCModule.suaCCDCBtn(this)">' +
              '<i class="fas fa-edit"></i> Sửa' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
  }

  function xoaCCDCBtn(btn) { xoaCCDC(+btn.dataset.idx, btn.dataset.loai, btn.closest('.modal-overlay')||btn.closest('[style*="z-index"]')); }
  function suaCCDCBtn(btn) { suaCCDC(+btn.dataset.idx, btn.dataset.loai); var ov=btn.closest('.modal-overlay')||btn.closest('[style*="z-index"]'); if(ov)ov.remove(); }

  // Xóa 1 bản ghi CCDC hoặc CPTT
  function xoaCCDC(idx, loai, overlayEl) {
    var name = loai === 'cptt' ? 'chi phí trả trước' : 'CCDC';
    if (!confirm('Xóa bản ghi ' + name + ' này?')) return;
    if (overlayEl) overlayEl.remove();

    var key = loai === 'cptt' ? 'chi-phi-tra-truoc' : 'ccdc-dang-su-dung';

    // Get current list (may include demo fallback)
    var currentList = loai === 'cptt' ? getCPTTList() : getCCDCList();
    currentList.splice(idx, 1);

    // Save back and mark as explicitly managed (no fallback)
    if (loai === 'cptt') _cpttCleared = true;
    else _ccdcCleared = true;

    if (typeof OpeningBalanceModule !== 'undefined') {
      OpeningBalanceModule._setScreenRows(key, currentList);
    }

    // Re-read from the saved list going forward
    if (loai === 'cptt') {
      _cpttCleared = false; // let OpeningBalance manage it now
    } else {
      _ccdcCleared = false;
    }

    if (typeof showToast === 'function') showToast('Đã xóa bản ghi!', 'success');
    refreshContent();
  }

  // Sửa CCDC — mở lại form ghi tăng với dữ liệu đã điền
  function suaCCDC(idx, loai) {
    if (loai === 'cptt') { ghiTangCPTT(); }
    else { formGhiTang(); }
    // TODO: pre-fill form data
  }
  function xemPhieu(idx) { if(typeof showToast==='function') showToast('Xem phiếu #'+idx,'info'); }

  // Xóa toàn bộ dữ liệu (CCDC hoặc CPTT) — kể cả demo fallback
  function xoaTatCaDemo(loai) {
    var label = loai === 'cptt' ? 'Chi phí trả trước' : 'CCDC';
    var key   = loai === 'cptt' ? 'chi-phi-tra-truoc' : 'ccdc-dang-su-dung';
    if (!confirm('Xóa toàn bộ dữ liệu ' + label + '?\nBao gồm dữ liệu demo và dữ liệu đã nhập.\nThao tác này không thể hoàn tác!')) return;

    // Set cleared flag to bypass fallback demo data
    if (loai === 'cptt') _cpttCleared = true;
    else _ccdcCleared = true;

    // Also clear from OpeningBalanceModule storage
    if (typeof OpeningBalanceModule !== 'undefined') {
      OpeningBalanceModule._setScreenRows(key, []);
    }

    // Clear any phieuList entries for this loai
    _phieuList = _phieuList.filter(function(p) {
      if (loai === 'cptt') return p.loai !== 'cptt' && p.loai !== 'cptt-tang';
      return p.loai !== 'ghi-tang' && p.loai !== 'phan-bo' && p.loai !== 'ghi-giam' && p.loai !== 'dieu-chuyen';
    });

    if (typeof showToast === 'function') showToast('Đã xóa toàn bộ dữ liệu ' + label + '!', 'success');
    refreshContent();
  }
  function xoaPhieu(idx) {
    if (!confirm('Xóa phiếu này?')) return;
    _phieuList.splice(idx, 1);
    refreshContent();
  }
  function inBaoCao() { window.print(); }

  function doiKy(ky) { _kyHienTai = ky; refreshContent(); }

  function switchTab(tab) {
    _tab = tab;
    var el = document.getElementById('ccdc-content');
    var tb = document.getElementById('ccdc-tabbar-wrap');
    if (el) el.innerHTML = renderTabContent();
    // re-render tabbar active
    document.querySelectorAll('.ccdc-tab').forEach(function(b){
      b.classList.toggle('active', b.getAttribute('onclick').indexOf("'"+tab+"'")>=0);
    });
  }

  function refreshContent() {
    var el = document.getElementById('ccdc-content');
    if (el) el.innerHTML = renderTabContent();
  }

  function fmt(v) { return typeof fmtMoney==='function' ? fmtMoney(v) : (v||0).toLocaleString('vi-VN'); }

  // FIX: split getCCDCList references (typo from line wrap)
  // Already defined above correctly

  // ============================================================
  // SEARCHABLE SELECT — TK Chi phí & Khoản mục CP (như MISA)
  // ============================================================

  // Lấy danh sách TK từ AppData — lọc loại chi phí + có thể chọn toàn bộ
  function getTKList(filterType) {
    if (typeof AppData === 'undefined' || !AppData.accounts) return [];
    var list = AppData.accounts.slice();
    // Sort by code
    list.sort(function(a, b) { return a.code.localeCompare(b.code); });
    // filterType: 'expense' = ưu tiên hiện TK chi phí trước, nhưng vẫn show tất cả
    if (filterType === 'expense') {
      // TK chi phí lên đầu (6xx, 8xx), còn lại ở dưới
      var expense = list.filter(function(a){ return a.code[0] >= '6' && a.code[0] <= '8'; });
      var others  = list.filter(function(a){ return !(a.code[0] >= '6' && a.code[0] <= '8'); });
      list = expense.concat(others);
    }
    return list;
  }

  function getKhoanMucList() {
    if (typeof AppData !== 'undefined' && AppData.khoanMucCP) return AppData.khoanMucCP;
    return [];
  }

  // Build searchable TK dropdown — hiển thị toàn bộ hệ thống TK
  function buildTKSelect(id, selectedCode, filterType, extraClass, onchangeCallback) {
    var cls = 'tk-select-wrap' + (extraClass ? ' ' + extraClass : '');
    // Find selected TK name for tooltip
    var selName = '';
    if (selectedCode && typeof AppData !== 'undefined' && AppData.accounts) {
      var found = AppData.accounts.filter(function(a){ return a.code === selectedCode; });
      if (found.length) selName = found[0].name;
    }
    return '<div class="' + cls + '" id="wrap-' + id + '">' +
      '<input class="tk-select-input" id="' + id + '" ' +
        'value="' + (selectedCode||'') + '" ' +
        'title="' + (selectedCode && selName ? selectedCode + ' — ' + selName : '') + '" ' +
        'placeholder="Nhập mã hoặc tên TK..." ' +
        'autocomplete="off" ' +
        'data-filter="' + (filterType||'all') + '" ' +
        'data-callback="' + (onchangeCallback||'') + '" ' +
        'oninput="CCDCModule.tkSearch(this)" ' +
        'onfocus="CCDCModule.tkSearch(this)" ' +
        'onblur="CCDCModule.tkBlur(this)" ' +
      '/>' +
      '<div class="tk-dropdown" id="dd-' + id + '" style="display:none">' +
        '<div class="tk-dd-search-bar">' +
          '<input class="tk-dd-search" placeholder="🔍 Tìm theo mã hoặc tên..." ' +
        '<input class="tk-dd-search" placeholder="\xf0\x9f\x94\x8d T\xecm theo m\xe3 ho\u1eb7c t\xean..." ' +
          'data-main="' + id + '" ' +
          'oninput="CCDCModule.tkSearchInDD(this)" ' +
          'onblur="CCDCModule.tkDDBlur(this)" ' +
        '/>' +
          '/>' +
        '</div>' +
        '<div class="tk-dd-header"><span>Số TK</span><span>Tên tài khoản</span></div>' +
        '<div class="tk-dd-list" id="ddlist-' + id + '"></div>' +
        '<div class="tk-dd-footer" id="ddfoot-' + id + '"></div>' +
      '</div>' +
    '</div>';
  }

  function buildKhoanMucSelect(id, selectedMa, onchangeCallback) {
    return '<div class="tk-select-wrap" id="wrap-' + id + '">' +
      '<input class="tk-select-input" id="' + id + '" ' +
        'value="' + (selectedMa||'') + '" ' +
        'placeholder="Khoản mục CP..." ' +
        'autocomplete="off" ' +
        'data-type="khoanmuc" ' +
        'data-callback="' + (onchangeCallback||'') + '" ' +
        'oninput="CCDCModule.tkSearch(this)" ' +
        'onfocus="CCDCModule.tkSearch(this)" ' +
        'onblur="CCDCModule.tkBlur(this)" ' +
      '/>' +
      '<div class="tk-dropdown" id="dd-' + id + '" style="display:none">' +
        '<div class="tk-dd-header"><span>Mã</span><span>Tên khoản mục</span></div>' +
        '<div class="tk-dd-list" id="ddlist-' + id + '"></div>' +
      '</div>' +
    '</div>';
  }

  function tkSearch(input) {
    var id = input.id;
    var term = input.value.toLowerCase().trim();
    var dd = document.getElementById('dd-' + id);
    if (!dd) return;
    // Always show dropdown on focus
    dd.style.display = 'block';
    _tkRenderList(id, term, input.dataset.type === 'khoanmuc', input.dataset.filter || 'all');
  }

  // Search inside the dropdown's own search bar
  function tkSearchInDD(searchInput) {
    var mainId = searchInput.dataset.main || '';
    var term = searchInput.value.toLowerCase().trim();
    var mainInput = document.getElementById(mainId);
    var filterType = mainInput ? (mainInput.dataset.filter || 'all') : 'all';
    var isKM = mainInput ? (mainInput.dataset.type === 'khoanmuc') : false;
    _tkRenderList(mainId, term, isKM, filterType);
  }

  function tkDDBlur(searchInput) {
    // Allow mousedown in list to fire before hiding
    setTimeout(function() {
      var mainId = searchInput.dataset.main || '';
      var dd = document.getElementById('dd-' + mainId);
      if (dd) dd.style.display = 'none';
    }, 250);
  }

  function _tkRenderList(id, term, isKhoanMuc, filterType) {
    var ddList = document.getElementById('ddlist-' + id);
    var ddFoot = document.getElementById('ddfoot-' + id);
    if (!ddList) return;

    if (isKhoanMuc) {
      var kmItems = getKhoanMucList().filter(function(k){
        return !term || k.ma.toLowerCase().indexOf(term)>=0 || k.ten.toLowerCase().indexOf(term)>=0;
      });
      ddList.innerHTML = kmItems.map(function(k){
        return '<div class="tk-dd-item" data-id="' + id + '" data-ma="' + k.ma + '" data-ten="' + encodeURIComponent(k.ten) + '" onmousedown="CCDCModule.tkPickKM(this)">' +
          '<span class="tk-code">' + k.ma + '</span><span>' + k.ten + '</span>' +
        '</div>';
      }).join('') + (kmItems.length === 0 ? '<div class="tk-dd-empty">Không tìm thấy khoản mục</div>' : '');
      if (ddFoot) ddFoot.textContent = kmItems.length + ' khoản mục';
    } else {
      var allTK = getTKList(filterType);
      var tkItems = allTK.filter(function(a){
        if (!term) return true;
        return a.code.indexOf(term) >= 0 || a.name.toLowerCase().indexOf(term) >= 0;
      });
      // Limit display but show count
      var display = tkItems.slice(0, 80);
      ddList.innerHTML = display.map(function(a){
        var isParent = !a.parent;
        var style = isParent
          ? 'font-weight:700;background:#f8fafc'
          : 'padding-left:20px';
        var typeTag = a.type ? '<span class="tk-type-tag tk-type-' + a.type + '">' + ({asset:'TS',liability:'NPT',equity:'VCS',revenue:'DT',expense:'CP'}[a.type]||a.type) + '</span>' : '';
        return '<div class="tk-dd-item" style="' + style + '" ' +
          'data-id="' + id + '" data-code="' + a.code + '" data-name="' + encodeURIComponent(a.name) + '" ' +
          'onmousedown="CCDCModule.tkPickTK(this)">' +
          '<span class="tk-code">' + a.code + '</span>' +
          '<span class="tk-name">' + a.name + typeTag + '</span>' +
        '</div>';
      }).join('') + (tkItems.length === 0 ? '<div class="tk-dd-empty">Không tìm thấy tài khoản</div>' : '');
      if (ddFoot) ddFoot.textContent = 'Hiển thị ' + Math.min(display.length, tkItems.length) + '/' + allTK.length + ' tài khoản' + (tkItems.length < allTK.length ? ' (lọc: ' + tkItems.length + ')' : '');
    }
  }

  function tkSelectTK(id, code, name) {
    var input = document.getElementById(id);
    if (input) {
      input.value = code;
      input.title = code + ' — ' + name;
    }
    var dd = document.getElementById('dd-' + id);
    if (dd) dd.style.display = 'none';
    // Trigger callback if any
    var cb = input && input.dataset.callback;
    if (cb && typeof CCDCModule[cb] === 'function') CCDCModule[cb](id, code);
    // If it's a PB thiết lập row, recalc
    if (id.indexOf('gt-tkcp-') === 0) gtCheckTyLe();
  }

  function tkSelectKM(id, ma, ten) {
    var input = document.getElementById(id);
    if (input) { input.value = ma; input.title = ma + ' — ' + ten; }
    var dd = document.getElementById('dd-' + id);
    if (dd) dd.style.display = 'none';
  }

  function tkBlur(input) {
    // Delay hide to allow mousedown to fire first
    setTimeout(function() {
      var dd = document.getElementById('dd-' + input.id);
      if (dd) dd.style.display = 'none';
    }, 200);
  }


  function tkPickTK(el) {
    var id = el.dataset.id;
    var code = el.dataset.code;
    var name = decodeURIComponent(el.dataset.name);
    tkSelectTK(id, code, name);
  }
  function tkPickKM(el) {
    var id = el.dataset.id;
    tkSelectKM(id, el.dataset.ma, el.dataset.ten);
  }

  return {
    render: render, switchTab: switchTab, doiKy: doiKy,
    openNghiepVu: openNghiepVu,
    luuGhiTang: luuGhiTang, luuGhiGiam: luuGhiGiam, luuDieuChuyen: luuDieuChuyen,
    luuPhieu: luuPhieu,
    phanBoTatCa: phanBoTatCa, phanBoMotCai: phanBoMotCai,
    phanBoTatCaCPTT: phanBoTatCaCPTT, phanBoCPTTMotCai: phanBoCPTTMotCai,
    formPhanBo: formPhanBo, pbSwitchTab: pbSwitchTab, pbDoiKy: pbDoiKy,
    pbReload: pbReload, pbChangeMuc: pbChangeMuc, pbRemoveRow: pbRemoveRow,
    pbLuu: pbLuu, pbLuuVaIn: pbLuuVaIn, pbXuatExcel: pbXuatExcel,
    phanBoTatCaCPTT: phanBoTatCaCPTT, phanBoCPTTMotCai: phanBoCPTTMotCai,
    ghiTangCPTT: ghiTangCPTT,
    cpttSwitchTab: cpttSwitchTab, cpttCalc: cpttCalc, cpttFillDT: cpttFillDT,
    cpttCheckTyLe: cpttCheckTyLe, cpttAddThietLap: cpttAddThietLap, cpttXoaHetThietLap: cpttXoaHetThietLap,
    cpttChonCT: cpttChonCT, cpttRemoveTapHop: cpttRemoveTapHop, cpttLuu: cpttLuu,
    xemChiTiet: xemChiTiet, xoaCCDC: xoaCCDC, suaCCDC: suaCCDC,
    xoaTatCaDemo: xoaTatCaDemo, xoaCCDCBtn: xoaCCDCBtn, suaCCDCBtn: suaCCDCBtn,
    xemPhieu: xemPhieu, xoaPhieu: xoaPhieu,
    inBaoCao: inBaoCao,
    // Ghi tăng form methods
    gtSwitchTab: gtSwitchTab, gtCalc: gtCalc, gtSyncThanhTien: gtSyncThanhTien,
    gtCheckTyLe: gtCheckTyLe, gtFillBoPhan: gtFillBoPhan, gtFillDoiTuong: gtFillDoiTuong,
    gtAddDonVi: gtAddDonVi, gtXoaHetDonVi: gtXoaHetDonVi,
    gtAddThietLap: gtAddThietLap, gtXoaHetThietLap: gtXoaHetThietLap,
    gtAddNguonGoc: gtAddNguonGoc, gtChonCT: gtChonCT, gtLayTuChungTu: gtLayTuChungTu,
    buildTKSelect: buildTKSelect, buildKhoanMucSelect: buildKhoanMucSelect,
    tkSearch: tkSearch, tkSearchInDD: tkSearchInDD, tkDDBlur: tkDDBlur,
    tkSelectTK: tkSelectTK, tkSelectKM: tkSelectKM, tkBlur: tkBlur, _tkRenderList: _tkRenderList,
    ctFilterChange: ctFilterChange, ctSearch: ctSearch, ctCheckAll: ctCheckAll, ctDongY: ctDongY, _doFilter: _doFilter,
    ctToggleRow: ctToggleRow, ctRowChange: ctRowChange,
    ctCancelPicker: function(){ _ctTkNoFilter = null; var ov = document.getElementById('ct-picker-overlay'); if(ov) ov.remove(); },
  };
})();

function renderCCDC() {
  document.getElementById('pageContent').innerHTML = '<div class="page-inner">' + CCDCModule.render() + '</div>';
}
