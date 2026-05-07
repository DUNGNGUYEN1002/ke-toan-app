// ============================================================
// MODULE: TIỀN GỬI NGÂN HÀNG (Bank) — Phỏng theo MISA AMIS
// ============================================================
// Khác với Tiền mặt:
//  - Phiếu thu = Giấy báo CÓ (GBC) | Phiếu chi = Ủy nhiệm chi (UNC)
//  - Theo dõi theo TÀI KHOẢN NGÂN HÀNG (Vietcombank, BIDV, Techcombank...)
//  - Có chức năng ĐỐI CHIẾU NGÂN HÀNG (so sánh sổ KT vs sao kê NH)
//  - Có chức năng CHUYỂN TIỀN NỘI BỘ (NH này → NH khác)
// ============================================================

var BankModule = (function () {

  // ============================================================
  // DANH MỤC NGHIỆP VỤ — 13 Thu + 13 Chi qua TGNH
  // ============================================================
  var NGHIEP_VU = {
    // ============== THU TGNH ==============
    'thu-kh-ung-truoc': {
      label:'Khách hàng ứng trước tiền mua hàng',
      loai:'thu', icon:'fas fa-hand-holding-usd',
      tkNo:'1121', tkCo:'131',
      doiTuongType:'customer',
      caseInfo:'Nợ TK 112 / Có TK 131 (ứng trước)'
    },
    'thu-theo-hd': {
      label:'Thu tiền theo hóa đơn',
      loai:'thu', icon:'fas fa-file-invoice',
      tkNo:'1121', tkCo:'131',
      doiTuongType:'customer',
      doiTruCongNo:true, hoaDonType:'sales',
      caseInfo:'Nợ TK 112 / Có TK 131 — Đối trừ công nợ phải thu'
    },
    'thu-theo-hd-nhieu-kh': {
      label:'Thu tiền theo hóa đơn nhiều khách hàng',
      loai:'thu', icon:'fas fa-users',
      tkNo:'1121', tkCo:'131',
      doiTuongType:'customer',
      doiTruCongNo:true, hoaDonType:'sales', multiPartner:true,
      caseInfo:'Nợ TK 112 / Có TK 131 (nhiều khách)'
    },
    'thu-hoan-thue': {
      label:'Hoàn thuế GTGT',
      loai:'thu', icon:'fas fa-file-import',
      tkNo:'1121', tkCo:'1331',
      doiTuongType:'free',
      caseInfo:'Nợ TK 112 / Có TK 1331'
    },
    'thu-hoan-ung': {
      label:'Thu hoàn ứng sau khi quyết toán tạm ứng',
      loai:'thu', icon:'fas fa-undo',
      tkNo:'1121', tkCo:'141',
      doiTuongType:'employee',
      caseInfo:'Nợ TK 112 / Có TK 141'
    },
    'thu-vay': {
      label:'Nhận tiền vay',
      loai:'thu', icon:'fas fa-coins',
      tkNo:'1121', tkCo:'341',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 112 / Có TK 341'
    },
    'thu-lai-tien-gui': {
      label:'Thu lãi tiền gửi / lãi đầu tư tài chính',
      loai:'thu', icon:'fas fa-percentage',
      tkNo:'1121', tkCo:'515',
      doiTuongType:'bank',
      caseInfo:'Nợ TK 112 / Có TK 515'
    },
    'thu-hoi-cho-vay': {
      label:'Thu hồi các khoản cho vay',
      loai:'thu', icon:'fas fa-money-check',
      tkNo:'1121', tkCo:'1283',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 112 / Có TK 1283'
    },
    'thu-ban-hang-tt': {
      label:'Bán hàng thu tiền ngay qua TGNH',
      loai:'thu', icon:'fas fa-cash-register',
      tkNo:'1121', tkCo:'511',
      doiTuongType:'customer', coVAT:true,
      caseInfo:'Nợ TK 112 / Có TK 511, 3331'
    },
    'thu-gop-von': {
      label:'Nhận góp vốn qua TGNH',
      loai:'thu', icon:'fas fa-handshake',
      tkNo:'1121', tkCo:'411',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 112 / Có TK 411'
    },
    'thu-thanh-ly': {
      label:'Thu thanh lý, nhượng bán TSCĐ/CCDC',
      loai:'thu', icon:'fas fa-recycle',
      tkNo:'1121', tkCo:'711',
      doiTuongType:'customer', coVAT:true,
      caseInfo:'Nợ TK 112 / Có TK 711, 3331'
    },
    'thu-noi-bo': {
      label:'Nhận chuyển từ chi nhánh khác',
      loai:'thu', icon:'fas fa-exchange-alt',
      tkNo:'1121', tkCo:'1361',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 112 / Có TK 1361'
    },
    'thu-khac': {
      label:'Thu khác qua TGNH',
      loai:'thu', icon:'fas fa-ellipsis-h',
      tkNo:'1121', tkCo:'711',
      doiTuongType:'free',
      caseInfo:'Nợ TK 112 / Có TK 711 (hoặc TK khác)'
    },

    // ============== CHI TGNH ==============
    'chi-tra-ncc-truoc': {
      label:'Trả trước tiền hàng cho NCC (không theo HĐ)',
      loai:'chi', icon:'fas fa-hand-holding-usd',
      tkNo:'331', tkCo:'1121',
      doiTuongType:'supplier',
      caseInfo:'Nợ TK 331 (ứng trước) / Có TK 112'
    },
    'chi-tra-ncc-hd': {
      label:'Trả tiền NCC theo hóa đơn',
      loai:'chi', icon:'fas fa-file-invoice-dollar',
      tkNo:'331', tkCo:'1121',
      doiTuongType:'supplier',
      doiTruCongNo:true, hoaDonType:'purchase',
      caseInfo:'Nợ TK 331 / Có TK 112 — Đối trừ công nợ phải trả'
    },
    'tam-ung-nv': {
      label:'Tạm ứng cho nhân viên qua TGNH',
      loai:'chi', icon:'fas fa-user-clock',
      tkNo:'141', tkCo:'1121',
      doiTuongType:'employee',
      caseInfo:'Nợ TK 141 / Có TK 112'
    },
    'chi-cho-vay': {
      label:'Chi cho vay qua TGNH',
      loai:'chi', icon:'fas fa-money-bill-transfer',
      tkNo:'1283', tkCo:'1121',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 1283 / Có TK 112'
    },
    'chi-nop-thue-nk': {
      label:'Nộp thuế GTGT hàng nhập khẩu',
      loai:'chi', icon:'fas fa-file-import',
      tkNo:'33312', tkCo:'1121',
      doiTuongType:'free',
      caseInfo:'Nợ TK 33312 / Có TK 112'
    },
    'chi-nop-thue-tndn': {
      label:'Nộp thuế TNDN tạm tính',
      loai:'chi', icon:'fas fa-file-invoice',
      tkNo:'3334', tkCo:'1121',
      doiTuongType:'free',
      caseInfo:'Nợ TK 3334 / Có TK 112'
    },
    'chi-nop-thue': {
      label:'Nộp các loại thuế khác (GTGT, TTĐB, TNCN…)',
      loai:'chi', icon:'fas fa-file-signature',
      tkNo:'333', tkCo:'1121',
      doiTuongType:'free',
      caseInfo:'Nợ TK 333x / Có TK 112'
    },
    'chi-tra-luong': {
      label:'Trả lương qua TGNH',
      loai:'chi', icon:'fas fa-money-check-alt',
      tkNo:'334', tkCo:'1121',
      doiTuongType:'free',
      caseInfo:'Nợ TK 334 / Có TK 112'
    },
    'chi-tra-vay': {
      label:'Trả các khoản vay',
      loai:'chi', icon:'fas fa-hand-holding',
      tkNo:'341', tkCo:'1121',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 341 / Có TK 112'
    },
    'chi-noi-bo': {
      label:'Chuyển tiền cho chi nhánh khác',
      loai:'chi', icon:'fas fa-exchange-alt',
      tkNo:'1361', tkCo:'1121',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 1361 / Có TK 112'
    },
    'chi-bao-hiem': {
      label:'Nộp bảo hiểm qua chuyển khoản',
      loai:'chi', icon:'fas fa-shield-alt',
      tkNo:'3383', tkCo:'1121',
      doiTuongType:'free',
      caseInfo:'Nợ TK 3383, 3384 / Có TK 112'
    },
    'chi-phi-nh': {
      label:'Phí dịch vụ ngân hàng',
      loai:'chi', icon:'fas fa-receipt',
      tkNo:'6428', tkCo:'1121',
      doiTuongType:'bank',
      caseInfo:'Nợ TK 6428 / Có TK 112'
    },
    'chi-mua-vpp': {
      label:'Chi mua hàng/dịch vụ qua TGNH',
      loai:'chi', icon:'fas fa-shopping-bag',
      tkNo:'642', tkCo:'1121',
      doiTuongType:'supplier', coVAT:true,
      caseInfo:'Nợ TK 6xx, 1331 / Có TK 112'
    },
    'chi-khac': {
      label:'Chi khác qua TGNH',
      loai:'chi', icon:'fas fa-ellipsis-h',
      tkNo:'811', tkCo:'1121',
      doiTuongType:'free',
      caseInfo:'Nợ TK 811 (hoặc TK khác) / Có TK 112'
    }
  };

  // ============================================================
  // STATE
  // ============================================================
  var _tab = 'quy-trinh';
  var _filterLoai = 'all', _filterTK = 'all', _filterFromDate = null, _filterToDate = null, _filterSearch = '';
  var _form = null;

  // ============================================================
  // HELPERS
  // ============================================================
  function fmt(n){ n = Math.round(+n||0); return n.toLocaleString('vi-VN'); }
  function parseDate(s){
    if (!s) return null;
    var p = s.split('/'); if (p.length===3) return new Date(+p[2],+p[1]-1,+p[0]);
    var p2 = s.split('-'); if (p2.length>=3) return new Date(+p2[0],+p2[1]-1,+p2[2]);
    return null;
  }
  function toISODate(s){
    if (!s) return '';
    var p = s.split('/'); if (p.length===3) return p[2]+'-'+('0'+p[1]).slice(-2)+'-'+('0'+p[0]).slice(-2);
    if (s.indexOf('-')>=0) return s.slice(0,10);
    return '';
  }
  function fromISODate(iso){
    if (!iso) return '';
    var p = iso.split('-'); if (p.length!==3) return iso;
    return p[2]+'/'+p[1]+'/'+p[0];
  }
  function todayStr(){
    var d = new Date();
    return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear();
  }
  function nextSoCT(loai){
    // Phiếu thu TGNH = GBC (Giấy báo Có), phiếu chi = UNC (Ủy nhiệm chi)
    var prefix = loai==='thu'?'GBC':'UNC', max = 0;
    (AppData.bankVouchers||[]).forEach(function(v){
      if (v.id && v.id.indexOf(prefix)===0) {
        var n = parseInt(v.id.slice(prefix.length))||0;
        if (n>max) max = n;
      }
    });
    return prefix + ('00000'+(max+1)).slice(-5);
  }
  function getTK(ma){ return (AppData.bankAccounts||[]).find(function(b){return b.ma===ma;}); }
  function getNV(k){ return NGHIEP_VU[k]; }

  function tinhSoDuTK(maTK){
    var tk = getTK(maTK);
    if (!tk) return 0;
    var sd = tk.soDuDK||0;
    (AppData.bankVouchers||[]).forEach(function(v){
      if (v.tkNH!==maTK || !v.daGhiSo) return;
      if (v.loai==='thu') sd += +v.tongTien||0;
      else sd -= +v.tongTien||0;
    });
    return sd;
  }

  // ============================================================
  // RENDER MAIN
  // ============================================================
  function render(){
    document.getElementById('pageContent').innerHTML =
      '<div class="cash-page bank-page">' +
        renderHeaderStats() +
        renderTabBar() +
        '<div id="bank-content">' + renderTabContent() + '</div>' +
      '</div>';
  }

  function renderHeaderStats(){
    var totalSoDu = (AppData.bankAccounts||[]).reduce(function(s,b){return s+tinhSoDuTK(b.ma);},0);
    var thisMonth = new Date(), firstDay = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1);
    var thu=0, chi=0, count=0;
    (AppData.bankVouchers||[]).forEach(function(v){
      var d = parseDate(v.ngayCT);
      if (d && d>=firstDay) {
        count++;
        if (v.loai==='thu') thu += +v.tongTien||0;
        else chi += +v.tongTien||0;
      }
    });
    return '<div class="cash-stats">' +
      '<div class="cash-stat-card stat-balance"><div class="stat-icon"><i class="fas fa-university"></i></div>' +
      '<div class="stat-info"><div class="stat-label">Số dư các TK ngân hàng</div><div class="stat-value">'+fmt(totalSoDu)+' đ</div></div></div>' +
      '<div class="cash-stat-card stat-thu"><div class="stat-icon"><i class="fas fa-arrow-down"></i></div>' +
      '<div class="stat-info"><div class="stat-label">Thu tháng này</div><div class="stat-value">+'+fmt(thu)+' đ</div></div></div>' +
      '<div class="cash-stat-card stat-chi"><div class="stat-icon"><i class="fas fa-arrow-up"></i></div>' +
      '<div class="stat-info"><div class="stat-label">Chi tháng này</div><div class="stat-value">−'+fmt(chi)+' đ</div></div></div>' +
      '<div class="cash-stat-card stat-net"><div class="stat-icon"><i class="fas fa-balance-scale"></i></div>' +
      '<div class="stat-info"><div class="stat-label">Chênh lệch tháng</div><div class="stat-value">'+(thu-chi>=0?'+':'')+fmt(thu-chi)+' đ</div></div></div>' +
    '</div>';
  }

  function renderTabBar(){
    var tabs = [
      {key:'quy-trinh', label:'Quy trình nghiệp vụ', icon:'fas fa-project-diagram'},
      {key:'phieu',     label:'Giấy báo / UNC',      icon:'fas fa-file-invoice'},
      {key:'so-tien-gui',label:'Sổ tiền gửi NH',     icon:'fas fa-book'},
      {key:'doi-chieu', label:'Đối chiếu NH',        icon:'fas fa-balance-scale'},
      {key:'bao-cao',   label:'Báo cáo',             icon:'fas fa-chart-line'}
    ];
    return '<div class="cash-tab-bar">' +
      tabs.map(function(t){
        return '<button class="cash-tab'+(_tab===t.key?' active':'')+'" onclick="BankModule.switchTab(\''+t.key+'\')">' +
          '<i class="'+t.icon+'"></i> '+t.label+'</button>';
      }).join('') + '</div>';
  }

  function renderTabContent(){
    if (_tab==='quy-trinh') return renderQuyTrinh();
    if (_tab==='phieu')     return renderPhieuList();
    if (_tab==='so-tien-gui')return renderSoTienGui();
    if (_tab==='doi-chieu') return renderDoiChieu();
    if (_tab==='bao-cao')   return renderBaoCao();
    return '';
  }

  function switchTab(t){
    _tab = t;
    document.getElementById('bank-content').innerHTML = renderTabContent();
    var bar = document.querySelector('.bank-page .cash-tab-bar');
    if (bar) bar.outerHTML = renderTabBar();
  }

  // ============================================================
  // TAB 1: QUY TRÌNH NGHIỆP VỤ
  // ============================================================
  function renderQuyTrinh(){
    var nvThu = [], nvChi = [];
    Object.keys(NGHIEP_VU).forEach(function(k){
      var nv = NGHIEP_VU[k];
      var item = {key:k, ten:nv.label, icon:nv.icon, info:nv.caseInfo};
      if (nv.loai==='thu') nvThu.push(item); else nvChi.push(item);
    });

    function renderCol(title, icon, list, klass){
      return '<div class="qt-col '+klass+'">' +
        '<div class="qt-col-header"><i class="'+icon+'"></i> '+title +
        '<span class="qt-count">'+list.length+' nghiệp vụ</span></div>' +
        '<div class="qt-nv-list">' +
          list.map(function(it){
            return '<div class="qt-nv-item" onclick="BankModule.openPhieu(\''+it.key+'\')">' +
              '<div class="qt-nv-icon"><i class="'+it.icon+'"></i></div>' +
              '<div class="qt-nv-info">' +
                '<div class="qt-nv-ten">'+it.ten+'</div>' +
                '<div class="qt-nv-dk">'+it.info+'</div>' +
              '</div>' +
              '<i class="fas fa-chevron-right qt-nv-arrow"></i>' +
            '</div>';
          }).join('') +
        '</div></div>';
    }

    // Thêm khu vực "Chuyển tiền nội bộ" và "Đối chiếu NH" làm tools nhanh
    var quickTools = '<div class="bank-tools">' +
      '<div class="bank-tool" onclick="BankModule.openChuyenNoiBo()">' +
        '<i class="fas fa-exchange-alt"></i>' +
        '<div><div class="bt-ten">Chuyển khoản nội bộ</div>' +
        '<div class="bt-mo">Chuyển từ TK NH này sang TK NH khác (cùng đơn vị)</div></div>' +
      '</div>' +
      '<div class="bank-tool" onclick="BankModule.switchTab(\'doi-chieu\')">' +
        '<i class="fas fa-balance-scale"></i>' +
        '<div><div class="bt-ten">Đối chiếu ngân hàng</div>' +
        '<div class="bt-mo">So khớp sổ kế toán với sao kê NH</div></div>' +
      '</div>' +
    '</div>';

    return '<div class="cash-quytrinh">' +
      '<div class="qt-intro"><i class="fas fa-info-circle"></i> ' +
      '<span>Phân hệ Tiền gửi quản lý các nghiệp vụ qua tài khoản ngân hàng (UNC, Giấy báo Có/Nợ). ' +
      'Tự động sinh định khoản chuẩn TT133/TT200 và hỗ trợ đối trừ công nợ.</span></div>' +
      quickTools +
      '<div class="qt-grid">' +
        renderCol('THU QUA TGNH (Giấy báo Có)', 'fas fa-arrow-down', nvThu, 'qt-col-thu') +
        renderCol('CHI QUA TGNH (UNC)', 'fas fa-arrow-up', nvChi, 'qt-col-chi') +
      '</div></div>';
  }

  // ============================================================
  // TAB 2: DANH SÁCH PHIẾU
  // ============================================================
  function renderPhieuList(){
    var list = filterPhieu(AppData.bankVouchers||[]);

    var header = '<div class="cash-toolbar">' +
      '<div class="ct-filters">' +
        '<select class="ct-filter-select" onchange="BankModule.setFilter(\'loai\', this.value)">' +
          '<option value="all"'+(_filterLoai==='all'?' selected':'')+'>Tất cả</option>' +
          '<option value="thu"'+(_filterLoai==='thu'?' selected':'')+'>Giấy báo Có (Thu)</option>' +
          '<option value="chi"'+(_filterLoai==='chi'?' selected':'')+'>UNC (Chi)</option>' +
        '</select>' +
        '<select class="ct-filter-select" onchange="BankModule.setFilter(\'tk\', this.value)">' +
          '<option value="all">Tất cả TK NH</option>' +
          (AppData.bankAccounts||[]).map(function(b){
            return '<option value="'+b.ma+'"'+(_filterTK===b.ma?' selected':'')+'>'+b.nganHang+' - '+b.soTK+'</option>';
          }).join('') +
        '</select>' +
        '<input type="date" class="ct-filter-date"'+(_filterFromDate?' value="'+_filterFromDate+'"':'') +
          ' onchange="BankModule.setFilter(\'from\', this.value)"/>' +
        '<input type="date" class="ct-filter-date"'+(_filterToDate?' value="'+_filterToDate+'"':'') +
          ' onchange="BankModule.setFilter(\'to\', this.value)"/>' +
        '<input type="text" class="ct-filter-text" placeholder="Tìm kiếm..." value="'+_filterSearch+'"' +
          ' oninput="BankModule.setFilter(\'q\', this.value)"/>' +
      '</div>' +
      '<div class="ct-actions">' +
        '<button class="btn btn-light btn-sm" onclick="BankModule.openPhieu(null, \'thu\')"><i class="fas fa-plus"></i> Giấy báo Có</button>' +
        '<button class="btn btn-primary btn-sm" onclick="BankModule.openPhieu(null, \'chi\')"><i class="fas fa-plus"></i> UNC</button>' +
      '</div></div>';

    var rows = list.length ? list.map(function(v){
      var nv = getNV(v.nghiepVu)||{label:'(không xác định)'};
      var tk = getTK(v.tkNH);
      return '<tr>' +
        '<td><span class="badge-pill '+(v.loai==='thu'?'badge-success':'badge-danger')+'">' +
          (v.loai==='thu'?'<i class="fas fa-arrow-down"></i> GBC':'<i class="fas fa-arrow-up"></i> UNC')+'</span></td>' +
        '<td><b>'+v.id+'</b></td>' +
        '<td>'+v.ngayCT+'</td>' +
        '<td><b>'+(tk?tk.nganHang:v.tkNH)+'</b><div class="cell-sub">'+(tk?tk.soTK:'')+'</div></td>' +
        '<td><div class="cell-nv">'+nv.label+'</div>' +
          '<div class="cell-sub">'+(v.tenDoiTuong||'')+'</div></td>' +
        '<td>'+(v.lyDo||'')+'</td>' +
        '<td class="num"><b style="color:'+(v.loai==='thu'?'var(--success)':'var(--danger)')+'">' +
          (v.loai==='thu'?'+':'−')+fmt(v.tongTien)+'</b></td>' +
        '<td>' +
          (v.daGhiSo
            ? '<span class="badge-pill badge-success" style="font-size:10.5px"><i class="fas fa-check"></i> Ghi sổ</span>'
            : '<span class="badge-pill" style="background:#f4b400;color:#fff;font-size:10.5px">Chưa ghi</span>')+
          (v.daDoiChieu
            ? ' <span class="badge-pill" style="background:#1e88e5;color:#fff;font-size:10.5px"><i class="fas fa-link"></i> Đối chiếu</span>'
            : '') +
        '</td>' +
        '<td>' +
          '<button class="act-btn" onclick="BankModule.viewPhieu(\''+v.id+'\')" title="Xem"><i class="fas fa-eye"></i></button>' +
          '<button class="act-btn" onclick="BankModule.editPhieu(\''+v.id+'\')" title="Sửa"><i class="fas fa-edit"></i></button>' +
          '<button class="act-btn" onclick="CloneModule.showMenu(event,\'bank\',\''+v.id+'\')" title="Nhân bản" style="color:#9b59b6"><i class="fas fa-copy"></i></button>' +
          '<button class="act-btn danger" onclick="BankModule.deletePhieu(\''+v.id+'\')" title="Xóa"><i class="fas fa-trash"></i></button>' +
        '</td></tr>';
    }).join('')
    : '<tr><td colspan="9" class="ob-empty"><i class="fas fa-inbox"></i><br>Chưa có chứng từ nào.</td></tr>';

    return '<div class="card cash-card"><div class="card-body" style="padding:0">' +
      header +
      '<div class="table-wrap"><table class="data-table cash-table">' +
        '<thead><tr><th>Loại</th><th>Số CT</th><th>Ngày</th><th>TK ngân hàng</th>' +
        '<th>Nghiệp vụ / Đối tượng</th><th>Lý do</th><th class="num">Số tiền</th>' +
        '<th>Trạng thái</th><th style="width:120px">Thao tác</th></tr></thead>' +
        '<tbody>'+rows+'</tbody></table></div>' +
      '<div class="cash-summary">' +
        '<span>Tổng số: <b>'+list.length+'</b> chứng từ</span>' +
        '<span>Thu: <b style="color:var(--success)">+'+
          fmt(list.filter(function(v){return v.loai==='thu';}).reduce(function(s,v){return s+(+v.tongTien||0);},0))+'</b></span>' +
        '<span>Chi: <b style="color:var(--danger)">−'+
          fmt(list.filter(function(v){return v.loai==='chi';}).reduce(function(s,v){return s+(+v.tongTien||0);},0))+'</b></span>' +
      '</div></div></div>';
  }

  function filterPhieu(list){
    return list.filter(function(v){
      if (_filterLoai!=='all' && v.loai!==_filterLoai) return false;
      if (_filterTK!=='all' && v.tkNH!==_filterTK) return false;
      if (_filterFromDate) { var d = parseDate(v.ngayCT); if (d && d < new Date(_filterFromDate)) return false; }
      if (_filterToDate) { var d = parseDate(v.ngayCT); var td = new Date(_filterToDate); td.setHours(23,59,59); if (d && d > td) return false; }
      if (_filterSearch) {
        var s = _filterSearch.toLowerCase();
        var hay = [v.id,v.lyDo,v.tenDoiTuong,v.soUNC,v.soGBC].filter(Boolean).join(' ').toLowerCase();
        if (hay.indexOf(s)<0) return false;
      }
      return true;
    }).sort(function(a,b){
      var da = parseDate(a.ngayCT), db = parseDate(b.ngayCT);
      return (db?db.getTime():0) - (da?da.getTime():0);
    });
  }

  function setFilter(key, val){
    if (key==='loai') _filterLoai = val;
    else if (key==='tk') _filterTK = val;
    else if (key==='from') _filterFromDate = val;
    else if (key==='to') _filterToDate = val;
    else if (key==='q') _filterSearch = val;
    document.getElementById('bank-content').innerHTML = renderPhieuList();
  }

  // ============================================================
  // TAB 3: SỔ TIỀN GỬI NGÂN HÀNG (Mẫu S08-DNN)
  // ============================================================
  function renderSoTienGui(){
    var maTK = _filterTK==='all' ? (AppData.bankAccounts[0]||{}).ma : _filterTK;
    var tk = getTK(maTK);
    if (!tk) return '<div class="ob-empty" style="padding:40px">Chưa có TK ngân hàng nào.</div>';

    var phieus = (AppData.bankVouchers||[])
      .filter(function(v){return v.tkNH===maTK;})
      .sort(function(a,b){
        var da = parseDate(a.ngayCT), db = parseDate(b.ngayCT);
        return (da?da.getTime():0) - (db?db.getTime():0);
      });

    var soDu = tk.soDuDK||0, totalThu = 0, totalChi = 0;
    var rows = '<tr class="row-opening"><td colspan="3"><b>Số dư đầu kỳ</b></td>' +
      '<td colspan="3"></td><td class="num"></td><td class="num"></td>' +
      '<td class="num"><b>'+fmt(soDu)+'</b></td></tr>';

    phieus.forEach(function(v, idx){
      var thu = v.loai==='thu'?(+v.tongTien||0):0;
      var chi = v.loai==='chi'?(+v.tongTien||0):0;
      soDu = soDu + thu - chi;
      totalThu += thu; totalChi += chi;
      rows += '<tr>' +
        '<td>'+(idx+1)+'</td>' +
        '<td>'+v.ngayCT+'</td>' +
        '<td><b>'+v.id+'</b></td>' +
        '<td>'+(v.lyDo||'')+'<div class="cell-sub">'+(v.tenDoiTuong||'')+'</div></td>' +
        '<td>'+((v.chiTiet&&v.chiTiet[0]&&v.chiTiet[0].tkNo)||'')+'</td>' +
        '<td>'+((v.chiTiet&&v.chiTiet[0]&&v.chiTiet[0].tkCo)||'')+'</td>' +
        '<td class="num">'+(thu?'<b style="color:var(--success)">+'+fmt(thu)+'</b>':'')+'</td>' +
        '<td class="num">'+(chi?'<b style="color:var(--danger)">−'+fmt(chi)+'</b>':'')+'</td>' +
        '<td class="num">'+fmt(soDu)+'</td></tr>';
    });

    rows += '<tr class="row-total"><td colspan="6"><b>Cộng phát sinh</b></td>' +
      '<td class="num"><b style="color:var(--success)">+'+fmt(totalThu)+'</b></td>' +
      '<td class="num"><b style="color:var(--danger)">−'+fmt(totalChi)+'</b></td>' +
      '<td class="num"><b>'+fmt(soDu)+'</b></td></tr>';

    return '<div class="card cash-card">' +
      '<div class="card-header" style="padding:14px 18px">' +
        '<div><span class="card-title"><i class="fas fa-book"></i> Sổ tiền gửi ngân hàng — Mẫu S08-DNN</span>' +
        '<div style="font-size:12px;color:#6b7a8d;margin-top:2px">Ngân hàng: <b>'+tk.nganHang+
        '</b> | Số TK: <b>'+tk.soTK+'</b> | Loại tiền: <b>'+tk.loaiTien+'</b></div></div>' +
        '<select class="form-control" style="width:280px" onchange="BankModule.setFilter(\'tk\', this.value)">' +
          (AppData.bankAccounts||[]).map(function(b){
            return '<option value="'+b.ma+'"'+(b.ma===maTK?' selected':'')+'>'+b.nganHang+' - '+b.soTK+'</option>';
          }).join('') + '</select>' +
      '</div>' +
      '<div class="card-body" style="padding:0">' +
      '<div class="table-wrap"><table class="data-table cash-soquy">' +
        '<thead><tr><th>STT</th><th>Ngày</th><th>Số CT</th><th>Diễn giải</th>' +
        '<th>TK Nợ</th><th>TK Có</th><th class="num">Thu</th>' +
        '<th class="num">Chi</th><th class="num">Số dư</th></tr></thead>' +
        '<tbody>'+rows+'</tbody></table></div></div></div>';
  }

  // ============================================================
  // TAB 4: ĐỐI CHIẾU NGÂN HÀNG
  // ============================================================
  function renderDoiChieu(){
    var maTK = _filterTK==='all' ? (AppData.bankAccounts[0]||{}).ma : _filterTK;
    var tk = getTK(maTK);
    if (!tk) return '<div class="ob-empty" style="padding:40px">Chưa có TK ngân hàng nào.</div>';

    var phieus = (AppData.bankVouchers||[])
      .filter(function(v){return v.tkNH===maTK && v.daGhiSo;})
      .sort(function(a,b){
        var da = parseDate(a.ngayCT), db = parseDate(b.ngayCT);
        return (da?da.getTime():0) - (db?db.getTime():0);
      });

    var daDC = phieus.filter(function(v){return v.daDoiChieu;});
    var chuaDC = phieus.filter(function(v){return !v.daDoiChieu;});
    var tongDaDC = daDC.reduce(function(s,v){return s+(v.loai==='thu'?+v.tongTien:-(+v.tongTien));}, 0);
    var tongChuaDC = chuaDC.reduce(function(s,v){return s+(v.loai==='thu'?+v.tongTien:-(+v.tongTien));}, 0);

    var rows = phieus.map(function(v){
      return '<tr class="'+(v.daDoiChieu?'dc-done':'dc-pending')+'">' +
        '<td><input type="checkbox"'+(v.daDoiChieu?' checked':'')+
        ' onchange="BankModule.toggleDoiChieu(\''+v.id+'\', this.checked)"/></td>' +
        '<td>'+v.ngayCT+'</td>' +
        '<td><b>'+v.id+'</b></td>' +
        '<td>'+(v.lyDo||'')+'<div class="cell-sub">'+(v.tenDoiTuong||'')+'</div></td>' +
        '<td class="num">'+(v.loai==='thu'?'<b style="color:var(--success)">+'+fmt(v.tongTien)+'</b>':'')+'</td>' +
        '<td class="num">'+(v.loai==='chi'?'<b style="color:var(--danger)">−'+fmt(v.tongTien)+'</b>':'')+'</td>' +
        '<td>'+(v.daDoiChieu
          ? '<span class="badge-pill" style="background:#1e88e5;color:#fff;font-size:11px"><i class="fas fa-check"></i> Đã đối chiếu</span>'
          : '<span class="badge-pill" style="background:#f4b400;color:#fff;font-size:11px">Chưa đối chiếu</span>')+'</td>' +
        '</tr>';
    }).join('') || '<tr><td colspan="7" class="ob-empty">Chưa có chứng từ đã ghi sổ.</td></tr>';

    return '<div class="card cash-card">' +
      '<div class="card-header" style="padding:14px 18px">' +
        '<div><span class="card-title"><i class="fas fa-balance-scale"></i> Đối chiếu ngân hàng</span>' +
        '<div style="font-size:12px;color:#6b7a8d;margin-top:2px">Ngân hàng: <b>'+tk.nganHang+
        '</b> | Số TK: <b>'+tk.soTK+'</b></div></div>' +
        '<div style="display:flex;gap:8px;align-items:center">' +
          '<select class="form-control" style="width:240px" onchange="BankModule.setFilter(\'tk\', this.value)">' +
            (AppData.bankAccounts||[]).map(function(b){
              return '<option value="'+b.ma+'"'+(b.ma===maTK?' selected':'')+'>'+b.nganHang+' - '+b.soTK+'</option>';
            }).join('') + '</select>' +
          '<button class="btn btn-primary btn-sm" onclick="BankModule.matchAll()"><i class="fas fa-check-double"></i> Đối chiếu tất cả</button>' +
        '</div>' +
      '</div>' +
      '<div class="dc-summary">' +
        '<div class="dc-summary-item">' +
          '<div class="dc-label">Đã đối chiếu</div>' +
          '<div class="dc-value" style="color:#1e88e5">'+daDC.length+' / '+phieus.length+' CT</div>' +
          '<div class="dc-money">'+(tongDaDC>=0?'+':'')+fmt(tongDaDC)+' đ</div>' +
        '</div>' +
        '<div class="dc-summary-item">' +
          '<div class="dc-label">Chưa đối chiếu</div>' +
          '<div class="dc-value" style="color:#f4b400">'+chuaDC.length+' CT</div>' +
          '<div class="dc-money">'+(tongChuaDC>=0?'+':'')+fmt(tongChuaDC)+' đ</div>' +
        '</div>' +
        '<div class="dc-summary-item">' +
          '<div class="dc-label">Số dư sổ kế toán</div>' +
          '<div class="dc-value">'+fmt(tinhSoDuTK(maTK))+' đ</div>' +
          '<div class="dc-money">(theo dữ liệu hệ thống)</div>' +
        '</div>' +
      '</div>' +
      '<div class="card-body" style="padding:0">' +
      '<div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th style="width:34px">✓</th><th>Ngày</th><th>Số CT</th><th>Diễn giải</th>' +
        '<th class="num">Thu (Có)</th><th class="num">Chi (Nợ)</th><th>Trạng thái</th></tr></thead>' +
        '<tbody>'+rows+'</tbody></table></div></div></div>';
  }

  function toggleDoiChieu(id, checked){
    var v = (AppData.bankVouchers||[]).find(function(x){return x.id===id;});
    if (!v) return;
    v.daDoiChieu = !!checked;
    document.getElementById('bank-content').innerHTML = renderDoiChieu();
    if (typeof showToast==='function') showToast(checked?'Đã đối chiếu '+id:'Hủy đối chiếu '+id, 'success');
  }

  function matchAll(){
    var maTK = _filterTK==='all' ? (AppData.bankAccounts[0]||{}).ma : _filterTK;
    var count = 0;
    (AppData.bankVouchers||[]).forEach(function(v){
      if (v.tkNH===maTK && v.daGhiSo && !v.daDoiChieu) {
        v.daDoiChieu = true; count++;
      }
    });
    document.getElementById('bank-content').innerHTML = renderDoiChieu();
    if (typeof showToast==='function') showToast('Đã đối chiếu '+count+' chứng từ', 'success');
  }

  // ============================================================
  // TAB 5: BÁO CÁO
  // ============================================================
  function renderBaoCao(){
    var stats = {};
    (AppData.bankVouchers||[]).forEach(function(v){
      if (!stats[v.nghiepVu]) stats[v.nghiepVu] = {soPhieu:0, tongTien:0, loai:v.loai};
      stats[v.nghiepVu].soPhieu++;
      stats[v.nghiepVu].tongTien += +v.tongTien||0;
    });

    var rowsThu = '', rowsChi = '', totalThu = 0, totalChi = 0;
    Object.keys(stats).sort(function(a,b){return stats[b].tongTien-stats[a].tongTien;}).forEach(function(k){
      var nv = NGHIEP_VU[k]||{label:k}; var s = stats[k];
      var row = '<tr><td><i class="'+(nv.icon||'fas fa-circle')+'" style="color:#6b7a8d;width:16px"></i> '+nv.label+'</td>' +
        '<td class="num">'+s.soPhieu+'</td><td class="num"><b>'+fmt(s.tongTien)+'</b></td></tr>';
      if (s.loai==='thu') { rowsThu += row; totalThu += s.tongTien; }
      else { rowsChi += row; totalChi += s.tongTien; }
    });

    // Bảng số dư từng TK NH
    var rowsTK = (AppData.bankAccounts||[]).map(function(b){
      var soDu = tinhSoDuTK(b.ma);
      return '<tr><td><b>'+b.nganHang+'</b><div class="cell-sub">'+b.chiNhanh+'</div></td>' +
        '<td>'+b.soTK+'</td><td>'+b.tkKT+'</td><td>'+b.loaiTien+'</td>' +
        '<td class="num">'+fmt(b.soDuDK||0)+'</td><td class="num"><b>'+fmt(soDu)+'</b></td></tr>';
    }).join('');
    var totalSoDu = (AppData.bankAccounts||[]).reduce(function(s,b){return s+tinhSoDuTK(b.ma);},0);

    return '<div class="cash-baocao">' +
      '<div class="card cash-card">' +
        '<div class="card-header"><span class="card-title"><i class="fas fa-list-ul"></i> Tổng hợp số dư các TK ngân hàng</span></div>' +
        '<div class="card-body" style="padding:0"><table class="data-table">' +
          '<thead><tr><th>Ngân hàng</th><th>Số TK</th><th>TK kế toán</th><th>Loại tiền</th>' +
          '<th class="num">Số dư đầu kỳ</th><th class="num">Số dư hiện tại</th></tr></thead>' +
          '<tbody>'+(rowsTK||'<tr><td colspan="6" class="ob-empty">Chưa có TK NH</td></tr>') +
          '<tr class="row-total"><td colspan="5"><b>Tổng cộng</b></td>' +
            '<td class="num"><b>'+fmt(totalSoDu)+' đ</b></td></tr>' +
          '</tbody></table></div></div>' +
      '<div class="card cash-card" style="margin-top:14px">' +
        '<div class="card-header"><span class="card-title"><i class="fas fa-arrow-down"></i> Tổng hợp THU theo nghiệp vụ</span></div>' +
        '<div class="card-body" style="padding:0"><table class="data-table">' +
          '<thead><tr><th>Nghiệp vụ</th><th class="num">Số CT</th><th class="num">Tổng tiền</th></tr></thead>' +
          '<tbody>'+(rowsThu||'<tr><td colspan="3" class="ob-empty">Chưa có giấy báo có</td></tr>') +
          '<tr class="row-total"><td><b>Tổng cộng</b></td>' +
            '<td class="num"><b>'+(AppData.bankVouchers||[]).filter(function(v){return v.loai==='thu';}).length+'</b></td>' +
            '<td class="num"><b style="color:var(--success)">+'+fmt(totalThu)+'</b></td></tr>' +
          '</tbody></table></div></div>' +
      '<div class="card cash-card" style="margin-top:14px">' +
        '<div class="card-header"><span class="card-title"><i class="fas fa-arrow-up"></i> Tổng hợp CHI theo nghiệp vụ</span></div>' +
        '<div class="card-body" style="padding:0"><table class="data-table">' +
          '<thead><tr><th>Nghiệp vụ</th><th class="num">Số CT</th><th class="num">Tổng tiền</th></tr></thead>' +
          '<tbody>'+(rowsChi||'<tr><td colspan="3" class="ob-empty">Chưa có UNC</td></tr>') +
          '<tr class="row-total"><td><b>Tổng cộng</b></td>' +
            '<td class="num"><b>'+(AppData.bankVouchers||[]).filter(function(v){return v.loai==='chi';}).length+'</b></td>' +
            '<td class="num"><b style="color:var(--danger)">−'+fmt(totalChi)+'</b></td></tr>' +
          '</tbody></table></div></div>' +
      '</div>';
  }

  // ============================================================
  // FORM PHIẾU
  // ============================================================
  function openPhieu(nghiepVuKey, defaultLoai){
    if (!nghiepVuKey) nghiepVuKey = defaultLoai==='chi'?'chi-khac':'thu-khac';
    var nv = NGHIEP_VU[nghiepVuKey];
    if (!nv) return;

    var firstBank = AppData.bankAccounts[0]||{};
    _form = {
      isNew: true,
      id: nextSoCT(nv.loai),
      loai: nv.loai,
      ngayCT: todayStr(),    // Ngày phiếu thu/chi
      ngayHT: todayStr(),    // Ngày hạch toán
      tkNH: firstBank.ma||'NH01',
      loaiTien: firstBank.loaiTien||'VND',
      tyGia: 1,
      nghiepVu: nghiepVuKey,
      // Đối tượng (KH/NCC/NV/...)
      doiTuong: '', tenDoiTuong: '', diaChi: '',
      nguoiNopNhan: '',     // Người nộp / nhận tiền
      nhanVien: '',         // Mã nhân viên phụ trách
      tenNhanVien: '',
      // Lý do + tham chiếu
      lyDo: nv.label||'',
      kemTheo: '',
      thamChieu: '',
      soPhieuChiNhanhKhac: '',
      // Số UNC/GBC
      soUNC: '', soGBC: '',
      // Chi tiết hạch toán
      chiTiet: [],
      // Đối trừ công nợ
      hoaDonDoiTru: [],
      // Trạng thái
      daGhiSo: false,
      daDoiChieu: false,
      tongTien: 0
    };
    if (nv.loai==='chi') _form.soUNC = _autoSoUNC();
    else _form.soGBC = _autoSoGBC();
    _genDinhKhoanTuDong();
    _renderPhieuModal();
  }

  function _autoSoUNC(){
    var d = new Date();
    var y = d.getFullYear();
    var max = 0;
    (AppData.bankVouchers||[]).forEach(function(v){
      if (v.soUNC && v.soUNC.indexOf('UNC'+y)===0) {
        var n = parseInt(v.soUNC.split('/').pop())||0;
        if (n>max) max = n;
      }
    });
    return 'UNC'+y+'/'+('000'+(max+1)).slice(-4);
  }
  function _autoSoGBC(){
    var d = new Date();
    var y = d.getFullYear();
    var max = 0;
    (AppData.bankVouchers||[]).forEach(function(v){
      if (v.soGBC && v.soGBC.indexOf('GBC'+y)===0) {
        var n = parseInt(v.soGBC.split('/').pop())||0;
        if (n>max) max = n;
      }
    });
    return 'GBC'+y+'/'+('000'+(max+1)).slice(-4);
  }

  function editPhieu(id){
    var v = (AppData.bankVouchers||[]).find(function(x){return x.id===id;});
    if (!v) return;
    _form = JSON.parse(JSON.stringify(v));
    _form.isNew = false;
    if (!_form.hoaDonDoiTru) _form.hoaDonDoiTru = [];
    _normalizeFormForLoad();
    _renderPhieuModal();
  }

  function viewPhieu(id){
    var v = (AppData.bankVouchers||[]).find(function(x){return x.id===id;});
    if (!v) return;
    _form = JSON.parse(JSON.stringify(v));
    _form.isNew = false; _form._readonly = true;
    if (!_form.hoaDonDoiTru) _form.hoaDonDoiTru = [];
    _normalizeFormForLoad();
    _renderPhieuModal();
  }

  // Đảm bảo _form load từ phiếu cũ vẫn có đủ field MISA mới
  function _normalizeFormForLoad(){
    var defaults = {
      diaChi:'', nguoiNopNhan:'', nhanVien:'', tenNhanVien:'',
      kemTheo:'', thamChieu:'', soPhieuChiNhanhKhac:'',
      loaiTien: (getTK(_form.tkNH)||{}).loaiTien || 'VND',
      tyGia:1
    };
    Object.keys(defaults).forEach(function(k){
      if (_form[k]===undefined) _form[k] = defaults[k];
    });
    (_form.chiTiet||[]).forEach(function(d){
      ['nghiepVuVuViec','tenDoiTuong','kheUocVay','khoanMucCP','congTrinh','donDatHang','hoaDon'].forEach(function(f){
        if (d[f]===undefined) d[f] = '';
      });
    });
  }

  function deletePhieu(id){
    if (!confirm('Xóa chứng từ '+id+'?')) return;
    AppData.bankVouchers = (AppData.bankVouchers||[]).filter(function(v){return v.id!==id;});
    document.getElementById('bank-content').innerHTML = renderTabContent();
    if (typeof showToast==='function') showToast('Đã xóa '+id, 'success');
  }

  function _genDinhKhoanTuDong(){
    var nv = NGHIEP_VU[_form.nghiepVu];
    if (!nv) return;
    if (_form.chiTiet && _form.chiTiet.length && !_form.isNew) return;

    var tk = getTK(_form.tkNH)||{}, tkNH = tk.tkKT||'1121';
    var tkNo = nv.tkNo, tkCo = nv.tkCo;
    if (nv.loai==='thu') tkNo = tkNH;
    else tkCo = tkNH;

    _form.chiTiet = [_blankRow({
      tkNo: tkNo, tkCo: tkCo,
      dienGiai: nv.label,
      doiTuong: _form.doiTuong||'',
      tenDoiTuong: _form.tenDoiTuong||''
    })];
  }

  // Khởi tạo 1 dòng hạch toán rỗng theo cấu trúc đầy đủ MISA
  function _blankRow(over){
    var r = {
      dienGiai: '',
      tkNo: '', tkCo: '',
      soTien: 0,
      nghiepVuVuViec: '',  // Mã nghiệp vụ con (free text/code)
      doiTuong: '',         // Mã KH/NCC/NV/đối tác
      tenDoiTuong: '',
      kheUocVay: '',        // Mã khế ước đi vay
      khoanMucCP: '',       // Mã khoản mục chi phí
      congTrinh: '',        // Mã công trình / vụ việc
      donDatHang: '',       // Mã PO / Đơn đặt hàng / mua hàng
      hoaDon: ''            // Số HĐ đối trừ (nội bộ)
    };
    if (over) Object.keys(over).forEach(function(k){ r[k] = over[k]; });
    return r;
  }

  function _renderPhieuModal(){
    var old = document.getElementById('bank-phieu-overlay');
    if (old) old.remove();

    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var isThu = _form.loai==='thu';
    var ro = _form._readonly;
    var tkNH = getTK(_form.tkNH)||{};

    var ov = document.createElement('div');
    ov.id = 'bank-phieu-overlay';
    ov.className = 'modal-overlay';
    ov.style.cssText = 'z-index:3000';
    ov.innerHTML =
      '<div class="cash-phieu-modal misa-phieu-modal">' +
        '<div class="cash-phieu-header '+(isThu?'header-thu':'header-chi')+'">' +
          '<div class="cph-title">' +
            '<i class="'+(nv.icon||'fas fa-file-invoice')+'"></i>' +
            '<div><div class="cph-loai">'+(isThu?'GIẤY BÁO CÓ — THU TGNH':'ỦY NHIỆM CHI — CHI TGNH')+'</div>' +
              '<div class="cph-id">Số: <b>'+_form.id+'</b>' +
                (isThu && _form.soGBC?' &nbsp;|&nbsp; GBC: <b>'+_form.soGBC+'</b>':'') +
                (!isThu && _form.soUNC?' &nbsp;|&nbsp; UNC: <b>'+_form.soUNC+'</b>':'') +
              '</div></div></div>' +
          '<button class="modal-close" onclick="BankModule.closePhieu()">×</button>' +
        '</div>' +

        '<div class="cash-phieu-body">' +

          // ============ HÀNG 1: NGHIỆP VỤ + REFERENCE TỪ CHI NHÁNH KHÁC ============
          '<div class="misa-toolbar-row">' +
            '<div class="misa-tool-field misa-tool-field-lg">' +
              '<label>Nghiệp vụ <span class="req">*</span></label>' +
              _renderNghiepVuSelect(ro) +
            '</div>' +
            '<div class="misa-tool-field misa-tool-field-md">' +
              '<label>'+(isThu?'Số phiếu thu':'Số phiếu chi')+' từ chi nhánh khác chuyển đến</label>' +
              _renderLookupInput('thamChieu', _form.thamChieu||'', 'Nhập tham chiếu...', ro, 'fa-search') +
            '</div>' +
          '</div>' +
          (nv.caseInfo ? '<div class="misa-case-hint"><i class="fas fa-bolt"></i> '+nv.caseInfo+'</div>' : '') +

          // ============ KHỐI THÔNG TIN CHUNG (giống MISA - 3 cột) ============
          '<div class="misa-info-grid">' +
            // CỘT TRÁI
            '<div class="misa-info-col">' +
              '<div class="misa-fld">' +
                '<label>Mã đối tượng</label>' +
                _renderLookupInput('doiTuong', _form.doiTuong||'', 'Chọn KH/NCC/NV...', ro, 'fa-search', 'BankModule.openDoiTuongPicker()') +
              '</div>' +
              '<div class="misa-fld">' +
                '<label>'+(isThu?'Người nộp':'Người nhận')+'</label>' +
                '<input type="text" class="form-control"'+(ro?' readonly':'')+
                  ' value="'+(_form.nguoiNopNhan||'')+'"' +
                  ' oninput="BankModule.onChangeField(\'nguoiNopNhan\', this.value)" placeholder="Tên người '+(isThu?'nộp':'nhận')+' tiền..."/>' +
              '</div>' +
              '<div class="misa-fld">' +
                '<label>Nhân viên</label>' +
                _renderNhanVienSelect(ro) +
              '</div>' +
              '<div class="misa-fld">' +
                '<label>Lý do '+(isThu?'nộp':'chi')+'</label>' +
                '<input type="text" class="form-control"'+(ro?' readonly':'')+
                  ' value="'+(_form.lyDo||'')+'"' +
                  ' oninput="BankModule.onChangeField(\'lyDo\', this.value)" placeholder="'+(nv.label||'')+'"/>' +
              '</div>' +
            '</div>' +

            // CỘT GIỮA
            '<div class="misa-info-col">' +
              '<div class="misa-fld">' +
                '<label>Tên đối tượng</label>' +
                '<input type="text" class="form-control"'+(ro?' readonly':'')+
                  ' value="'+(_form.tenDoiTuong||'')+'"' +
                  ' oninput="BankModule.onChangeField(\'tenDoiTuong\', this.value)" placeholder="Tên hiển thị..."/>' +
              '</div>' +
              '<div class="misa-fld">' +
                '<label>Địa chỉ</label>' +
                '<input type="text" class="form-control"'+(ro?' readonly':'')+
                  ' value="'+(_form.diaChi||'')+'"' +
                  ' oninput="BankModule.onChangeField(\'diaChi\', this.value)" placeholder="Địa chỉ đối tượng..."/>' +
              '</div>' +
              '<div class="misa-fld">' +
                '<label>Kèm theo</label>' +
                '<div style="display:flex;gap:6px;align-items:center">' +
                  '<input type="text" class="form-control"'+(ro?' readonly':'')+
                    ' value="'+(_form.kemTheo||'')+'"' +
                    ' style="flex:1"' +
                    ' oninput="BankModule.onChangeField(\'kemTheo\', this.value)" placeholder="Số lượng"/>' +
                  '<span style="font-size:12px;color:#6b7a8d;white-space:nowrap">chứng từ gốc</span>' +
                '</div>' +
              '</div>' +
              '<div class="misa-fld">' +
                '<label>'+(isThu?'Số GBC':'Số UNC')+'</label>' +
                '<input type="text" class="form-control"'+(ro?' readonly':'')+
                  ' value="'+(isThu?(_form.soGBC||''):(_form.soUNC||''))+'"' +
                  ' oninput="BankModule.onChangeField(\''+(isThu?'soGBC':'soUNC')+'\', this.value)"/>' +
              '</div>' +
            '</div>' +

            // CỘT PHẢI
            '<div class="misa-info-col">' +
              '<div class="misa-fld">' +
                '<label>Ngày hạch toán</label>' +
                '<input type="date" class="form-control"'+(ro?' disabled':'')+
                  ' value="'+toISODate(_form.ngayHT)+'" onchange="BankModule.onChangeField(\'ngayHT\', this.value)"/>' +
              '</div>' +
              '<div class="misa-fld">' +
                '<label>Ngày '+(isThu?'phiếu thu':'phiếu chi')+'</label>' +
                '<input type="date" class="form-control"'+(ro?' disabled':'')+
                  ' value="'+toISODate(_form.ngayCT)+'" onchange="BankModule.onChangeField(\'ngayCT\', this.value)"/>' +
              '</div>' +
              '<div class="misa-fld">' +
                '<label>Số phiếu '+(isThu?'thu':'chi')+'</label>' +
                '<input type="text" class="form-control" value="'+_form.id+'" readonly/>' +
              '</div>' +
              '<div class="misa-fld misa-fld-money">' +
                '<label>Tổng tiền</label>' +
                '<div class="misa-tongtien-display" id="bph-tong-tien-hdr">'+fmt(_calcTongTien())+'</div>' +
                '<div class="misa-loaitien">' +
                  '<span style="font-size:11px;color:#6b7a8d">Loại tiền:</span>' +
                  '<select class="misa-loaitien-sel"'+(ro?' disabled':'')+' onchange="BankModule.onChangeField(\'loaiTien\', this.value)">' +
                    ['VND','USD','EUR','JPY','CNY'].map(function(c){
                      return '<option value="'+c+'"'+(_form.loaiTien===c?' selected':'')+'>'+c+'</option>';
                    }).join('') +
                  '</select>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          // ============ TÀI KHOẢN NGÂN HÀNG ============
          '<div class="misa-bank-row">' +
            '<i class="fas fa-university"></i>' +
            '<span>Tài khoản ngân hàng:</span>' +
            '<select class="form-control"'+(ro?' disabled':'')+
              ' style="max-width:380px"' +
              ' onchange="BankModule.onChangeField(\'tkNH\', this.value)">' +
              (AppData.bankAccounts||[]).map(function(b){
                return '<option value="'+b.ma+'"'+(_form.tkNH===b.ma?' selected':'')+'>' +
                  b.nganHang+' - '+b.soTK+' ('+b.tkKT+' / '+b.loaiTien+')</option>';
              }).join('') + '</select>' +
            '<span class="misa-bank-info">Số dư hiện tại: <b>'+fmt(tinhSoDuTK(_form.tkNH))+' đ</b></span>' +
          '</div>' +

          // Tham chiếu (dùng để liên kết với phiếu khác)
          (_form.thamChieu ?
            '<div class="misa-tham-chieu"><i class="fas fa-link"></i> Tham chiếu: <b>'+_form.thamChieu+'</b></div>' : '') +

          // Đối trừ công nợ
          (nv.doiTruCongNo ? _renderHoaDonDoiTru(ro) : '') +

          // ============ BẢNG HẠCH TOÁN ĐẦY ĐỦ MISA ============
          '<div class="cph-section">' +
            '<div class="cph-section-title"><i class="fas fa-list-ol"></i> Hạch toán' +
              '<span class="misa-section-sub">— theo dõi chi tiết theo Đối tượng / Khế ước / Khoản mục / Công trình / Đơn đặt hàng</span>' +
              (ro?'':'<button class="cph-add-btn" onclick="BankModule.addChiTiet()"><i class="fas fa-plus"></i> Thêm dòng</button>' +
              ' <button class="cph-add-btn" style="background:#e74c3c;margin-left:6px" onclick="BankModule.clearChiTiet()"><i class="fas fa-eraser"></i> Xóa hết dòng</button>') +
            '</div>' +
            '<div class="misa-hachtoan-wrap">' +
              '<table class="data-table cph-table misa-hachtoan-table">' +
                '<thead><tr>' +
                  '<th style="width:34px">#</th>' +
                  '<th style="min-width:200px">Diễn giải</th>' +
                  '<th style="width:80px">TK Nợ</th>' +
                  '<th style="width:80px">TK Có</th>' +
                  '<th style="width:130px" class="num">Số tiền</th>' +
                  '<th style="min-width:140px">Nghiệp vụ</th>' +
                  '<th style="min-width:200px">Đối tượng</th>' +
                  '<th style="min-width:180px">Tên đối tượng</th>' +
                  '<th style="min-width:160px">Khế ước đi vay</th>' +
                  '<th style="min-width:160px">Khoản mục CP</th>' +
                  '<th style="min-width:160px">Công trình</th>' +
                  '<th style="min-width:140px">Đơn đặt hàng</th>' +
                  (ro?'':'<th style="width:46px"></th>')+
                '</tr></thead>' +
                '<tbody id="bph-chitiet-body">'+_renderChiTietRows(ro)+'</tbody>' +
                '<tfoot><tr><td colspan="4" style="text-align:right;padding:10px 12px"><b>TỔNG CỘNG:</b></td>' +
                  '<td class="num" style="padding:10px 12px"><b id="bph-tong-tien" style="color:'+
                    (isThu?'var(--success)':'var(--danger)')+';font-size:15px">'+fmt(_calcTongTien())+' đ</b></td>' +
                  '<td colspan="'+(ro?6:7)+'"></td></tr></tfoot>' +
              '</table>' +
            '</div>' +
            '<div class="cph-amount-words">Bằng chữ: <i id="bph-tien-chu">'+_soSangChu(_calcTongTien())+'</i></div>' +
          '</div>' +

          // Datalist (autocomplete) cho tài khoản kế toán — render 1 lần
          '<datalist id="bph-tk-list">' +
            (AppData.accounts||[]).map(function(a){
              return '<option value="'+a.code+'">'+a.code+' - '+a.name+'</option>';
            }).join('') +
          '</datalist>' +
        '</div>' +

        '<div class="cash-phieu-footer">' +
          '<div class="cph-status">' +
            (ro ? '<span class="badge-pill badge-success"><i class="fas fa-eye"></i> Chế độ xem</span>' :
            (_form.daGhiSo ? '<span class="badge-pill badge-success"><i class="fas fa-check"></i> Đã ghi sổ</span>' :
              '<span class="badge-pill" style="background:#f4b400;color:#fff">Chưa ghi sổ</span>')) +
            '<span style="margin-left:14px;font-size:11px;color:#6b7a8d">F3 - Tìm nhanh, F9 - Thêm nhanh</span>' +
          '</div>' +
          '<div class="cph-actions">' +
            '<button class="btn btn-light" onclick="BankModule.closePhieu()"><i class="fas fa-times"></i> Hủy</button>' +
            (ro?'':
              '<button class="btn btn-light" onclick="BankModule.savePhieu(false, true)"><i class="fas fa-plus"></i> Cất và Thêm</button>' +
              '<button class="btn btn-primary" onclick="BankModule.savePhieu(true, false)"><i class="fas fa-check"></i> Cất</button>') +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
  }

  // Lookup input nhỏ (input + nút search bên phải)
  function _renderLookupInput(field, value, placeholder, ro, icon, onClickFn){
    var click = onClickFn || '';
    return '<div class="misa-lookup">' +
      '<input type="text" class="form-control"'+(ro?' readonly':'')+
        ' value="'+(value||'').replace(/"/g,'&quot;')+'"' +
        ' oninput="BankModule.onChangeField(\''+field+'\', this.value)"' +
        ' placeholder="'+placeholder+'"/>' +
      (ro?'':'<button class="misa-lookup-btn" '+(click?'onclick="'+click+'"':'tabindex="-1"')+' type="button"><i class="fas '+icon+'"></i></button>') +
    '</div>';
  }

  // Combobox nhân viên
  function _renderNhanVienSelect(ro){
    var nvs = AppData.nhanVien||[];
    return '<select class="form-control"'+(ro?' disabled':'')+
      ' onchange="BankModule.onChangeNhanVien(this.value)">' +
      '<option value="">-- Chọn nhân viên --</option>' +
      nvs.map(function(n){
        return '<option value="'+n.ma+'"'+(_form.nhanVien===n.ma?' selected':'')+'>'+n.ma+' - '+n.ten+'</option>';
      }).join('') + '</select>';
  }

  function _renderNghiepVuSelect(ro){
    var groupThu = '', groupChi = '';
    Object.keys(NGHIEP_VU).forEach(function(k){
      var n = NGHIEP_VU[k];
      var sel = (k===_form.nghiepVu)?' selected':'';
      var opt = '<option value="'+k+'"'+sel+'>'+n.label+'</option>';
      if (n.loai==='thu') groupThu += opt; else groupChi += opt;
    });
    return '<select class="form-control"'+(ro?' disabled':'')+
      ' onchange="BankModule.onChangeNghiepVu(this.value)">' +
      '<optgroup label="THU QUA TGNH">'+groupThu+'</optgroup>' +
      '<optgroup label="CHI QUA TGNH">'+groupChi+'</optgroup></select>';
  }

  function _renderDoiTuongInput(ro){
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var t = nv.doiTuongType;
    if (t==='free' || !t) {
      return '<input type="text" class="form-control"'+(ro?' readonly':'')+
        ' value="'+(_form.tenDoiTuong||'')+'"' +
        ' oninput="BankModule.onChangeField(\'tenDoiTuong\', this.value)"' +
        ' placeholder="Nhập tên đối tác/đơn vị nhận..."/>';
    }
    if (t==='bank') {
      return '<select class="form-control"'+(ro?' disabled':'')+
        ' onchange="BankModule.onChangeDoiTuong(this.value)">' +
        '<option value="">-- Chọn TK ngân hàng --</option>' +
        (AppData.bankAccounts||[]).map(function(b){
          return '<option value="'+b.ma+'"'+(_form.doiTuong===b.ma?' selected':'')+'>'+b.nganHang+' - '+b.soTK+'</option>';
        }).join('') + '</select>';
    }
    var partners = (AppData.partners||[]).filter(function(p){
      if (t==='customer') return p.isCustomer;
      if (t==='supplier') return p.isSupplier;
      if (t==='employee') return (p.code||'').indexOf('NV')===0;
      return true;
    });
    var labelType = t==='customer'?'khách hàng':(t==='supplier'?'nhà cung cấp':(t==='employee'?'nhân viên':'đối tác'));
    return '<select class="form-control"'+(ro?' disabled':'')+
      ' onchange="BankModule.onChangeDoiTuong(this.value)">' +
      '<option value="">-- Chọn '+labelType+' --</option>' +
      partners.map(function(p){
        return '<option value="'+p.code+'"'+(_form.doiTuong===p.code?' selected':'')+'>'+p.code+' - '+p.name+'</option>';
      }).join('') + '</select>';
  }

  function _renderHoaDonDoiTru(ro){
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var ds = _form.hoaDonDoiTru||[];
    var totalDT = ds.reduce(function(s,h){return s+(+h.soTienDoiTru||0);},0);

    var rows = ds.length ? ds.map(function(h, i){
      return '<tr>' +
        '<td>'+(i+1)+'</td><td><b>'+h.soHD+'</b></td><td>'+h.ngayHD+'</td>' +
        '<td class="num">'+fmt(h.soTienHD)+'</td>' +
        '<td class="num">'+fmt(h.daThanhToan||0)+'</td>' +
        '<td class="num">'+fmt(h.conNo||0)+'</td>' +
        '<td class="num">'+(ro?fmt(h.soTienDoiTru):
          '<input type="number" class="cph-mini-input num" value="'+(h.soTienDoiTru||0)+'"' +
          ' oninput="BankModule.onChangeDoiTru('+i+', this.value)"/>')+'</td>' +
        (ro?'':'<td><button class="act-btn danger" onclick="BankModule.removeHoaDon('+i+')">' +
          '<i class="fas fa-times"></i></button></td>') +
      '</tr>';
    }).join('')
    : '<tr><td colspan="'+(ro?7:8)+'" class="ob-empty" style="padding:16px">' +
      '<i class="fas fa-inbox"></i><br>Chưa chọn hóa đơn nào.</td></tr>';

    return '<div class="cph-section cph-doi-tru">' +
      '<div class="cph-section-title"><i class="fas fa-link"></i> Đối trừ công nợ ' +
      (nv.hoaDonType==='purchase'?'phải trả':'phải thu') +
      (ro?'':'<button class="cph-add-btn" onclick="BankModule.openHoaDonPicker()">' +
        '<i class="fas fa-search"></i> Chọn hóa đơn</button>') +
      '</div>' +
      '<div class="table-wrap"><table class="data-table cph-table">' +
        '<thead><tr><th>#</th><th>Số HĐ</th><th>Ngày HĐ</th>' +
        '<th class="num">Giá trị</th><th class="num">Đã TT</th>' +
        '<th class="num">Còn nợ</th><th class="num">Số tiền đối trừ</th>' +
        (ro?'':'<th></th>')+'</tr></thead>' +
        '<tbody>'+rows+'</tbody>' +
        '<tfoot><tr><td colspan="6" style="text-align:right"><b>Tổng đối trừ:</b></td>' +
          '<td class="num"><b>'+fmt(totalDT)+'</b></td>'+(ro?'':'<td></td>')+'</tr></tfoot>' +
      '</table></div></div>';
  }

  function _renderChiTietRows(ro){
    if (!_form.chiTiet || !_form.chiTiet.length) {
      return '<tr><td colspan="'+(ro?12:13)+'" class="ob-empty">Chưa có dòng định khoản. Bấm "Thêm dòng" để bổ sung.</td></tr>';
    }
    return _form.chiTiet.map(function(d, i){
      return '<tr>' +
        '<td class="num-cell">'+(i+1)+'</td>' +
        // Diễn giải
        '<td>'+(ro?(d.dienGiai||''):
          '<input type="text" class="cph-mini-input" value="'+(d.dienGiai||'').replace(/"/g,'&quot;')+'"' +
          ' oninput="BankModule.onChangeChiTiet('+i+', \'dienGiai\', this.value)"/>')+'</td>' +
        // TK Nợ
        '<td>'+(ro?(d.tkNo||''):
          '<input type="text" class="cph-mini-input" value="'+(d.tkNo||'')+'" list="bph-tk-list"' +
          ' oninput="BankModule.onChangeChiTiet('+i+', \'tkNo\', this.value)"/>')+'</td>' +
        // TK Có
        '<td>'+(ro?(d.tkCo||''):
          '<input type="text" class="cph-mini-input" value="'+(d.tkCo||'')+'" list="bph-tk-list"' +
          ' oninput="BankModule.onChangeChiTiet('+i+', \'tkCo\', this.value)"/>')+'</td>' +
        // Số tiền
        '<td class="num">'+(ro?fmt(d.soTien):
          '<input type="text" class="cph-mini-input num" value="'+(d.soTien?fmt(d.soTien):'')+'"' +
          ' oninput="BankModule.onChangeChiTietMoney('+i+', this.value)"' +
          ' onblur="BankModule._refmtMoney(this, '+i+')"/>')+'</td>' +
        // Nghiệp vụ (free input - mã nghiệp vụ con)
        '<td>'+(ro?(d.nghiepVuVuViec||''):
          '<input type="text" class="cph-mini-input" value="'+(d.nghiepVuVuViec||'').replace(/"/g,'&quot;')+'"' +
          ' placeholder="Mã NV..."' +
          ' oninput="BankModule.onChangeChiTiet('+i+', \'nghiepVuVuViec\', this.value)"/>')+'</td>' +
        // Đối tượng (mã - có lookup)
        '<td>'+(ro?(d.doiTuong||''):
          '<div class="cell-lookup">' +
            '<input type="text" class="cph-mini-input" value="'+(d.doiTuong||'')+'"' +
            ' oninput="BankModule.onChangeRowDoiTuong('+i+', this.value)"' +
            ' placeholder="Mã ĐT..."/>' +
            '<button class="cell-lookup-btn" type="button" onclick="BankModule.openRowPicker('+i+', \'doiTuong\')"><i class="fas fa-search"></i></button>' +
          '</div>')+'</td>' +
        // Tên đối tượng
        '<td>'+(ro?(d.tenDoiTuong||''):
          '<input type="text" class="cph-mini-input" value="'+(d.tenDoiTuong||'').replace(/"/g,'&quot;')+'"' +
          ' oninput="BankModule.onChangeChiTiet('+i+', \'tenDoiTuong\', this.value)"' +
          ' placeholder="Tên hiển thị..."/>')+'</td>' +
        // Khế ước đi vay
        '<td>'+(ro?(d.kheUocVay||''):
          '<div class="cell-lookup">' +
            '<input type="text" class="cph-mini-input" value="'+(d.kheUocVay||'')+'"' +
            ' oninput="BankModule.onChangeChiTiet('+i+', \'kheUocVay\', this.value)"' +
            ' placeholder="Chọn khế ước..."/>' +
            '<button class="cell-lookup-btn" type="button" onclick="BankModule.openRowPicker('+i+', \'kheUocVay\')"><i class="fas fa-search"></i></button>' +
          '</div>')+'</td>' +
        // Khoản mục CP
        '<td>'+(ro?(d.khoanMucCP||''):
          '<div class="cell-lookup">' +
            '<input type="text" class="cph-mini-input" value="'+(d.khoanMucCP||'')+'"' +
            ' oninput="BankModule.onChangeChiTiet('+i+', \'khoanMucCP\', this.value)"' +
            ' placeholder="Chọn KMCP..."/>' +
            '<button class="cell-lookup-btn" type="button" onclick="BankModule.openRowPicker('+i+', \'khoanMucCP\')"><i class="fas fa-search"></i></button>' +
          '</div>')+'</td>' +
        // Công trình
        '<td>'+(ro?(d.congTrinh||''):
          '<div class="cell-lookup">' +
            '<input type="text" class="cph-mini-input" value="'+(d.congTrinh||'')+'"' +
            ' oninput="BankModule.onChangeChiTiet('+i+', \'congTrinh\', this.value)"' +
            ' placeholder="Chọn CT..."/>' +
            '<button class="cell-lookup-btn" type="button" onclick="BankModule.openRowPicker('+i+', \'congTrinh\')"><i class="fas fa-search"></i></button>' +
          '</div>')+'</td>' +
        // Đơn đặt hàng
        '<td>'+(ro?(d.donDatHang||''):
          '<div class="cell-lookup">' +
            '<input type="text" class="cph-mini-input" value="'+(d.donDatHang||'')+'"' +
            ' oninput="BankModule.onChangeChiTiet('+i+', \'donDatHang\', this.value)"' +
            ' placeholder="Chọn PO..."/>' +
            '<button class="cell-lookup-btn" type="button" onclick="BankModule.openRowPicker('+i+', \'donDatHang\')"><i class="fas fa-search"></i></button>' +
          '</div>')+'</td>' +
        (ro?'':'<td><button class="act-btn danger" onclick="BankModule.removeChiTiet('+i+')" title="Xóa dòng">' +
          '<i class="fas fa-times"></i></button></td>') +
      '</tr>';
    }).join('');
  }

  // ============================================================
  // EVENT HANDLERS
  // ============================================================
  function onChangeField(key, val){
    if (key==='ngayCT' || key==='ngayHT') _form[key] = fromISODate(val);
    else _form[key] = val;
    if (key==='tkNH') {
      var tk = getTK(_form.tkNH)||{}, tkKT = tk.tkKT||'1121';
      _form.loaiTien = tk.loaiTien || _form.loaiTien || 'VND';
      (_form.chiTiet||[]).forEach(function(d){
        if (_form.loai==='thu' && (d.tkNo==='1121' || d.tkNo==='1122')) d.tkNo = tkKT;
        if (_form.loai==='chi' && (d.tkCo==='1121' || d.tkCo==='1122')) d.tkCo = tkKT;
      });
      _renderPhieuModal();
    }
  }

  function onChangeNhanVien(ma){
    _form.nhanVien = ma;
    var nv = (AppData.nhanVien||[]).find(function(x){return x.ma===ma;});
    _form.tenNhanVien = nv?nv.ten:'';
  }

  function onChangeNghiepVu(key){
    var oldLoai = _form.loai;
    _form.nghiepVu = key;
    var nv = NGHIEP_VU[key];
    if (nv) {
      _form.loai = nv.loai;
      if (oldLoai !== nv.loai && _form.isNew) {
        _form.id = nextSoCT(nv.loai);
        if (nv.loai==='chi') { _form.soUNC = _autoSoUNC(); _form.soGBC = ''; }
        else { _form.soGBC = _autoSoGBC(); _form.soUNC = ''; }
      }
      _form.lyDo = nv.label;
      _form.hoaDonDoiTru = [];
      _form.doiTuong = ''; _form.tenDoiTuong = ''; _form.diaChi='';
      _form.chiTiet = [];
    }
    _genDinhKhoanTuDong();
    _renderPhieuModal();
  }

  // Khi đổi đối tượng từ ô header — tự fill các dòng hạch toán
  function onChangeDoiTuong(code){
    _form.doiTuong = code;
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    if (nv.doiTuongType==='bank') {
      var b = (AppData.bankAccounts||[]).find(function(x){return x.ma===code;});
      if (b) { _form.tenDoiTuong = b.nganHang+' - '+b.soTK; _form.diaChi = b.chiNhanh||''; }
    } else {
      var p = (AppData.partners||[]).find(function(x){return x.code===code;});
      if (p) {
        _form.tenDoiTuong = p.name;
        _form.diaChi = p.address||'';
        _form.nguoiNopNhan = _form.nguoiNopNhan || (p.contactName||'');
      } else {
        var n = (AppData.nhanVien||[]).find(function(x){return x.ma===code;});
        if (n) { _form.tenDoiTuong = n.ten; _form.diaChi = ''; }
      }
    }
    // Cập nhật cho dòng hạch toán đầu tiên
    if (_form.chiTiet[0]) {
      _form.chiTiet[0].doiTuong = code;
      _form.chiTiet[0].tenDoiTuong = _form.tenDoiTuong;
    }
    _form.hoaDonDoiTru = [];
    _renderPhieuModal();
  }

  function onChangeChiTiet(idx, field, val){
    if (!_form.chiTiet[idx]) return;
    _form.chiTiet[idx][field] = val;
  }

  // Số tiền nhập có dấu chấm/phẩy → parse ra số
  function onChangeChiTietMoney(idx, val){
    if (!_form.chiTiet[idx]) return;
    var n = parseFloat(String(val).replace(/[^\d.-]/g,''))||0;
    _form.chiTiet[idx].soTien = n;
    _updateTongTien();
  }
  function _refmtMoney(input, idx){
    if (_form.chiTiet[idx]) input.value = _form.chiTiet[idx].soTien?fmt(_form.chiTiet[idx].soTien):'';
  }

  // Khi user gõ mã đối tượng vào dòng → tự động fill tên nếu khớp
  function onChangeRowDoiTuong(idx, val){
    if (!_form.chiTiet[idx]) return;
    _form.chiTiet[idx].doiTuong = val;
    var p = (AppData.partners||[]).find(function(x){return x.code===val;});
    if (p) {
      _form.chiTiet[idx].tenDoiTuong = p.name;
      _refreshChiTiet();
    } else {
      var n = (AppData.nhanVien||[]).find(function(x){return x.ma===val;});
      if (n) {
        _form.chiTiet[idx].tenDoiTuong = n.ten;
        _refreshChiTiet();
      }
    }
    // Nếu không khớp, không refresh để khỏi mất focus khi đang gõ
  }

  function addChiTiet(){
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var tk = getTK(_form.tkNH)||{}, tkKT = tk.tkKT||'1121';
    _form.chiTiet.push(_blankRow({
      tkNo: nv.loai==='thu'?tkKT:'',
      tkCo: nv.loai==='chi'?tkKT:'',
      doiTuong: _form.doiTuong||'',
      tenDoiTuong: _form.tenDoiTuong||''
    }));
    _refreshChiTiet();
  }

  function clearChiTiet(){
    if (!confirm('Xóa tất cả dòng hạch toán?')) return;
    _form.chiTiet = [];
    _refreshChiTiet();
  }

  function removeChiTiet(idx){ _form.chiTiet.splice(idx, 1); _refreshChiTiet(); }

  function _refreshChiTiet(){
    var b = document.getElementById('bph-chitiet-body');
    if (b) b.innerHTML = _renderChiTietRows(_form._readonly);
    _updateTongTien();
  }

  function _calcTongTien(){
    if (!_form || !_form.chiTiet) return 0;
    return _form.chiTiet.reduce(function(s,d){return s+(+d.soTien||0);},0);
  }

  function _updateTongTien(){
    _form.tongTien = _calcTongTien();
    var el = document.getElementById('bph-tong-tien');
    if (el) el.textContent = fmt(_form.tongTien)+' đ';
    var elH = document.getElementById('bph-tong-tien-hdr');
    if (elH) elH.textContent = fmt(_form.tongTien);
    var el2 = document.getElementById('bph-tien-chu');
    if (el2) el2.textContent = _soSangChu(_form.tongTien);
  }

  // ============================================================
  // PICKER HÓA ĐƠN
  // ============================================================
  function openHoaDonPicker(){
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    if (!_form.doiTuong) {
      if (typeof showToast==='function') showToast('Vui lòng chọn đối tượng (KH/NCC) trước!', 'warning');
      return;
    }
    var ds = _layHoaDonChuaThanhToan(nv.hoaDonType, _form.doiTuong);
    var picked = (_form.hoaDonDoiTru||[]).map(function(h){return h.soHD;});
    ds = ds.filter(function(h){return picked.indexOf(h.soHD)<0;});

    var ov = document.createElement('div');
    ov.id = 'bank-hd-picker';
    ov.className = 'modal-overlay';
    ov.style.cssText = 'z-index:3500';
    ov.innerHTML =
      '<div class="hd-picker-modal">' +
        '<div class="hd-picker-header">' +
          '<span><i class="fas fa-search"></i> Chọn hóa đơn '+
          (nv.hoaDonType==='purchase'?'mua hàng':'bán hàng')+' để đối trừ</span>' +
          '<button class="modal-close" onclick="document.getElementById(\'bank-hd-picker\').remove()">×</button>' +
        '</div>' +
        '<div class="hd-picker-body">' +
          '<div style="padding:8px 14px;background:#eef5ff;font-size:13px;color:#1e5fa8">' +
            '<i class="fas fa-info-circle"></i> Đối tượng: <b>'+(_form.tenDoiTuong||'')+'</b> | ' +
            'Tìm thấy <b>'+ds.length+'</b> hóa đơn còn nợ' +
          '</div>' +
          '<div class="table-wrap"><table class="data-table">' +
            '<thead><tr><th style="width:34px"><input type="checkbox" id="bhd-pick-all"' +
              ' onchange="BankModule._pickAllHD(this)"/></th>' +
              '<th>Số HĐ</th><th>Ngày HĐ</th><th class="num">Giá trị</th>' +
              '<th class="num">Đã TT</th><th class="num">Còn nợ</th></tr></thead>' +
            '<tbody>' +
              (ds.length ? ds.map(function(h, i){
                return '<tr>' +
                  '<td><input type="checkbox" class="bhd-pick-cb" data-idx="'+i+'"/></td>' +
                  '<td><b>'+h.soHD+'</b></td><td>'+h.ngayHD+'</td>' +
                  '<td class="num">'+fmt(h.soTienHD)+'</td>' +
                  '<td class="num">'+fmt(h.daThanhToan)+'</td>' +
                  '<td class="num"><b style="color:var(--danger)">'+fmt(h.conNo)+'</b></td>' +
                '</tr>';
              }).join('') :
              '<tr><td colspan="6" class="ob-empty"><i class="fas fa-inbox"></i><br>' +
              'Đối tượng này không có hóa đơn nào còn nợ.</td></tr>') +
            '</tbody></table></div>' +
        '</div>' +
        '<div class="hd-picker-footer">' +
          '<button class="btn btn-light" onclick="document.getElementById(\'bank-hd-picker\').remove()">Hủy</button>' +
          '<button class="btn btn-primary" onclick="BankModule.confirmPickHoaDon()"><i class="fas fa-check"></i> Đồng ý</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.dataset.list = JSON.stringify(ds);
  }

  function _pickAllHD(cb){
    document.querySelectorAll('.bhd-pick-cb').forEach(function(x){x.checked = cb.checked;});
  }

  function confirmPickHoaDon(){
    var ov = document.getElementById('bank-hd-picker');
    if (!ov) return;
    var list = JSON.parse(ov.dataset.list||'[]');
    var checked = document.querySelectorAll('.bhd-pick-cb:checked');
    var added = 0;
    checked.forEach(function(cb){
      var idx = parseInt(cb.dataset.idx);
      var h = list[idx];
      if (!h) return;
      _form.hoaDonDoiTru.push({
        soHD:h.soHD, ngayHD:h.ngayHD, soTienHD:h.soTienHD,
        daThanhToan:h.daThanhToan, conNo:h.conNo,
        soTienDoiTru:h.conNo
      });
      added++;
    });
    ov.remove();
    if (added > 0) {
      _genChiTietTuHoaDon();
      _renderPhieuModal();
      if (typeof showToast==='function') showToast('Đã thêm '+added+' hóa đơn để đối trừ', 'success');
    }
  }

  function onChangeDoiTru(idx, val){
    if (!_form.hoaDonDoiTru[idx]) return;
    _form.hoaDonDoiTru[idx].soTienDoiTru = parseFloat(val)||0;
    _genChiTietTuHoaDon();
    _renderPhieuModal();
  }

  function removeHoaDon(idx){
    _form.hoaDonDoiTru.splice(idx, 1);
    _genChiTietTuHoaDon();
    _renderPhieuModal();
  }

  function _genChiTietTuHoaDon(){
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var tk = getTK(_form.tkNH)||{}, tkKT = tk.tkKT||'1121';
    var tkCN = nv.hoaDonType==='purchase'?'331':'131';
    _form.chiTiet = (_form.hoaDonDoiTru||[]).map(function(h){
      return _blankRow({
        tkNo: nv.loai==='thu'?tkKT:tkCN,
        tkCo: nv.loai==='thu'?tkCN:tkKT,
        dienGiai: (nv.loai==='thu'?'Thu':'Trả')+' công nợ HĐ '+h.soHD,
        soTien: h.soTienDoiTru,
        doiTuong: _form.doiTuong,
        tenDoiTuong: _form.tenDoiTuong||'',
        hoaDon: h.soHD
      });
    });
    if (_form.chiTiet.length===0) _genDinhKhoanTuDong();
  }

  function _layHoaDonChuaThanhToan(type, doiTuongCode){
    if (type==='sales') {
      var partner = (AppData.partners||[]).find(function(p){return p.code===doiTuongCode;});
      var ten = partner?partner.name:'';
      return (AppData.invoices||[])
        .filter(function(h){
          if (h.status==='Đã thanh toán') return false;
          return !ten || h.customer===ten || (partner && partner.taxCode && h.tax===partner.taxCode);
        })
        .map(function(h){
          var daTT = _tinhDaThanhToan(h.id);
          var conNo = (h.total||0) - daTT;
          return {soHD:h.id, ngayHD:h.date, soTienHD:h.total||0, daThanhToan:daTT, conNo:Math.max(0,conNo)};
        }).filter(function(h){return h.conNo>0;});
    }
    if (type==='purchase') {
      var purchases = AppData.purchases||[];
      return purchases
        .filter(function(p){
          if (doiTuongCode && p.supplier && p.supplier!==doiTuongCode &&
              p.supplierCode!==doiTuongCode) return false;
          return p.status!=='Đã thanh toán';
        })
        .map(function(p){
          var daTT = _tinhDaThanhToan(p.id);
          var tt = p.total||p.totalAmount||0;
          var conNo = tt - daTT;
          return {soHD:p.id, ngayHD:p.date, soTienHD:tt, daThanhToan:daTT, conNo:Math.max(0,conNo)};
        }).filter(function(h){return h.conNo>0;});
    }
    return [];
  }

  function _tinhDaThanhToan(soHD){
    var total = 0;
    var all = (AppData.cashVouchers||[]).concat(AppData.bankVouchers||[]);
    all.forEach(function(v){
      if (!v.daGhiSo) return;
      (v.chiTiet||[]).forEach(function(d){
        if (d.hoaDon===soHD) total += +d.soTien||0;
      });
    });
    return total;
  }

  // ============================================================
  // SAVE
  // ============================================================
  function savePhieu(ghiSo, themMoi){
    if (!_form) return;
    if (!_form.chiTiet || _form.chiTiet.length===0) {
      if (typeof showToast==='function') showToast('Phải có ít nhất 1 dòng định khoản!', 'error');
      return;
    }
    var tt = _calcTongTien();
    if (tt<=0) {
      if (typeof showToast==='function') showToast('Số tiền phải lớn hơn 0!', 'error');
      return;
    }
    _form.tongTien = tt;
    _form.daGhiSo = ghiSo!==false;  // mặc định true (Cất = ghi sổ)
    _form.nguoiLap = 'admin';
    var nghiepVuKeyNho = _form.nghiepVu;
    var loaiNho = _form.loai;
    delete _form.isNew;
    delete _form._readonly;

    if (!AppData.bankVouchers) AppData.bankVouchers = [];
    var ex = AppData.bankVouchers.findIndex(function(v){return v.id===_form.id;});
    if (ex>=0) AppData.bankVouchers[ex] = _form;
    else AppData.bankVouchers.unshift(_form);

    var savedId = _form.id;

    if (themMoi) {
      // Cất và Thêm - đóng phiếu hiện tại, mở phiếu mới cùng loại nghiệp vụ
      var ov = document.getElementById('bank-phieu-overlay');
      if (ov) ov.remove();
      _form = null;
      if (typeof showToast==='function')
        showToast('Đã cất '+savedId+'. Mở phiếu mới...', 'success');
      // mở phiếu mới
      openPhieu(nghiepVuKeyNho, loaiNho);
    } else {
      closePhieu();
      var bc = document.getElementById('bank-content');
      if (bc) bc.innerHTML = renderTabContent();
      if (typeof showToast==='function')
        showToast('Đã cất '+savedId, 'success');
      _form = null;
    }
  }

  function closePhieu(){
    var ov = document.getElementById('bank-phieu-overlay');
    if (ov) ov.remove();
    _form = null;
  }

  // ============================================================
  // CHUYỂN TIỀN NỘI BỘ — NH này → NH khác (cùng đơn vị)
  // ============================================================
  var _cnbForm = null;

  function openChuyenNoiBo(){
    var banks = AppData.bankAccounts||[];
    if (banks.length < 2) {
      if (typeof showToast==='function') showToast('Cần ít nhất 2 TK ngân hàng để chuyển nội bộ!', 'warning');
      return;
    }
    _cnbForm = {
      ngayCT: todayStr(),
      tkChuyen: banks[0].ma, tkNhan: banks[1].ma,
      soTien: 0, lyDo: 'Chuyển khoản nội bộ giữa các TK ngân hàng',
      phiNH: 0
    };

    var ov = document.createElement('div');
    ov.id = 'cnb-overlay';
    ov.className = 'modal-overlay';
    ov.style.cssText = 'z-index:3000';
    ov.innerHTML =
      '<div class="cash-phieu-modal" style="max-width:680px">' +
        '<div class="cash-phieu-header header-chi">' +
          '<div class="cph-title"><i class="fas fa-exchange-alt"></i>' +
            '<div><div class="cph-loai">CHUYỂN KHOẢN NỘI BỘ</div>' +
            '<div class="cph-id">Giữa các TK ngân hàng cùng đơn vị</div></div></div>' +
          '<button class="modal-close" onclick="document.getElementById(\'cnb-overlay\').remove()">×</button>' +
        '</div>' +
        '<div class="cash-phieu-body">' +
          '<div class="cph-row">' +
            '<div class="cph-field"><label>Ngày chứng từ</label>' +
              '<input type="date" class="form-control" value="'+toISODate(_cnbForm.ngayCT)+'"' +
              ' onchange="BankModule._cnbSet(\'ngayCT\', this.value)"/></div>' +
            '<div class="cph-field"><label>Số tiền chuyển <span class="req">*</span></label>' +
              '<input type="number" class="form-control" value="'+_cnbForm.soTien+'"' +
              ' oninput="BankModule._cnbSet(\'soTien\', this.value)"/></div>' +
          '</div>' +
          '<div class="cph-row">' +
            '<div class="cph-field cph-field-lg"><label><i class="fas fa-arrow-up" style="color:var(--danger)"></i> Từ TK (Bên chi)</label>' +
              '<select class="form-control" onchange="BankModule._cnbSet(\'tkChuyen\', this.value)">' +
                banks.map(function(b){
                  return '<option value="'+b.ma+'"'+(_cnbForm.tkChuyen===b.ma?' selected':'')+'>' +
                    b.nganHang+' - '+b.soTK+' (Số dư: '+fmt(tinhSoDuTK(b.ma))+')</option>';
                }).join('') + '</select></div>' +
          '</div>' +
          '<div class="cph-row">' +
            '<div class="cph-field cph-field-lg"><label><i class="fas fa-arrow-down" style="color:var(--success)"></i> Đến TK (Bên thu)</label>' +
              '<select class="form-control" onchange="BankModule._cnbSet(\'tkNhan\', this.value)">' +
                banks.map(function(b){
                  return '<option value="'+b.ma+'"'+(_cnbForm.tkNhan===b.ma?' selected':'')+'>' +
                    b.nganHang+' - '+b.soTK+' (Số dư: '+fmt(tinhSoDuTK(b.ma))+')</option>';
                }).join('') + '</select></div>' +
          '</div>' +
          '<div class="cph-row">' +
            '<div class="cph-field cph-field-lg"><label>Diễn giải</label>' +
              '<input type="text" class="form-control" value="'+_cnbForm.lyDo+'"' +
              ' oninput="BankModule._cnbSet(\'lyDo\', this.value)"/></div>' +
            '<div class="cph-field"><label>Phí NH (nếu có)</label>' +
              '<input type="number" class="form-control" value="'+_cnbForm.phiNH+'"' +
              ' oninput="BankModule._cnbSet(\'phiNH\', this.value)"/></div>' +
          '</div>' +
          '<div class="cph-info-box" style="background:#eef5ff;padding:12px;border-radius:8px;font-size:13px;color:#1e5fa8;margin-top:8px">' +
            '<i class="fas fa-info-circle"></i> ' +
            '<b>Hệ thống sẽ tự động tạo 2 chứng từ:</b><br>' +
            '• 1 UNC chi từ TK chuyển (Nợ TK 1121 — TK đến / Có TK 1121 — TK chuyển)<br>' +
            '• 1 GBC thu vào TK nhận<br>' +
            (_cnbForm.phiNH>0?'• Phí NH: hạch toán Nợ TK 6428 / Có TK 1121':'') +
          '</div>' +
        '</div>' +
        '<div class="cash-phieu-footer">' +
          '<div></div>' +
          '<div class="cph-actions">' +
            '<button class="btn btn-light" onclick="document.getElementById(\'cnb-overlay\').remove()"><i class="fas fa-times"></i> Đóng</button>' +
            '<button class="btn btn-primary" onclick="BankModule._cnbSave()"><i class="fas fa-check"></i> Tạo chứng từ chuyển khoản</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
  }

  function _cnbSet(key, val){
    if (key==='ngayCT') _cnbForm.ngayCT = fromISODate(val);
    else if (key==='soTien' || key==='phiNH') _cnbForm[key] = parseFloat(val)||0;
    else _cnbForm[key] = val;
  }

  function _cnbSave(){
    if (!_cnbForm.soTien || _cnbForm.soTien<=0) {
      if (typeof showToast==='function') showToast('Vui lòng nhập số tiền chuyển!', 'error'); return;
    }
    if (_cnbForm.tkChuyen===_cnbForm.tkNhan) {
      if (typeof showToast==='function') showToast('TK chuyển và TK nhận phải khác nhau!', 'error'); return;
    }

    var tkChuyen = getTK(_cnbForm.tkChuyen)||{};
    var tkNhan = getTK(_cnbForm.tkNhan)||{};
    var tkKTChuyen = tkChuyen.tkKT||'1121';
    var tkKTNhan = tkNhan.tkKT||'1121';

    if (!AppData.bankVouchers) AppData.bankVouchers = [];

    // Chứng từ CHI từ TK chuyển
    var idChi = nextSoCT('chi');
    var unc = _autoSoUNC();
    AppData.bankVouchers.unshift({
      id: idChi, loai:'chi', ngayCT:_cnbForm.ngayCT, ngayHT:_cnbForm.ngayCT,
      tkNH: _cnbForm.tkChuyen, nghiepVu:'chi-noi-bo',
      doiTuong: _cnbForm.tkNhan, tenDoiTuong: tkNhan.nganHang+' - '+tkNhan.soTK,
      lyDo: _cnbForm.lyDo+' (chuyển sang '+tkNhan.nganHang+')',
      chiTiet:[{
        tkNo: tkKTNhan, tkCo: tkKTChuyen,
        dienGiai: 'Chuyển nội bộ sang '+tkNhan.nganHang,
        soTien: _cnbForm.soTien
      }],
      tongTien: _cnbForm.soTien, soUNC: unc,
      daGhiSo: true, daDoiChieu: false, nguoiLap:'admin',
      _ckNoiBo: idChi
    });

    // Phí NH (nếu có)
    if (_cnbForm.phiNH > 0) {
      AppData.bankVouchers[0].chiTiet.push({
        tkNo:'6428', tkCo: tkKTChuyen,
        dienGiai:'Phí chuyển khoản', soTien:_cnbForm.phiNH
      });
      AppData.bankVouchers[0].tongTien += _cnbForm.phiNH;
    }

    // Chứng từ THU vào TK nhận
    var idThu = nextSoCT('thu');
    var gbc = _autoSoGBC();
    AppData.bankVouchers.unshift({
      id: idThu, loai:'thu', ngayCT:_cnbForm.ngayCT, ngayHT:_cnbForm.ngayCT,
      tkNH: _cnbForm.tkNhan, nghiepVu:'thu-noi-bo',
      doiTuong: _cnbForm.tkChuyen, tenDoiTuong: tkChuyen.nganHang+' - '+tkChuyen.soTK,
      lyDo: _cnbForm.lyDo+' (nhận từ '+tkChuyen.nganHang+')',
      chiTiet:[{
        tkNo: tkKTNhan, tkCo: tkKTChuyen,
        dienGiai: 'Nhận chuyển nội bộ từ '+tkChuyen.nganHang,
        soTien: _cnbForm.soTien
      }],
      tongTien: _cnbForm.soTien, soGBC: gbc,
      daGhiSo: true, daDoiChieu: false, nguoiLap:'admin',
      _ckNoiBo: idChi
    });

    document.getElementById('cnb-overlay').remove();
    document.getElementById('bank-content').innerHTML = renderTabContent();
    if (typeof showToast==='function')
      showToast('Đã tạo 2 CT chuyển khoản nội bộ: '+idChi+' và '+idThu, 'success');
    _cnbForm = null;
  }

  // ============================================================
  // PICKER ĐA DỤNG — chọn từ danh mục cho ô header / cell trong bảng
  // Hỗ trợ: doiTuong (KH/NCC/NV) | kheUocVay | khoanMucCP | congTrinh | donDatHang
  // ============================================================
  var _pickerCfg = null;

  // Mở picker cho ô HEADER "Mã đối tượng"
  function openDoiTuongPicker(){
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var t = nv.doiTuongType || 'partner';
    var rows = [];
    var title = '';
    if (t==='bank') {
      title = 'Chọn TK ngân hàng';
      rows = (AppData.bankAccounts||[]).map(function(b){
        return {ma:b.ma, ten:b.nganHang+' - '+b.soTK, sub:b.chiNhanh||'', extra:b.tkKT};
      });
    } else if (t==='employee') {
      title = 'Chọn nhân viên';
      rows = (AppData.nhanVien||[]).map(function(n){
        return {ma:n.ma, ten:n.ten, sub:n.chucVu, extra:n.phongBan};
      });
    } else if (t==='customer') {
      title = 'Chọn khách hàng';
      rows = (AppData.partners||[]).filter(function(p){return p.isCustomer;}).map(function(p){
        return {ma:p.code, ten:p.name, sub:p.taxCode||'', extra:'Phải thu: '+fmt(p.receivable||0)};
      });
    } else if (t==='supplier') {
      title = 'Chọn nhà cung cấp';
      rows = (AppData.partners||[]).filter(function(p){return p.isSupplier;}).map(function(p){
        return {ma:p.code, ten:p.name, sub:p.taxCode||'', extra:'Phải trả: '+fmt(p.payable||0)};
      });
    } else {
      title = 'Chọn đối tác';
      rows = (AppData.partners||[]).map(function(p){
        return {ma:p.code, ten:p.name, sub:p.taxCode||'', extra:''};
      });
    }
    _pickerCfg = {
      target:'header', field:'doiTuong', title:title, rows:rows,
      onPick:function(item){ onChangeDoiTuong(item.ma); }
    };
    _renderPicker();
  }

  // Mở picker cho 1 ô trong DÒNG hạch toán
  function openRowPicker(rowIdx, field){
    var title='', rows=[];
    if (field==='doiTuong') {
      var nv = NGHIEP_VU[_form.nghiepVu]||{}, t = nv.doiTuongType;
      if (t==='customer') {
        title='Chọn khách hàng';
        rows = (AppData.partners||[]).filter(function(p){return p.isCustomer;}).map(_mapPartner);
      } else if (t==='supplier') {
        title='Chọn nhà cung cấp';
        rows = (AppData.partners||[]).filter(function(p){return p.isSupplier;}).map(_mapPartner);
      } else if (t==='employee') {
        title='Chọn nhân viên';
        rows = (AppData.nhanVien||[]).map(function(n){return {ma:n.ma, ten:n.ten, sub:n.chucVu, extra:n.phongBan};});
      } else {
        title='Chọn đối tượng (KH / NCC / NV)';
        rows = (AppData.partners||[]).map(_mapPartner)
          .concat((AppData.nhanVien||[]).map(function(n){return {ma:n.ma, ten:n.ten, sub:'Nhân viên', extra:n.chucVu};}));
      }
    } else if (field==='kheUocVay') {
      title='Chọn khế ước đi vay';
      rows = (AppData.kheUocVay||[]).map(function(k){
        return {ma:k.ma, ten:k.soHopDong+' - '+k.nganHang,
          sub:'Vay: '+fmt(k.soTienVay)+' | Đã trả: '+fmt(k.soDaTra),
          extra:'LS: '+k.laiSuat+'% | Hạn: '+k.ngayDaoHan};
      });
    } else if (field==='khoanMucCP') {
      title='Chọn khoản mục chi phí';
      rows = (AppData.khoanMucCP||[]).map(function(k){
        return {ma:k.ma, ten:k.ten, sub:'', extra:''};
      });
    } else if (field==='congTrinh') {
      title='Chọn công trình / vụ việc';
      rows = (AppData.congTrinh||[]).map(function(c){
        return {ma:c.ma, ten:c.ten, sub:c.chuDauTu, extra:c.tinhTrang};
      });
    } else if (field==='donDatHang') {
      title='Chọn đơn đặt hàng / mua hàng (PO)';
      var sos = (AppData.salesOrders||[]).map(function(s){
        return {ma:s.id, ten:s.customerName||'', sub:'Ngày: '+s.date, extra:'PO bán hàng'};
      });
      var pos = (AppData.purchases||[]).map(function(p){
        return {ma:p.donDatHang||p.id, ten:p.supplierName||p.supplier||'',
          sub:'Ngày: '+p.date+' | '+fmt(p.total||0), extra:'DMH'};
      });
      rows = sos.concat(pos);
    }
    _pickerCfg = {
      target:'row', rowIdx:rowIdx, field:field, title:title, rows:rows,
      onPick:function(item){
        if (!_form.chiTiet[rowIdx]) return;
        _form.chiTiet[rowIdx][field] = item.ma;
        if (field==='doiTuong') _form.chiTiet[rowIdx].tenDoiTuong = item.ten;
        if (field==='kheUocVay') {
          var k = (AppData.kheUocVay||[]).find(function(x){return x.ma===item.ma;});
          if (k) {
            if (_form.loai==='thu') _form.chiTiet[rowIdx].tkCo = k.tkVay||'341';
            else _form.chiTiet[rowIdx].tkNo = k.tkVay||'341';
          }
        }
        _refreshChiTiet();
      }
    };
    _renderPicker();
  }

  function _mapPartner(p){
    var roles = [];
    if (p.isCustomer) roles.push('KH');
    if (p.isSupplier) roles.push('NCC');
    return {ma:p.code, ten:p.name, sub:p.taxCode||p.phone||'',
      extra:roles.join('+')+(p.receivable?' | Phải thu: '+fmt(p.receivable):'')+(p.payable?' | Phải trả: '+fmt(p.payable):'')};
  }

  function _renderPicker(){
    var old = document.getElementById('bank-picker-overlay');
    if (old) old.remove();
    if (!_pickerCfg) return;

    var ov = document.createElement('div');
    ov.id = 'bank-picker-overlay';
    ov.className = 'modal-overlay';
    ov.style.cssText = 'z-index:4000';
    ov.innerHTML =
      '<div class="misa-picker-modal">' +
        '<div class="misa-picker-header">' +
          '<span><i class="fas fa-search"></i> '+_pickerCfg.title+'</span>' +
          '<button class="modal-close" onclick="BankModule._closePicker()">×</button>' +
        '</div>' +
        '<div class="misa-picker-search">' +
          '<i class="fas fa-search"></i>' +
          '<input id="bk-pick-q" type="text" placeholder="Gõ mã, tên, MST... để tìm" oninput="BankModule._filterPicker(this.value)" autofocus/>' +
          '<span class="misa-picker-count" id="bk-pick-count">'+_pickerCfg.rows.length+' bản ghi</span>' +
        '</div>' +
        '<div class="misa-picker-body" id="bk-pick-body">' +
          _renderPickerRows(_pickerCfg.rows) +
        '</div>' +
        '<div class="misa-picker-footer">' +
          '<button class="btn btn-light" onclick="BankModule._closePicker()">Đóng (Esc)</button>' +
          '<span style="font-size:11px;color:#6b7a8d">Click 1 dòng để chọn</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);

    setTimeout(function(){
      var inp = document.getElementById('bk-pick-q');
      if (inp) inp.focus();
    }, 50);
  }

  function _renderPickerRows(list){
    if (!list.length) return '<div class="misa-picker-empty"><i class="fas fa-inbox"></i><br>Không có dữ liệu phù hợp</div>';
    return '<table class="data-table misa-picker-table">' +
      '<thead><tr><th style="width:130px">Mã</th><th>Tên</th><th>Thông tin</th><th>Khác</th></tr></thead>' +
      '<tbody>' +
      list.map(function(r, i){
        return '<tr onclick="BankModule._pickRow('+i+')" class="misa-pick-row">' +
          '<td><b>'+(r.ma||'')+'</b></td>' +
          '<td>'+(r.ten||'')+'</td>' +
          '<td><span class="misa-pick-sub">'+(r.sub||'')+'</span></td>' +
          '<td><span class="misa-pick-extra">'+(r.extra||'')+'</span></td>' +
        '</tr>';
      }).join('') +
      '</tbody></table>';
  }

  function _filterPicker(q){
    if (!_pickerCfg) return;
    var s = (q||'').toLowerCase().trim();
    var filtered = !s ? _pickerCfg.rows : _pickerCfg.rows.filter(function(r){
      var hay = ((r.ma||'')+' '+(r.ten||'')+' '+(r.sub||'')+' '+(r.extra||'')).toLowerCase();
      return hay.indexOf(s)>=0;
    });
    _pickerCfg._filtered = filtered;
    var b = document.getElementById('bk-pick-body');
    if (b) b.innerHTML = _renderPickerRows(filtered);
    var c = document.getElementById('bk-pick-count');
    if (c) c.textContent = filtered.length+' / '+_pickerCfg.rows.length+' bản ghi';
  }

  function _pickRow(idx){
    if (!_pickerCfg) return;
    var src = _pickerCfg._filtered || _pickerCfg.rows;
    var item = src[idx];
    if (!item) return;
    var fn = _pickerCfg.onPick;
    _closePicker();
    if (fn) fn(item);
    _pickerCfg = null;
  }

  function _closePicker(){
    var ov = document.getElementById('bank-picker-overlay');
    if (ov) ov.remove();
  }

  // ============================================================
  // SỐ → CHỮ
  // ============================================================
  function _soSangChu(n){
    n = Math.round(+n||0);
    if (n===0) return 'Không đồng';
    var unit = ['','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
    function ddoc(s){
      var t = +s[0], c = +s[1], d = +s[2], r = '';
      if (t>0) r += unit[t]+' trăm ';
      if (c>1) r += unit[c]+' mươi ';
      else if (c===1) r += 'mười ';
      else if (t>0 && d>0) r += 'lẻ ';
      if (d>0) {
        if (c>1 && d===1) r += 'mốt';
        else if (c>0 && d===5) r += 'lăm';
        else r += unit[d];
      }
      return r.trim();
    }
    var s = String(n);
    while (s.length%3) s = '0'+s;
    var groups = s.match(/.{3}/g);
    var labels = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ'];
    var out = '', len = groups.length;
    for (var i=0; i<len; i++) {
      var part = ddoc(groups[i]);
      if (part) out += part+' '+labels[len-1-i]+' ';
    }
    out = out.trim().replace(/\s+/g, ' ');
    return out.charAt(0).toUpperCase()+out.slice(1)+' đồng';
  }

  return {
    render: render, switchTab: switchTab, setFilter: setFilter,
    openPhieu: openPhieu, editPhieu: editPhieu, viewPhieu: viewPhieu, deletePhieu: deletePhieu,
    closePhieu: closePhieu, savePhieu: savePhieu,
    onChangeField: onChangeField, onChangeNghiepVu: onChangeNghiepVu,
    onChangeDoiTuong: onChangeDoiTuong, onChangeChiTiet: onChangeChiTiet,
    onChangeChiTietMoney: onChangeChiTietMoney, _refmtMoney: _refmtMoney,
    onChangeRowDoiTuong: onChangeRowDoiTuong, onChangeNhanVien: onChangeNhanVien,
    onChangeDoiTru: onChangeDoiTru,
    addChiTiet: addChiTiet, removeChiTiet: removeChiTiet, clearChiTiet: clearChiTiet,
    openHoaDonPicker: openHoaDonPicker, _pickAllHD: _pickAllHD,
    confirmPickHoaDon: confirmPickHoaDon, removeHoaDon: removeHoaDon,
    toggleDoiChieu: toggleDoiChieu, matchAll: matchAll,
    openChuyenNoiBo: openChuyenNoiBo, _cnbSet: _cnbSet, _cnbSave: _cnbSave,
    // Picker đa dụng
    openDoiTuongPicker: openDoiTuongPicker, openRowPicker: openRowPicker,
    _filterPicker: _filterPicker, _pickRow: _pickRow, _closePicker: _closePicker,
    _NGHIEP_VU: NGHIEP_VU
  };
})();

function renderBank() { BankModule.render(); }
