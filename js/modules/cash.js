// ============================================================
// MODULE: TIỀN MẶT (Cash) — Phỏng theo MISA AMIS
// ============================================================
// Cấu trúc:
//  1. Danh mục NGHIỆP VỤ (13 thu + 13 chi) — mỗi nghiệp vụ có công thức định khoản tự động
//  2. Tab Quy trình | Sổ quỹ | Phiếu thu/chi | Báo cáo
//  3. Lập phiếu thu/chi:
//     - Chọn nghiệp vụ → tự động sinh dòng định khoản (TK Nợ / TK Có / Diễn giải)
//     - Đối trừ công nợ: chọn hóa đơn khách/NCC để thanh toán
//     - Tự sinh số phiếu (PT00001, PC00001)
//  4. Báo cáo:
//     - Sổ quỹ tiền mặt (S07-DNN)
//     - Tổng hợp Thu/Chi theo nghiệp vụ
// ============================================================

var CashModule = (function () {

  // ============================================================
  // DANH MỤC NGHIỆP VỤ — mỗi nghiệp vụ là 1 "công thức"
  // gồm: TK Nợ / TK Có mặc định, có cần đối trừ công nợ không...
  // ============================================================
  var NGHIEP_VU = {
    // ============== THU TIỀN MẶT ==============
    'rut-tg-ve-quy': {
      label:'Rút TGNH về nhập quỹ tiền mặt',
      loai:'thu', icon:'fas fa-university',
      tkNo:'1111', tkCo:'1121',
      doiTuongType:'bank',
      caseInfo:'Nợ TK 111 / Có TK 112'
    },
    'thu-kh-ung-truoc': {
      label:'Thu tiền khách hàng ứng trước',
      loai:'thu', icon:'fas fa-hand-holding-usd',
      tkNo:'1111', tkCo:'131',
      doiTuongType:'customer',
      caseInfo:'Nợ TK 111 / Có TK 131 (ứng trước)'
    },
    'thu-theo-hd': {
      label:'Thu tiền theo hóa đơn',
      loai:'thu', icon:'fas fa-file-invoice',
      tkNo:'1111', tkCo:'131',
      doiTuongType:'customer',
      doiTruCongNo:true, hoaDonType:'sales',
      caseInfo:'Nợ TK 111 / Có TK 131 — Đối trừ công nợ phải thu'
    },
    'thu-theo-hd-nhieu-kh': {
      label:'Thu tiền theo hóa đơn nhiều khách hàng',
      loai:'thu', icon:'fas fa-users',
      tkNo:'1111', tkCo:'131',
      doiTuongType:'customer',
      doiTruCongNo:true, hoaDonType:'sales', multiPartner:true,
      caseInfo:'Nợ TK 111 / Có TK 131 (nhiều khách)'
    },
    'thu-hoan-ung': {
      label:'Thu hoàn ứng sau khi quyết toán tạm ứng',
      loai:'thu', icon:'fas fa-undo',
      tkNo:'1111', tkCo:'141',
      doiTuongType:'employee',
      caseInfo:'Nợ TK 111 / Có TK 141'
    },
    'thu-hoi-cho-vay': {
      label:'Thu hồi các khoản cho vay',
      loai:'thu', icon:'fas fa-money-check',
      tkNo:'1111', tkCo:'1283',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 111 / Có TK 1283'
    },
    'thu-lai-tien-gui': {
      label:'Thu lãi tiền gửi / lãi đầu tư',
      loai:'thu', icon:'fas fa-percentage',
      tkNo:'1111', tkCo:'515',
      doiTuongType:'bank',
      caseInfo:'Nợ TK 111 / Có TK 515'
    },
    'thu-ban-hang-tt': {
      label:'Bán hàng thu tiền ngay',
      loai:'thu', icon:'fas fa-cash-register',
      tkNo:'1111', tkCo:'511',
      doiTuongType:'customer', coVAT:true,
      caseInfo:'Nợ TK 111 / Có TK 511, 3331'
    },
    'thu-vay': {
      label:'Nhận tiền vay bằng tiền mặt',
      loai:'thu', icon:'fas fa-coins',
      tkNo:'1111', tkCo:'341',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 111 / Có TK 341'
    },
    'thu-gop-von': {
      label:'Nhận góp vốn bằng tiền mặt',
      loai:'thu', icon:'fas fa-handshake',
      tkNo:'1111', tkCo:'411',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 111 / Có TK 411'
    },
    'thu-thanh-ly': {
      label:'Thu thanh lý, nhượng bán TSCĐ/CCDC',
      loai:'thu', icon:'fas fa-recycle',
      tkNo:'1111', tkCo:'711',
      doiTuongType:'customer', coVAT:true,
      caseInfo:'Nợ TK 111 / Có TK 711, 3331'
    },
    'thu-boi-thuong': {
      label:'Thu bồi thường, phạt vi phạm hợp đồng',
      loai:'thu', icon:'fas fa-gavel',
      tkNo:'1111', tkCo:'711',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 111 / Có TK 711'
    },
    'thu-khac': {
      label:'Thu khác',
      loai:'thu', icon:'fas fa-ellipsis-h',
      tkNo:'1111', tkCo:'711',
      doiTuongType:'free',
      caseInfo:'Nợ TK 111 / Có TK 711 (hoặc TK khác)'
    },

    // ============== CHI TIỀN MẶT ==============
    'chi-nop-tg': {
      label:'Mang tiền mặt gửi vào ngân hàng',
      loai:'chi', icon:'fas fa-university',
      tkNo:'1121', tkCo:'1111',
      doiTuongType:'bank',
      caseInfo:'Nợ TK 112 / Có TK 111'
    },
    'chi-tra-ncc-truoc': {
      label:'Trả trước tiền hàng cho NCC (không theo HĐ)',
      loai:'chi', icon:'fas fa-hand-holding-usd',
      tkNo:'331', tkCo:'1111',
      doiTuongType:'supplier',
      caseInfo:'Nợ TK 331 (ứng trước) / Có TK 111'
    },
    'chi-tra-ncc-hd': {
      label:'Trả tiền NCC theo hóa đơn',
      loai:'chi', icon:'fas fa-file-invoice-dollar',
      tkNo:'331', tkCo:'1111',
      doiTuongType:'supplier',
      doiTruCongNo:true, hoaDonType:'purchase',
      caseInfo:'Nợ TK 331 / Có TK 111 — Đối trừ công nợ phải trả'
    },
    'tam-ung-nv': {
      label:'Tạm ứng cho nhân viên',
      loai:'chi', icon:'fas fa-user-clock',
      tkNo:'141', tkCo:'1111',
      doiTuongType:'employee',
      caseInfo:'Nợ TK 141 / Có TK 111'
    },
    'chi-cho-vay': {
      label:'Chi cho vay',
      loai:'chi', icon:'fas fa-money-bill-transfer',
      tkNo:'1283', tkCo:'1111',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 1283 / Có TK 111'
    },
    'chi-nop-thue-nk': {
      label:'Nộp thuế GTGT hàng nhập khẩu',
      loai:'chi', icon:'fas fa-file-import',
      tkNo:'33312', tkCo:'1111',
      doiTuongType:'free',
      caseInfo:'Nợ TK 33312 / Có TK 111'
    },
    'chi-nop-thue-tndn': {
      label:'Nộp thuế TNDN tạm tính',
      loai:'chi', icon:'fas fa-file-invoice',
      tkNo:'3334', tkCo:'1111',
      doiTuongType:'free',
      caseInfo:'Nợ TK 3334 / Có TK 111'
    },
    'chi-nop-thue-khac': {
      label:'Nộp các loại thuế khác (GTGT, TTĐB, TNCN…)',
      loai:'chi', icon:'fas fa-file-signature',
      tkNo:'333', tkCo:'1111',
      doiTuongType:'free',
      caseInfo:'Nợ TK 333x / Có TK 111'
    },
    'chi-tra-luong': {
      label:'Trả lương nhân viên',
      loai:'chi', icon:'fas fa-money-check-alt',
      tkNo:'334', tkCo:'1111',
      doiTuongType:'free',
      caseInfo:'Nợ TK 334 / Có TK 111'
    },
    'chi-mua-vpp': {
      label:'Chi mua ngoài có hóa đơn (VPP, dịch vụ…)',
      loai:'chi', icon:'fas fa-shopping-bag',
      tkNo:'642', tkCo:'1111',
      doiTuongType:'supplier', coVAT:true,
      caseInfo:'Nợ TK 6xx, 1331 / Có TK 111'
    },
    'chi-bao-hiem': {
      label:'Nộp bảo hiểm cho nhân viên',
      loai:'chi', icon:'fas fa-shield-alt',
      tkNo:'3383', tkCo:'1111',
      doiTuongType:'free',
      caseInfo:'Nợ TK 3383, 3384 / Có TK 111'
    },
    'chi-noi-bo': {
      label:'Chuyển tiền cho chi nhánh khác',
      loai:'chi', icon:'fas fa-exchange-alt',
      tkNo:'1361', tkCo:'1111',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 1361 / Có TK 111'
    },
    'chi-tra-vay': {
      label:'Trả tiền vay',
      loai:'chi', icon:'fas fa-hand-holding',
      tkNo:'341', tkCo:'1111',
      doiTuongType:'partner',
      caseInfo:'Nợ TK 341 / Có TK 111'
    },
    'chi-khac': {
      label:'Chi khác',
      loai:'chi', icon:'fas fa-ellipsis-h',
      tkNo:'811', tkCo:'1111',
      doiTuongType:'free',
      caseInfo:'Nợ TK 811 (hoặc TK khác) / Có TK 111'
    }
  };

  // ============================================================
  // STATE
  // ============================================================
  var _tab = 'quy-trinh';
  var _filterLoai = 'all', _filterQuy = 'all', _filterFromDate = null, _filterToDate = null, _filterSearch = '';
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
    var prefix = loai==='thu'?'PT':'PC', max = 0;
    AppData.cashVouchers.forEach(function(v){
      if (v.id && v.id.indexOf(prefix)===0) {
        var n = parseInt(v.id.slice(prefix.length))||0;
        if (n>max) max = n;
      }
    });
    return prefix + ('00000'+(max+1)).slice(-5);
  }
  function getQuy(ma){ return (AppData.cashFunds||[]).find(function(q){return q.ma===ma;}); }
  function getNV(k){ return NGHIEP_VU[k]; }

  function tinhSoDuQuy(maQuy){
    var quy = getQuy(maQuy);
    if (!quy) return 0;
    var sd = quy.soDuDK||0;
    AppData.cashVouchers.forEach(function(v){
      if (v.quy!==maQuy || !v.daGhiSo) return;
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
      '<div class="cash-page">' +
        renderHeaderStats() +
        renderTabBar() +
        '<div id="cash-content">' + renderTabContent() + '</div>' +
      '</div>';
  }

  function renderHeaderStats(){
    var totalSoDu = (AppData.cashFunds||[]).reduce(function(s,q){return s+tinhSoDuQuy(q.ma);},0);
    var thisMonth = new Date(), firstDay = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1);
    var thu=0, chi=0, count=0;
    AppData.cashVouchers.forEach(function(v){
      var d = parseDate(v.ngayCT);
      if (d && d>=firstDay) {
        count++;
        if (v.loai==='thu') thu += +v.tongTien||0;
        else chi += +v.tongTien||0;
      }
    });
    return '<div class="cash-stats">' +
      '<div class="cash-stat-card stat-balance"><div class="stat-icon"><i class="fas fa-wallet"></i></div>' +
      '<div class="stat-info"><div class="stat-label">Tồn quỹ hiện tại</div><div class="stat-value">'+fmt(totalSoDu)+' đ</div></div></div>' +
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
      {key:'phieu',     label:'Phiếu thu / chi',     icon:'fas fa-file-invoice'},
      {key:'so-quy',    label:'Sổ quỹ tiền mặt',     icon:'fas fa-book'},
      {key:'bao-cao',   label:'Báo cáo',             icon:'fas fa-chart-line'}
    ];
    return '<div class="cash-tab-bar">' +
      tabs.map(function(t){
        return '<button class="cash-tab'+(_tab===t.key?' active':'')+'" onclick="CashModule.switchTab(\''+t.key+'\')">' +
          '<i class="'+t.icon+'"></i> '+t.label+'</button>';
      }).join('') + '</div>';
  }

  function renderTabContent(){
    if (_tab==='quy-trinh') return renderQuyTrinh();
    if (_tab==='phieu')     return renderPhieuList();
    if (_tab==='so-quy')    return renderSoQuy();
    if (_tab==='bao-cao')   return renderBaoCao();
    return '';
  }

  function switchTab(t){
    _tab = t;
    document.getElementById('cash-content').innerHTML = renderTabContent();
    var bar = document.querySelector('.cash-tab-bar');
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
            return '<div class="qt-nv-item" onclick="CashModule.openPhieu(\''+it.key+'\')">' +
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

    return '<div class="cash-quytrinh">' +
      '<div class="qt-intro"><i class="fas fa-info-circle"></i> ' +
      '<span>Chọn loại nghiệp vụ → Hệ thống tự động sinh dòng định khoản theo công thức chuẩn TT133/TT200. ' +
      'Đối với các nghiệp vụ liên quan đến công nợ, có thể chọn hóa đơn để đối trừ.</span></div>' +
      '<div class="qt-grid">' +
        renderCol('THU TIỀN MẶT', 'fas fa-arrow-down', nvThu, 'qt-col-thu') +
        renderCol('CHI TIỀN MẶT', 'fas fa-arrow-up', nvChi, 'qt-col-chi') +
      '</div></div>';
  }

  // ============================================================
  // TAB 2: DANH SÁCH PHIẾU
  // ============================================================
  function renderPhieuList(){
    var list = filterPhieu(AppData.cashVouchers);

    var header = '<div class="cash-toolbar">' +
      '<div class="ct-filters">' +
        '<select class="ct-filter-select" onchange="CashModule.setFilter(\'loai\', this.value)">' +
          '<option value="all"'+(_filterLoai==='all'?' selected':'')+'>Tất cả</option>' +
          '<option value="thu"'+(_filterLoai==='thu'?' selected':'')+'>Phiếu thu</option>' +
          '<option value="chi"'+(_filterLoai==='chi'?' selected':'')+'>Phiếu chi</option>' +
        '</select>' +
        '<select class="ct-filter-select" onchange="CashModule.setFilter(\'quy\', this.value)">' +
          '<option value="all">Tất cả quỹ</option>' +
          (AppData.cashFunds||[]).map(function(q){
            return '<option value="'+q.ma+'"'+(_filterQuy===q.ma?' selected':'')+'>'+q.ten+'</option>';
          }).join('') +
        '</select>' +
        '<input type="date" class="ct-filter-date"'+(_filterFromDate?' value="'+_filterFromDate+'"':'') +
          ' onchange="CashModule.setFilter(\'from\', this.value)"/>' +
        '<input type="date" class="ct-filter-date"'+(_filterToDate?' value="'+_filterToDate+'"':'') +
          ' onchange="CashModule.setFilter(\'to\', this.value)"/>' +
        '<input type="text" class="ct-filter-text" placeholder="Tìm kiếm..." value="'+_filterSearch+'"' +
          ' oninput="CashModule.setFilter(\'q\', this.value)"/>' +
      '</div>' +
      '<div class="ct-actions">' +
        '<button class="btn btn-light btn-sm" onclick="CashModule.openPhieu(null, \'thu\')"><i class="fas fa-plus"></i> Phiếu thu</button>' +
        '<button class="btn btn-primary btn-sm" onclick="CashModule.openPhieu(null, \'chi\')"><i class="fas fa-plus"></i> Phiếu chi</button>' +
      '</div></div>';

    var rows = list.length ? list.map(function(v){
      var nv = getNV(v.nghiepVu)||{label:'(không xác định)'};
      var quy = getQuy(v.quy);
      return '<tr>' +
        '<td><span class="badge-pill '+(v.loai==='thu'?'badge-success':'badge-danger')+'">' +
          (v.loai==='thu'?'<i class="fas fa-arrow-down"></i> Thu':'<i class="fas fa-arrow-up"></i> Chi')+'</span></td>' +
        '<td><b>'+v.id+'</b></td>' +
        '<td>'+v.ngayCT+'</td>' +
        '<td>'+(quy?quy.ten:v.quy)+'</td>' +
        '<td><div class="cell-nv">'+nv.label+'</div>' +
          '<div class="cell-sub">'+(v.tenDoiTuong||'')+'</div></td>' +
        '<td>'+(v.lyDo||'')+'</td>' +
        '<td class="num"><b style="color:'+(v.loai==='thu'?'var(--success)':'var(--danger)')+'">' +
          (v.loai==='thu'?'+':'−')+fmt(v.tongTien)+'</b></td>' +
        '<td>'+(v.daGhiSo
          ? '<span class="badge-pill badge-success" style="font-size:11px"><i class="fas fa-check"></i> Đã ghi sổ</span>'
          : '<span class="badge-pill" style="background:#f4b400;color:#fff;font-size:11px">Chưa ghi sổ</span>')+'</td>' +
        '<td>' +
          '<button class="act-btn" onclick="CashModule.viewPhieu(\''+v.id+'\')" title="Xem"><i class="fas fa-eye"></i></button>' +
          '<button class="act-btn" onclick="CashModule.editPhieu(\''+v.id+'\')" title="Sửa"><i class="fas fa-edit"></i></button>' +
          '<button class="act-btn" onclick="CloneModule.showMenu(event,\'cash\',\''+v.id+'\')" title="Nhân bản" style="color:#9b59b6"><i class="fas fa-copy"></i></button>' +
          '<button class="act-btn danger" onclick="CashModule.deletePhieu(\''+v.id+'\')" title="Xóa"><i class="fas fa-trash"></i></button>' +
        '</td></tr>';
    }).join('')
    : '<tr><td colspan="9" class="ob-empty"><i class="fas fa-inbox"></i><br>Chưa có phiếu nào.</td></tr>';

    return '<div class="card cash-card"><div class="card-body" style="padding:0">' +
      header +
      '<div class="table-wrap"><table class="data-table cash-table">' +
        '<thead><tr><th>Loại</th><th>Số phiếu</th><th>Ngày</th><th>Quỹ</th>' +
        '<th>Nghiệp vụ / Đối tượng</th><th>Lý do</th><th class="num">Số tiền</th>' +
        '<th>Trạng thái</th><th style="width:120px">Thao tác</th></tr></thead>' +
        '<tbody>'+rows+'</tbody></table></div>' +
      '<div class="cash-summary">' +
        '<span>Tổng số: <b>'+list.length+'</b> phiếu</span>' +
        '<span>Thu: <b style="color:var(--success)">+'+
          fmt(list.filter(function(v){return v.loai==='thu';}).reduce(function(s,v){return s+(+v.tongTien||0);},0))+'</b></span>' +
        '<span>Chi: <b style="color:var(--danger)">−'+
          fmt(list.filter(function(v){return v.loai==='chi';}).reduce(function(s,v){return s+(+v.tongTien||0);},0))+'</b></span>' +
      '</div></div></div>';
  }

  function filterPhieu(list){
    return list.filter(function(v){
      if (_filterLoai!=='all' && v.loai!==_filterLoai) return false;
      if (_filterQuy!=='all' && v.quy!==_filterQuy) return false;
      if (_filterFromDate) { var d = parseDate(v.ngayCT); if (d && d < new Date(_filterFromDate)) return false; }
      if (_filterToDate) { var d = parseDate(v.ngayCT); var td = new Date(_filterToDate); td.setHours(23,59,59); if (d && d > td) return false; }
      if (_filterSearch) {
        var s = _filterSearch.toLowerCase();
        var hay = [v.id,v.lyDo,v.tenDoiTuong].filter(Boolean).join(' ').toLowerCase();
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
    else if (key==='quy') _filterQuy = val;
    else if (key==='from') _filterFromDate = val;
    else if (key==='to') _filterToDate = val;
    else if (key==='q') _filterSearch = val;
    document.getElementById('cash-content').innerHTML = renderPhieuList();
  }

  // ============================================================
  // TAB 3: SỔ QUỸ TIỀN MẶT (Mẫu S07-DNN)
  // ============================================================
  function renderSoQuy(){
    var maQuy = _filterQuy==='all' ? (AppData.cashFunds[0]||{}).ma : _filterQuy;
    var quy = getQuy(maQuy);
    if (!quy) return '<div class="ob-empty" style="padding:40px">Chưa có quỹ tiền mặt nào.</div>';

    var phieus = AppData.cashVouchers
      .filter(function(v){return v.quy===maQuy;})
      .sort(function(a,b){
        var da = parseDate(a.ngayCT), db = parseDate(b.ngayCT);
        return (da?da.getTime():0) - (db?db.getTime():0);
      });

    var soDu = quy.soDuDK||0, totalThu = 0, totalChi = 0;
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
        '<div><span class="card-title"><i class="fas fa-book"></i> Sổ quỹ tiền mặt — Mẫu S07-DNN</span>' +
        '<div style="font-size:12px;color:#6b7a8d;margin-top:2px">Quỹ: <b>'+quy.ten+
        '</b> | Tài khoản: <b>'+quy.tkQuy+'</b> | Thủ quỹ: <b>'+(quy.thuQuy||'-')+'</b></div></div>' +
        '<select class="form-control" style="width:200px" onchange="CashModule.setFilter(\'quy\', this.value)">' +
          (AppData.cashFunds||[]).map(function(q){
            return '<option value="'+q.ma+'"'+(q.ma===maQuy?' selected':'')+'>'+q.ten+'</option>';
          }).join('') + '</select>' +
      '</div>' +
      '<div class="card-body" style="padding:0">' +
      '<div class="table-wrap"><table class="data-table cash-soquy">' +
        '<thead><tr><th>STT</th><th>Ngày</th><th>Số CT</th><th>Diễn giải</th>' +
        '<th>TK Nợ</th><th>TK Có</th><th class="num">Thu</th>' +
        '<th class="num">Chi</th><th class="num">Tồn quỹ</th></tr></thead>' +
        '<tbody>'+rows+'</tbody></table></div></div></div>';
  }

  // ============================================================
  // TAB 4: BÁO CÁO
  // ============================================================
  function renderBaoCao(){
    var stats = {};
    AppData.cashVouchers.forEach(function(v){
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

    return '<div class="cash-baocao">' +
      '<div class="card cash-card">' +
        '<div class="card-header"><span class="card-title"><i class="fas fa-arrow-down"></i> Tổng hợp THU theo nghiệp vụ</span></div>' +
        '<div class="card-body" style="padding:0"><table class="data-table">' +
          '<thead><tr><th>Nghiệp vụ</th><th class="num">Số phiếu</th><th class="num">Tổng tiền</th></tr></thead>' +
          '<tbody>'+(rowsThu||'<tr><td colspan="3" class="ob-empty">Chưa có phiếu thu</td></tr>') +
          '<tr class="row-total"><td><b>Tổng cộng</b></td><td class="num"><b>' +
            AppData.cashVouchers.filter(function(v){return v.loai==='thu';}).length+'</b></td>' +
            '<td class="num"><b style="color:var(--success)">+'+fmt(totalThu)+'</b></td></tr>' +
          '</tbody></table></div></div>' +
      '<div class="card cash-card" style="margin-top:14px">' +
        '<div class="card-header"><span class="card-title"><i class="fas fa-arrow-up"></i> Tổng hợp CHI theo nghiệp vụ</span></div>' +
        '<div class="card-body" style="padding:0"><table class="data-table">' +
          '<thead><tr><th>Nghiệp vụ</th><th class="num">Số phiếu</th><th class="num">Tổng tiền</th></tr></thead>' +
          '<tbody>'+(rowsChi||'<tr><td colspan="3" class="ob-empty">Chưa có phiếu chi</td></tr>') +
          '<tr class="row-total"><td><b>Tổng cộng</b></td><td class="num"><b>' +
            AppData.cashVouchers.filter(function(v){return v.loai==='chi';}).length+'</b></td>' +
            '<td class="num"><b style="color:var(--danger)">−'+fmt(totalChi)+'</b></td></tr>' +
          '</tbody></table></div></div>' +
      '</div>';
  }

  // ============================================================
  // FORM PHIẾU THU/CHI
  // ============================================================
  function openPhieu(nghiepVuKey, defaultLoai){
    if (!nghiepVuKey) nghiepVuKey = defaultLoai==='chi'?'chi-khac':'thu-khac';
    var nv = NGHIEP_VU[nghiepVuKey];
    if (!nv) return;

    _form = {
      isNew: true,
      id: nextSoCT(nv.loai),
      loai: nv.loai,
      ngayCT: todayStr(),
      ngayHT: todayStr(),
      quy: (AppData.cashFunds[0]||{}).ma||'QM01',
      nghiepVu: nghiepVuKey,
      doiTuong: '', tenDoiTuong: '',
      lyDo: '', kemTheo: '',
      chiTiet: [],
      hoaDonDoiTru: [],
      daGhiSo: false
    };
    _genDinhKhoanTuDong();
    _renderPhieuModal();
  }

  function editPhieu(id){
    var v = AppData.cashVouchers.find(function(x){return x.id===id;});
    if (!v) return;
    _form = JSON.parse(JSON.stringify(v));
    _form.isNew = false;
    if (!_form.hoaDonDoiTru) _form.hoaDonDoiTru = [];
    _renderPhieuModal();
  }

  function viewPhieu(id){
    var v = AppData.cashVouchers.find(function(x){return x.id===id;});
    if (!v) return;
    _form = JSON.parse(JSON.stringify(v));
    _form.isNew = false; _form._readonly = true;
    if (!_form.hoaDonDoiTru) _form.hoaDonDoiTru = [];
    _renderPhieuModal();
  }

  function deletePhieu(id){
    if (!confirm('Xóa phiếu '+id+'? Hành động không thể hoàn tác.')) return;
    AppData.cashVouchers = AppData.cashVouchers.filter(function(v){return v.id!==id;});
    document.getElementById('cash-content').innerHTML = renderTabContent();
    if (typeof showToast==='function') showToast('Đã xóa phiếu '+id, 'success');
  }

  // ⭐ CÔNG THỨC: Tự động sinh dòng định khoản từ nghiệp vụ
  function _genDinhKhoanTuDong(){
    var nv = NGHIEP_VU[_form.nghiepVu];
    if (!nv) return;
    if (_form.chiTiet && _form.chiTiet.length && !_form.isNew) return;

    var quy = getQuy(_form.quy)||{}, tkTM = quy.tkQuy||'1111';
    var tkNo = nv.tkNo, tkCo = nv.tkCo;
    if (nv.loai==='thu') tkNo = tkTM;
    else tkCo = tkTM;

    _form.chiTiet = [{
      tkNo: tkNo, tkCo: tkCo,
      dienGiai: nv.label,
      soTien: 0,
      doiTuong: _form.doiTuong||'',
      hoaDon: ''
    }];
  }

  function _renderPhieuModal(){
    var old = document.getElementById('cash-phieu-overlay');
    if (old) old.remove();

    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var isThu = _form.loai==='thu';
    var ro = _form._readonly;

    var ov = document.createElement('div');
    ov.id = 'cash-phieu-overlay';
    ov.className = 'modal-overlay';
    ov.style.cssText = 'z-index:3000';
    ov.innerHTML =
      '<div class="cash-phieu-modal">' +
        '<div class="cash-phieu-header '+(isThu?'header-thu':'header-chi')+'">' +
          '<div class="cph-title">' +
            '<i class="'+(nv.icon||'fas fa-file-invoice')+'"></i>' +
            '<div><div class="cph-loai">'+(isThu?'PHIẾU THU TIỀN MẶT':'PHIẾU CHI TIỀN MẶT')+'</div>' +
              '<div class="cph-id">Số: <b>'+_form.id+'</b></div></div></div>' +
          '<button class="modal-close" onclick="CashModule.closePhieu()">×</button>' +
        '</div>' +
        '<div class="cash-phieu-body">' +
          // Row 1
          '<div class="cph-row">' +
            '<div class="cph-field cph-field-lg">' +
              '<label>Nghiệp vụ <span class="req">*</span></label>' +
              _renderNghiepVuSelect(ro) +
              '<div class="cph-hint"><i class="fas fa-bolt"></i> '+(nv.caseInfo||'')+'</div>' +
            '</div>' +
            '<div class="cph-field"><label>Quỹ tiền mặt</label>' +
              '<select class="form-control"'+(ro?' disabled':'')+
                ' onchange="CashModule.onChangeField(\'quy\', this.value)">' +
                (AppData.cashFunds||[]).map(function(q){
                  return '<option value="'+q.ma+'"'+(_form.quy===q.ma?' selected':'')+'>'+q.ten+' ('+q.tkQuy+')</option>';
                }).join('') + '</select></div>' +
          '</div>' +
          // Row 2
          '<div class="cph-row">' +
            '<div class="cph-field cph-field-lg">' +
              '<label>'+(isThu?'Người nộp':'Người nhận')+' / Đối tượng</label>' +
              _renderDoiTuongInput(ro) +
            '</div>' +
            '<div class="cph-field"><label>Ngày chứng từ</label>' +
              '<input type="date" class="form-control"'+(ro?' disabled':'')+
                ' value="'+toISODate(_form.ngayCT)+'" onchange="CashModule.onChangeField(\'ngayCT\', this.value)"/></div>' +
          '</div>' +
          // Row 3
          '<div class="cph-row">' +
            '<div class="cph-field cph-field-lg"><label>Lý do '+(isThu?'thu':'chi')+' (Diễn giải)</label>' +
              '<input type="text" class="form-control"'+(ro?' readonly':'')+' value="'+(_form.lyDo||'')+'"' +
              ' oninput="CashModule.onChangeField(\'lyDo\', this.value)" placeholder="'+(nv.label||'')+'"/></div>' +
            '<div class="cph-field"><label>Kèm theo</label>' +
              '<input type="text" class="form-control"'+(ro?' readonly':'')+' value="'+(_form.kemTheo||'')+'"' +
              ' oninput="CashModule.onChangeField(\'kemTheo\', this.value)" placeholder="Số chứng từ gốc..."/></div>' +
          '</div>' +
          // ⭐ Đối trừ công nợ
          (nv.doiTruCongNo ? _renderHoaDonDoiTru(ro) : '') +
          // Bảng định khoản
          '<div class="cph-section">' +
            '<div class="cph-section-title"><i class="fas fa-list-ol"></i> Hạch toán chi tiết' +
              (ro ? '' : '<button class="cph-add-btn" onclick="CashModule.addChiTiet()"><i class="fas fa-plus"></i> Thêm dòng</button>') +
            '</div>' +
            '<div class="table-wrap"><table class="data-table cph-table">' +
              '<thead><tr><th style="width:34px">#</th><th style="width:80px">TK Nợ</th>' +
              '<th style="width:80px">TK Có</th><th>Diễn giải</th>' +
              '<th style="width:160px" class="num">Số tiền</th>' +
              (ro?'':'<th style="width:50px"></th>')+'</tr></thead>' +
              '<tbody id="cph-chitiet-body">'+_renderChiTietRows(ro)+'</tbody>' +
              '<tfoot><tr><td colspan="4" style="text-align:right;padding:10px 12px"><b>TỔNG CỘNG:</b></td>' +
                '<td class="num" style="padding:10px 12px"><b id="cph-tong-tien" style="color:'+
                  (isThu?'var(--success)':'var(--danger)')+';font-size:16px">'+fmt(_calcTongTien())+' đ</b></td>' +
                (ro?'':'<td></td>')+'</tr></tfoot>' +
            '</table></div>' +
            '<div class="cph-amount-words">Bằng chữ: <i id="cph-tien-chu">'+_soSangChu(_calcTongTien())+'</i></div>' +
          '</div>' +
        '</div>' +
        '<div class="cash-phieu-footer">' +
          '<div class="cph-status">' +
            (ro ? '<span class="badge-pill badge-success"><i class="fas fa-eye"></i> Chế độ xem</span>' :
            (_form.daGhiSo ? '<span class="badge-pill badge-success"><i class="fas fa-check"></i> Đã ghi sổ</span>' :
              '<span class="badge-pill" style="background:#f4b400;color:#fff">Chưa ghi sổ</span>')) +
          '</div>' +
          '<div class="cph-actions">' +
            '<button class="btn btn-light" onclick="CashModule.closePhieu()"><i class="fas fa-times"></i> Đóng</button>' +
            (ro?'':
              '<button class="btn btn-light" onclick="CashModule.savePhieu(false)"><i class="fas fa-save"></i> Lưu nháp</button>' +
              '<button class="btn btn-primary" onclick="CashModule.savePhieu(true)"><i class="fas fa-check"></i> Lưu &amp; Ghi sổ</button>') +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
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
      ' onchange="CashModule.onChangeNghiepVu(this.value)">' +
      '<optgroup label="THU TIỀN MẶT">'+groupThu+'</optgroup>' +
      '<optgroup label="CHI TIỀN MẶT">'+groupChi+'</optgroup></select>';
  }

  function _renderDoiTuongInput(ro){
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var t = nv.doiTuongType;
    if (t==='free' || !t) {
      return '<input type="text" class="form-control"'+(ro?' readonly':'')+
        ' value="'+(_form.tenDoiTuong||'')+'"' +
        ' oninput="CashModule.onChangeField(\'tenDoiTuong\', this.value)"' +
        ' placeholder="Nhập tên người nộp/nhận tiền..."/>';
    }
    if (t==='bank') {
      return '<select class="form-control"'+(ro?' disabled':'')+
        ' onchange="CashModule.onChangeDoiTuong(this.value)">' +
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
      ' onchange="CashModule.onChangeDoiTuong(this.value)">' +
      '<option value="">-- Chọn '+labelType+' --</option>' +
      partners.map(function(p){
        return '<option value="'+p.code+'"'+(_form.doiTuong===p.code?' selected':'')+'>'+p.code+' - '+p.name+'</option>';
      }).join('') + '</select>';
  }

  // ⭐ Khu vực đối trừ công nợ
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
          ' oninput="CashModule.onChangeDoiTru('+i+', this.value)"/>')+'</td>' +
        (ro?'':'<td><button class="act-btn danger" onclick="CashModule.removeHoaDon('+i+')">' +
          '<i class="fas fa-times"></i></button></td>') +
      '</tr>';
    }).join('')
    : '<tr><td colspan="'+(ro?7:8)+'" class="ob-empty" style="padding:16px">' +
      '<i class="fas fa-inbox"></i><br>Chưa chọn hóa đơn nào.</td></tr>';

    return '<div class="cph-section cph-doi-tru">' +
      '<div class="cph-section-title"><i class="fas fa-link"></i> Đối trừ công nợ ' +
      (nv.hoaDonType==='purchase'?'phải trả':'phải thu') +
      (ro?'':'<button class="cph-add-btn" onclick="CashModule.openHoaDonPicker()">' +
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
      return '<tr><td colspan="'+(ro?5:6)+'" class="ob-empty">Chưa có dòng định khoản.</td></tr>';
    }
    return _form.chiTiet.map(function(d, i){
      return '<tr>' +
        '<td>'+(i+1)+'</td>' +
        '<td>'+(ro?d.tkNo:
          '<input type="text" class="cph-mini-input" value="'+(d.tkNo||'')+'"' +
          ' oninput="CashModule.onChangeChiTiet('+i+', \'tkNo\', this.value)"/>')+'</td>' +
        '<td>'+(ro?d.tkCo:
          '<input type="text" class="cph-mini-input" value="'+(d.tkCo||'')+'"' +
          ' oninput="CashModule.onChangeChiTiet('+i+', \'tkCo\', this.value)"/>')+'</td>' +
        '<td>'+(ro?d.dienGiai:
          '<input type="text" class="cph-mini-input" value="'+(d.dienGiai||'')+'"' +
          ' oninput="CashModule.onChangeChiTiet('+i+', \'dienGiai\', this.value)"/>')+'</td>' +
        '<td class="num">'+(ro?fmt(d.soTien):
          '<input type="number" class="cph-mini-input num" value="'+(d.soTien||0)+'"' +
          ' oninput="CashModule.onChangeChiTiet('+i+', \'soTien\', this.value)"/>')+'</td>' +
        (ro?'':'<td><button class="act-btn danger" onclick="CashModule.removeChiTiet('+i+')">' +
          '<i class="fas fa-times"></i></button></td>') +
      '</tr>';
    }).join('');
  }

  // ============================================================
  // EVENT HANDLERS
  // ============================================================
  function onChangeField(key, val){
    if (key==='ngayCT') _form[key] = fromISODate(val);
    else _form[key] = val;
    if (key==='quy') {
      // Đổi quỹ → cập nhật TK quỹ trong dòng định khoản nếu cần
      var quy = getQuy(_form.quy)||{}, tkTM = quy.tkQuy||'1111';
      (_form.chiTiet||[]).forEach(function(d){
        if (_form.loai==='thu' && (d.tkNo==='1111' || d.tkNo==='1112')) d.tkNo = tkTM;
        if (_form.loai==='chi' && (d.tkCo==='1111' || d.tkCo==='1112')) d.tkCo = tkTM;
      });
      _refreshChiTiet();
    }
  }

  function onChangeNghiepVu(key){
    var oldLoai = _form.loai;
    _form.nghiepVu = key;
    var nv = NGHIEP_VU[key];
    if (nv) {
      _form.loai = nv.loai;
      if (oldLoai !== nv.loai && _form.isNew) _form.id = nextSoCT(nv.loai);
      _form.lyDo = nv.label;
      _form.hoaDonDoiTru = [];
      _form.doiTuong = ''; _form.tenDoiTuong = '';
      _form.chiTiet = [];
    }
    _genDinhKhoanTuDong();
    _renderPhieuModal();
  }

  function onChangeDoiTuong(code){
    _form.doiTuong = code;
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    if (nv.doiTuongType==='bank') {
      var b = (AppData.bankAccounts||[]).find(function(x){return x.ma===code;});
      if (b) _form.tenDoiTuong = b.nganHang+' - '+b.soTK;
    } else {
      var p = (AppData.partners||[]).find(function(x){return x.code===code;});
      if (p) _form.tenDoiTuong = p.name;
    }
    if (_form.chiTiet[0]) _form.chiTiet[0].doiTuong = code;
    _form.hoaDonDoiTru = [];
    _renderPhieuModal();
  }

  function onChangeChiTiet(idx, field, val){
    if (!_form.chiTiet[idx]) return;
    if (field==='soTien') _form.chiTiet[idx][field] = parseFloat(val)||0;
    else _form.chiTiet[idx][field] = val;
    _updateTongTien();
  }

  function addChiTiet(){
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var quy = getQuy(_form.quy)||{}, tkTM = quy.tkQuy||'1111';
    _form.chiTiet.push({
      tkNo: nv.loai==='thu'?tkTM:'',
      tkCo: nv.loai==='chi'?tkTM:'',
      dienGiai:'', soTien:0, doiTuong:_form.doiTuong||''
    });
    _refreshChiTiet();
  }

  function removeChiTiet(idx){ _form.chiTiet.splice(idx, 1); _refreshChiTiet(); }

  function _refreshChiTiet(){
    var b = document.getElementById('cph-chitiet-body');
    if (b) b.innerHTML = _renderChiTietRows(_form._readonly);
    _updateTongTien();
  }

  function _calcTongTien(){
    if (!_form || !_form.chiTiet) return 0;
    return _form.chiTiet.reduce(function(s,d){return s+(+d.soTien||0);},0);
  }

  function _updateTongTien(){
    _form.tongTien = _calcTongTien();
    var el = document.getElementById('cph-tong-tien');
    if (el) el.textContent = fmt(_form.tongTien)+' đ';
    var el2 = document.getElementById('cph-tien-chu');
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
    ov.id = 'cash-hd-picker';
    ov.className = 'modal-overlay';
    ov.style.cssText = 'z-index:3500';
    ov.innerHTML =
      '<div class="hd-picker-modal">' +
        '<div class="hd-picker-header">' +
          '<span><i class="fas fa-search"></i> Chọn hóa đơn '+
          (nv.hoaDonType==='purchase'?'mua hàng':'bán hàng')+' để đối trừ</span>' +
          '<button class="modal-close" onclick="document.getElementById(\'cash-hd-picker\').remove()">×</button>' +
        '</div>' +
        '<div class="hd-picker-body">' +
          '<div style="padding:8px 14px;background:#eef5ff;font-size:13px;color:#1e5fa8">' +
            '<i class="fas fa-info-circle"></i> Đối tượng: <b>'+(_form.tenDoiTuong||'')+'</b> | ' +
            'Tìm thấy <b>'+ds.length+'</b> hóa đơn còn nợ' +
          '</div>' +
          '<div class="table-wrap"><table class="data-table">' +
            '<thead><tr><th style="width:34px"><input type="checkbox" id="hd-pick-all"' +
              ' onchange="CashModule._pickAllHD(this)"/></th>' +
              '<th>Số HĐ</th><th>Ngày HĐ</th><th class="num">Giá trị</th>' +
              '<th class="num">Đã TT</th><th class="num">Còn nợ</th></tr></thead>' +
            '<tbody>' +
              (ds.length ? ds.map(function(h, i){
                return '<tr>' +
                  '<td><input type="checkbox" class="hd-pick-cb" data-idx="'+i+'"/></td>' +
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
          '<button class="btn btn-light" onclick="document.getElementById(\'cash-hd-picker\').remove()">Hủy</button>' +
          '<button class="btn btn-primary" onclick="CashModule.confirmPickHoaDon()"><i class="fas fa-check"></i> Đồng ý</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.dataset.list = JSON.stringify(ds);
  }

  function _pickAllHD(cb){
    document.querySelectorAll('.hd-pick-cb').forEach(function(x){x.checked = cb.checked;});
  }

  function confirmPickHoaDon(){
    var ov = document.getElementById('cash-hd-picker');
    if (!ov) return;
    var list = JSON.parse(ov.dataset.list||'[]');
    var checked = document.querySelectorAll('.hd-pick-cb:checked');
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

  // ⭐ CÔNG THỨC: Sinh chi tiết từ HĐ đối trừ
  function _genChiTietTuHoaDon(){
    var nv = NGHIEP_VU[_form.nghiepVu]||{};
    var quy = getQuy(_form.quy)||{}, tkTM = quy.tkQuy||'1111';
    var tkCN = nv.hoaDonType==='purchase'?'331':'131';

    _form.chiTiet = (_form.hoaDonDoiTru||[]).map(function(h){
      return {
        tkNo: nv.loai==='thu'?tkTM:tkCN,
        tkCo: nv.loai==='thu'?tkCN:tkTM,
        dienGiai: (nv.loai==='thu'?'Thu':'Trả')+' công nợ HĐ '+h.soHD,
        soTien: h.soTienDoiTru,
        doiTuong: _form.doiTuong,
        hoaDon: h.soHD
      };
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
          var daTT = _tinhDaThanhToan('sales', h.id);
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
          var daTT = _tinhDaThanhToan('purchase', p.id);
          var tt = p.total||p.totalAmount||0;
          var conNo = tt - daTT;
          return {soHD:p.id, ngayHD:p.date, soTienHD:tt, daThanhToan:daTT, conNo:Math.max(0,conNo)};
        }).filter(function(h){return h.conNo>0;});
    }
    return [];
  }

  function _tinhDaThanhToan(type, soHD){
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
  function savePhieu(ghiSo){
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
    _form.daGhiSo = !!ghiSo;
    _form.nguoiLap = 'admin';
    delete _form.isNew;
    delete _form._readonly;

    var ex = AppData.cashVouchers.findIndex(function(v){return v.id===_form.id;});
    if (ex>=0) AppData.cashVouchers[ex] = _form;
    else AppData.cashVouchers.unshift(_form);

    closePhieu();
    document.getElementById('cash-content').innerHTML = renderTabContent();
    if (typeof showToast==='function')
      showToast('Đã lưu phiếu '+_form.id+(ghiSo?' và ghi sổ':' (nháp)'), 'success');
    _form = null;
  }

  function closePhieu(){
    var ov = document.getElementById('cash-phieu-overlay');
    if (ov) ov.remove();
    _form = null;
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
    onChangeDoiTuong: onChangeDoiTuong, onChangeChiTiet: onChangeChiTiet, onChangeDoiTru: onChangeDoiTru,
    addChiTiet: addChiTiet, removeChiTiet: removeChiTiet,
    openHoaDonPicker: openHoaDonPicker, _pickAllHD: _pickAllHD,
    confirmPickHoaDon: confirmPickHoaDon, removeHoaDon: removeHoaDon,
    _NGHIEP_VU: NGHIEP_VU
  };
})();

function renderCash() { CashModule.render(); }
