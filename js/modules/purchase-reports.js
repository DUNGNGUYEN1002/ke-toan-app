// ===== MODULE: BÁO CÁO CÔNG NỢ MUA HÀNG =====
// Các báo cáo:
// 1. Tổng hợp công nợ phải trả NCC
// 2. Chi tiết công nợ phải trả NCC
// 3. Tổng hợp công nợ theo ĐMH + cảnh báo hạn nợ

var PurchaseReportModule = (function(){

  // ============================================================
  // HELPERS
  // ============================================================
  function fmt(n){ return Math.round(+n||0).toLocaleString('vi-VN'); }

  function today(){ return new Date(); }

  function parseDate(s){
    if (!s) return null;
    s = String(s).trim();
    // dd/mm/yyyy
    var p = s.split('/');
    if (p.length===3) return new Date(+p[2], +p[1]-1, +p[0]);
    // yyyy-mm-dd
    var d = new Date(s);
    return isNaN(d) ? null : d;
  }

  function daysDiff(dateStr){
    // Dương = còn hạn, Âm = quá hạn
    var d = parseDate(dateStr);
    if (!d) return null;
    var now = today();
    now.setHours(0,0,0,0);
    return Math.floor((d - now) / 86400000);
  }

  function hanBadge(days, soTien){
    if (soTien <= 0) return '<span style="color:#27ae60;font-size:11px">—</span>';
    if (days === null) return '<span style="color:#adb5bd;font-size:11px">Không xác định</span>';
    if (days < 0)
      return '<span class="han-badge han-qua-han"><i class="fas fa-exclamation-triangle"></i> Quá hạn '+Math.abs(days)+' ngày</span>';
    if (days === 0)
      return '<span class="han-badge han-hom-nay"><i class="fas fa-bell"></i> Đến hạn hôm nay</span>';
    if (days <= 7)
      return '<span class="han-badge han-sap-den"><i class="fas fa-clock"></i> Còn '+days+' ngày</span>';
    return '<span class="han-badge han-ok"><i class="fas fa-check"></i> Còn '+days+' ngày</span>';
  }

  // Tính công nợ thực tế từ purchaseVouchers
  // Mỗi phiếu chưa thanh toán = còn nợ
  function getCongNoRows(){
    var rows = [];
    (AppData.purchaseVouchers||[]).forEach(function(v){
      if (v.thanhToan !== 'Chưa thanh toán') return;
      var days = daysDiff(v.hanThanhToan);
      rows.push({
        id: v.id,
        ncc: v.ncc,
        tenNcc: v.tenNcc || v.ncc || '—',
        ngayCT: v.ngayCT || v.ngayHT || '',
        hanTT: v.hanThanhToan || '',
        soNgayNo: v.soNgayNo || 0,
        tongTT: v.tongTT || 0,
        daTT: 0, // chưa có dữ liệu thanh toán riêng
        conNo: v.tongTT || 0,
        loai: v.loai,
        dienGiai: v.dienGiai || '',
        daGhiSo: v.daGhiSo || false,
        days: days,
        poRef: v.poRef || '',
      });
    });
    return rows;
  }

  // Tổng hợp theo NCC
  function getTongHopNCC(rows){
    var map = {};
    rows.forEach(function(r){
      if (!map[r.ncc]) {
        map[r.ncc] = {
          ncc: r.ncc, tenNcc: r.tenNcc,
          soPT: 0, tongTT: 0, daTT: 0, conNo: 0,
          soPTQuaHan: 0, tongQuaHan: 0,
          hanGanNhat: null, daysMin: null
        };
      }
      var g = map[r.ncc];
      g.soPT++;
      g.tongTT += r.tongTT;
      g.daTT   += r.daTT;
      g.conNo  += r.conNo;
      if (r.days !== null && r.days < 0) {
        g.soPTQuaHan++;
        g.tongQuaHan += r.conNo;
      }
      if (r.hanTT && (g.daysMin === null || (r.days !== null && r.days < g.daysMin))) {
        g.daysMin = r.days;
        g.hanGanNhat = r.hanTT;
      }
    });
    return Object.values(map).sort(function(a,b){ return (a.daysMin||9999)-(b.daysMin||9999); });
  }

  // ============================================================
  // STATE
  // ============================================================
  var _activeReport = 'tong-hop';
  var _filterNCC = '';
  var _filterTrangThai = 'all'; // all | qua-han | sap-den | chua-den
  var _filterNgayFrom = '';
  var _filterNgayTo = '';

  // ============================================================
  // RENDER CONTAINER
  // ============================================================
  function render(){
    document.getElementById('pageContent').innerHTML =
      '<div class="page-inner pr-wrap">' +
        _renderSidebar() +
        '<div class="pr-main" id="pr-main-content">' +
          _renderActiveReport() +
        '</div>' +
      '</div>';
  }

  function _renderSidebar(){
    var menus = [
      { key:'tong-hop',    icon:'fas fa-layer-group',   label:'Tổng hợp CN phải trả NCC' },
      { key:'chi-tiet',    icon:'fas fa-list-alt',       label:'Chi tiết CN phải trả NCC' },
      { key:'theo-dmh',    icon:'fas fa-file-contract',  label:'CN theo đơn mua hàng' },
    ];
    return '<div class="pr-sidebar">' +
      '<div class="pr-sidebar-title"><i class="fas fa-chart-bar"></i> Báo cáo mua hàng</div>' +
      menus.map(function(m){
        return '<div class="pr-menu-item'+(_activeReport===m.key?' active':'')+'" onclick="PurchaseReportModule.switchReport(\''+m.key+'\')">' +
          '<i class="'+m.icon+'"></i> '+m.label +
        '</div>';
      }).join('') +
    '</div>';
  }

  function _renderActiveReport(){
    if (_activeReport==='tong-hop') return _renderTongHop();
    if (_activeReport==='chi-tiet') return _renderChiTiet();
    if (_activeReport==='theo-dmh') return _renderTheoDMH();
    return '';
  }

  function switchReport(key){
    _activeReport = key;
    _filterNCC = ''; _filterTrangThai = 'all';
    document.querySelector('.pr-sidebar') && (document.querySelector('.pr-sidebar').innerHTML = _renderSidebar().replace('<div class="pr-sidebar">','').slice(0,-6));
    document.querySelectorAll('.pr-menu-item').forEach(function(el){
      el.classList.toggle('active', el.getAttribute('onclick').indexOf("'"+key+"'")>=0);
    });
    document.getElementById('pr-main-content').innerHTML = _renderActiveReport();
  }

  // ============================================================
  // BÁO CÁO 1: TỔNG HỢP CÔNG NỢ PHẢI TRẢ NCC
  // ============================================================
  function _renderTongHop(){
    var rows = getCongNoRows();
    var groups = getTongHopNCC(rows);

    // Filter
    if (_filterNCC) {
      var q = _filterNCC.toLowerCase();
      groups = groups.filter(function(g){ return (g.ncc+g.tenNcc).toLowerCase().indexOf(q)>=0; });
    }
    if (_filterTrangThai==='qua-han') groups = groups.filter(function(g){ return g.soPTQuaHan>0; });
    if (_filterTrangThai==='sap-den') groups = groups.filter(function(g){ return g.daysMin!==null && g.daysMin>=0 && g.daysMin<=7; });

    var tongConNo     = groups.reduce(function(s,g){return s+g.conNo;},0);
    var tongQuaHan    = groups.reduce(function(s,g){return s+g.tongQuaHan;},0);
    var soPTQuaHan    = groups.reduce(function(s,g){return s+g.soPTQuaHan;},0);
    var soNccQuaHan   = groups.filter(function(g){return g.soPTQuaHan>0;}).length;

    return '<div class="pr-report">' +
      _renderReportHeader('Tổng hợp công nợ phải trả nhà cung cấp') +

      // KPI boxes
      '<div class="pr-kpi-row">' +
        _kpi('Tổng NCC có nợ', groups.length+'', 'fas fa-building', '#4a89dc') +
        _kpi('Tổng còn nợ', fmt(tongConNo)+' ₫', 'fas fa-money-bill-wave', '#e67e22') +
        _kpi('Quá hạn thanh toán', fmt(tongQuaHan)+' ₫', 'fas fa-exclamation-triangle', '#e74c3c', tongQuaHan>0) +
        _kpi('NCC quá hạn', soNccQuaHan+' NCC / '+soPTQuaHan+' phiếu', 'fas fa-bell', '#e74c3c', soNccQuaHan>0) +
      '</div>' +

      // Toolbar filter
      '<div class="pr-toolbar">' +
        '<div class="misa-search" style="min-width:240px"><i class="fas fa-search"></i>' +
          '<input placeholder="Tìm nhà cung cấp..." value="'+_filterNCC+'" oninput="PurchaseReportModule.filterTH(this.value)"/></div>' +
        '<div class="pr-filter-tabs">' +
          ['all','qua-han','sap-den'].map(function(t){
            var lbl = t==='all'?'Tất cả':t==='qua-han'?'⚠ Quá hạn':'🔔 Sắp đến hạn';
            return '<button class="pr-ftab'+(_filterTrangThai===t?' active':'')+'" onclick="PurchaseReportModule.filterTHTT(\''+t+'\')">'+lbl+'</button>';
          }).join('') +
        '</div>' +
        '<button class="pr-export-btn" onclick="PurchaseReportModule.exportTH()"><i class="fas fa-file-excel"></i> Xuất Excel</button>' +
      '</div>' +

      // Table
      '<div class="pr-table-wrap"><table class="pr-table">' +
        '<thead><tr>' +
          '<th>STT</th><th>Mã NCC</th><th>Tên nhà cung cấp</th>' +
          '<th class="num">Số phiếu</th>' +
          '<th class="num">Tổng phát sinh</th>' +
          '<th class="num">Đã thanh toán</th>' +
          '<th class="num">Còn phải trả</th>' +
          '<th class="num">Quá hạn</th>' +
          '<th>Hạn gần nhất</th>' +
          '<th>Cảnh báo</th>' +
        '</tr></thead>' +
        '<tbody>' +
        (groups.length ? groups.map(function(g, i){
          var isAlert = g.daysMin !== null && g.daysMin < 0;
          var isSap   = g.daysMin !== null && g.daysMin >= 0 && g.daysMin <= 7;
          return '<tr class="'+(isAlert?'row-alert':isSap?'row-warn':'')+'" onclick="PurchaseReportModule.drillNCC(\''+g.ncc+'\')" style="cursor:pointer">' +
            '<td class="num">'+(i+1)+'</td>' +
            '<td><b>'+g.ncc+'</b></td>' +
            '<td>'+g.tenNcc+'</td>' +
            '<td class="num">'+g.soPT+'</td>' +
            '<td class="num">'+fmt(g.tongTT)+'</td>' +
            '<td class="num" style="color:#27ae60">'+fmt(g.daTT)+'</td>' +
            '<td class="num" style="color:#e67e22;font-weight:700">'+fmt(g.conNo)+'</td>' +
            '<td class="num" style="color:'+(g.tongQuaHan>0?'#e74c3c':'#adb5bd')+'">'+
              (g.tongQuaHan>0?'<b>'+fmt(g.tongQuaHan)+'</b>':'—')+'</td>' +
            '<td style="font-size:12px">'+(g.hanGanNhat||'—')+'</td>' +
            '<td>'+hanBadge(g.daysMin, g.conNo)+'</td>' +
          '</tr>';
        }).join('') :
        '<tr><td colspan="10" class="pr-empty"><i class="fas fa-check-circle" style="color:#27ae60;font-size:28px"></i><br>Không có công nợ phải trả</td></tr>') +
        '</tbody>' +
        '<tfoot><tr>' +
          '<td colspan="4" style="text-align:right;font-weight:700;padding:10px">Tổng cộng:</td>' +
          '<td class="num fw7">'+fmt(groups.reduce(function(s,g){return s+g.tongTT;},0))+'</td>' +
          '<td class="num fw7" style="color:#27ae60">'+fmt(groups.reduce(function(s,g){return s+g.daTT;},0))+'</td>' +
          '<td class="num fw7" style="color:#e67e22">'+fmt(tongConNo)+'</td>' +
          '<td class="num fw7" style="color:#e74c3c">'+fmt(tongQuaHan)+'</td>' +
          '<td colspan="2"></td>' +
        '</tr></tfoot>' +
      '</table></div>' +
    '</div>';
  }

  // ============================================================
  // BÁO CÁO 2: CHI TIẾT CÔNG NỢ PHẢI TRẢ NCC
  // ============================================================
  function _renderChiTiet(nccFilter){
    var rows = getCongNoRows();
    if (nccFilter || _filterNCC) {
      var q = (nccFilter||_filterNCC).toLowerCase();
      rows = rows.filter(function(r){ return (r.ncc+r.tenNcc).toLowerCase().indexOf(q)>=0; });
    }
    if (_filterTrangThai==='qua-han') rows = rows.filter(function(r){ return r.days!==null && r.days<0; });
    if (_filterTrangThai==='sap-den') rows = rows.filter(function(r){ return r.days!==null && r.days>=0 && r.days<=7; });

    rows.sort(function(a,b){
      if (a.days===null && b.days===null) return 0;
      if (a.days===null) return 1;
      if (b.days===null) return -1;
      return a.days - b.days;
    });

    var tongConNo  = rows.reduce(function(s,r){return s+r.conNo;},0);
    var tongQuaHan = rows.filter(function(r){return r.days!==null&&r.days<0;}).reduce(function(s,r){return s+r.conNo;},0);
    var soPTQH     = rows.filter(function(r){return r.days!==null&&r.days<0;}).length;

    return '<div class="pr-report">' +
      _renderReportHeader('Chi tiết công nợ phải trả nhà cung cấp') +

      '<div class="pr-kpi-row">' +
        _kpi('Số phiếu còn nợ', rows.length+'', 'fas fa-file-invoice', '#4a89dc') +
        _kpi('Tổng còn phải trả', fmt(tongConNo)+' ₫', 'fas fa-money-bill-wave', '#e67e22') +
        _kpi('Phiếu quá hạn', soPTQH+' phiếu', 'fas fa-exclamation-triangle', '#e74c3c', soPTQH>0) +
        _kpi('Số tiền quá hạn', fmt(tongQuaHan)+' ₫', 'fas fa-bell', '#e74c3c', tongQuaHan>0) +
      '</div>' +

      '<div class="pr-toolbar">' +
        '<div class="misa-search" style="min-width:240px"><i class="fas fa-search"></i>' +
          '<input placeholder="Tìm NCC hoặc số phiếu..." value="'+(nccFilter||_filterNCC)+'" oninput="PurchaseReportModule.filterCT(this.value)"/></div>' +
        '<div class="pr-filter-tabs">' +
          ['all','qua-han','sap-den'].map(function(t){
            var lbl = t==='all'?'Tất cả':t==='qua-han'?'⚠ Quá hạn':'🔔 Sắp đến hạn (7 ngày)';
            return '<button class="pr-ftab'+(_filterTrangThai===t?' active':'')+'" onclick="PurchaseReportModule.filterCTTT(\''+t+'\')">'+lbl+'</button>';
          }).join('') +
        '</div>' +
        (nccFilter ? '<button class="pr-export-btn" style="background:#6c757d" onclick="PurchaseReportModule.switchReport(\'chi-tiet\')"><i class="fas fa-arrow-left"></i> Tất cả NCC</button>' : '') +
        '<button class="pr-export-btn" onclick="PurchaseReportModule.exportCT()"><i class="fas fa-file-excel"></i> Xuất Excel</button>' +
      '</div>' +

      '<div class="pr-table-wrap"><table class="pr-table">' +
        '<thead><tr>' +
          '<th>STT</th><th>Số phiếu</th><th>Ngày CT</th>' +
          '<th>Nhà cung cấp</th><th>Diễn giải</th>' +
          '<th class="num">Tổng phát sinh</th>' +
          '<th class="num">Còn phải trả</th>' +
          '<th>Hạn thanh toán</th>' +
          '<th>Số ngày nợ</th>' +
          '<th>Cảnh báo hạn nợ</th>' +
        '</tr></thead>' +
        '<tbody>' +
        (rows.length ? rows.map(function(r, i){
          var isQH  = r.days!==null && r.days<0;
          var isSap = r.days!==null && r.days>=0 && r.days<=7;
          return '<tr class="'+(isQH?'row-alert':isSap?'row-warn':'')+'" onclick="PurchaseReportModule.openVoucher(\''+r.id+'\')" style="cursor:pointer">' +
            '<td class="num">'+(i+1)+'</td>' +
            '<td><b class="link-cell">'+r.id+'</b></td>' +
            '<td style="white-space:nowrap">'+r.ngayCT+'</td>' +
            '<td>'+r.tenNcc+'</td>' +
            '<td style="max-width:200px;overflow:hidden;text-overflow:ellipsis">'+r.dienGiai+'</td>' +
            '<td class="num">'+fmt(r.tongTT)+'</td>' +
            '<td class="num" style="color:#e67e22;font-weight:700">'+fmt(r.conNo)+'</td>' +
            '<td style="white-space:nowrap">'+(r.hanTT||'—')+'</td>' +
            '<td class="num" style="color:'+(r.days!==null&&r.days<0?'#e74c3c':r.days!==null&&r.days<=7?'#e67e22':'#27ae60')+'">'+
              (r.days!==null ? (r.days<0?'Quá '+Math.abs(r.days):'Còn '+r.days) : '—')+'</td>' +
            '<td>'+hanBadge(r.days, r.conNo)+'</td>' +
          '</tr>';
        }).join('') :
        '<tr><td colspan="10" class="pr-empty"><i class="fas fa-check-circle" style="color:#27ae60;font-size:28px"></i><br>Không có công nợ phù hợp</td></tr>') +
        '</tbody>' +
        '<tfoot><tr>' +
          '<td colspan="5" style="text-align:right;font-weight:700;padding:10px">Tổng cộng:</td>' +
          '<td class="num fw7">'+fmt(rows.reduce(function(s,r){return s+r.tongTT;},0))+'</td>' +
          '<td class="num fw7" style="color:#e67e22">'+fmt(tongConNo)+'</td>' +
          '<td colspan="3"></td>' +
        '</tr></tfoot>' +
      '</table></div>' +
    '</div>';
  }

  // ============================================================
  // BÁO CÁO 3: CÔNG NỢ THEO ĐƠN MUA HÀNG
  // ============================================================
  function _renderTheoDMH(){
    // Kết hợp DMH + purchaseVouchers
    var dmhList = (AppData.purchases||[]);
    var vouchers = (AppData.purchaseVouchers||[]);

    var rows = dmhList.map(function(d){
      // Tìm các phiếu nhập kho từ DMH này
      var vList = vouchers.filter(function(v){
        return v.poRef===d.id || v.poRef===d.donDatHang || (d.poRef && v.poRef===d.poRef);
      });
      var tongNhap = vList.reduce(function(s,v){return s+v.tongTT;},0);
      var conNo    = vList.filter(function(v){return v.thanhToan==='Chưa thanh toán';}).reduce(function(s,v){return s+v.tongTT;},0);
      var soPhieu  = vList.length;
      var hanTT    = d.hanThanhToan || '';
      var days     = daysDiff(hanTT);
      return {
        id: d.id, tenNcc: d.tenNcc||d.supplierName||'—',
        ncc: d.ncc||d.supplier||'',
        ngay: d.ngay||d.date||'', hanTT: hanTT,
        tongGT: d.tongTien||d.total||d.totalAmount||0,
        tongNhap: tongNhap, conNo: conNo,
        soPhieu: soPhieu, tinhTrang: d.tinhTrang||'',
        days: days, dienGiai: d.dienGiai||d.description||'',
      };
    });

    // Filter
    if (_filterNCC) {
      var q = _filterNCC.toLowerCase();
      rows = rows.filter(function(r){ return (r.ncc+r.tenNcc+r.id).toLowerCase().indexOf(q)>=0; });
    }
    if (_filterTrangThai==='qua-han') rows = rows.filter(function(r){ return r.conNo>0 && r.days!==null && r.days<0; });
    if (_filterTrangThai==='sap-den') rows = rows.filter(function(r){ return r.conNo>0 && r.days!==null && r.days>=0 && r.days<=7; });

    rows.sort(function(a,b){
      var da = a.conNo>0?a.days:9999, db = b.conNo>0?b.days:9999;
      if (da===null) da=9999; if (db===null) db=9999;
      return da-db;
    });

    var tongConNo  = rows.reduce(function(s,r){return s+r.conNo;},0);
    var tongQuaHan = rows.filter(function(r){return r.conNo>0&&r.days!==null&&r.days<0;}).reduce(function(s,r){return s+r.conNo;},0);

    return '<div class="pr-report">' +
      _renderReportHeader('Công nợ theo đơn mua hàng') +

      '<div class="pr-kpi-row">' +
        _kpi('Tổng đơn mua hàng', dmhList.length+'', 'fas fa-file-alt', '#4a89dc') +
        _kpi('Tổng còn phải trả', fmt(tongConNo)+' ₫', 'fas fa-money-bill-wave', '#e67e22') +
        _kpi('Quá hạn thanh toán', fmt(tongQuaHan)+' ₫', 'fas fa-exclamation-triangle', '#e74c3c', tongQuaHan>0) +
        _kpi('Số đơn quá hạn', rows.filter(function(r){return r.conNo>0&&r.days!==null&&r.days<0;}).length+' đơn', 'fas fa-file-invoice', '#e74c3c', tongQuaHan>0) +
      '</div>' +

      '<div class="pr-toolbar">' +
        '<div class="misa-search" style="min-width:240px"><i class="fas fa-search"></i>' +
          '<input placeholder="Tìm NCC, số đơn hàng..." value="'+_filterNCC+'" oninput="PurchaseReportModule.filterDMH(this.value)"/></div>' +
        '<div class="pr-filter-tabs">' +
          ['all','qua-han','sap-den'].map(function(t){
            var lbl = t==='all'?'Tất cả':t==='qua-han'?'⚠ Quá hạn':'🔔 Sắp đến hạn';
            return '<button class="pr-ftab'+(_filterTrangThai===t?' active':'')+'" onclick="PurchaseReportModule.filterDMHTT(\''+t+'\')">'+lbl+'</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="pr-table-wrap"><table class="pr-table">' +
        '<thead><tr>' +
          '<th>STT</th><th>Số ĐMH</th><th>Ngày ĐH</th>' +
          '<th>Nhà cung cấp</th>' +
          '<th class="num">Giá trị ĐH</th>' +
          '<th class="num">Đã nhập kho</th>' +
          '<th class="num">Còn phải trả</th>' +
          '<th>Hạn thanh toán</th>' +
          '<th>Tình trạng</th>' +
          '<th>Cảnh báo hạn nợ</th>' +
        '</tr></thead>' +
        '<tbody>' +
        (rows.length ? rows.map(function(r, i){
          var isQH  = r.conNo>0 && r.days!==null && r.days<0;
          var isSap = r.conNo>0 && r.days!==null && r.days>=0 && r.days<=7;
          var stClass = r.tinhTrang==='Hoàn thành'?'st-done':r.tinhTrang==='Hủy'?'st-cancel':'st-active';
          return '<tr class="'+(isQH?'row-alert':isSap?'row-warn':'')+'">' +
            '<td class="num">'+(i+1)+'</td>' +
            '<td><b>'+r.id+'</b></td>' +
            '<td style="white-space:nowrap">'+r.ngay+'</td>' +
            '<td>'+r.tenNcc+'</td>' +
            '<td class="num">'+fmt(r.tongGT)+'</td>' +
            '<td class="num" style="color:#27ae60">'+fmt(r.tongNhap)+'</td>' +
            '<td class="num" style="color:#e67e22;font-weight:700">'+(r.conNo>0?fmt(r.conNo):'<span style="color:#27ae60">Đã TT</span>')+'</td>' +
            '<td style="white-space:nowrap">'+(r.hanTT||'—')+'</td>' +
            '<td><span class="status-tag '+stClass+'">'+(r.tinhTrang||'—')+'</span></td>' +
            '<td>'+(r.conNo>0 ? hanBadge(r.days, r.conNo) : '<span style="color:#27ae60;font-size:11px"><i class="fas fa-check"></i> Đã thanh toán</span>')+'</td>' +
          '</tr>';
        }).join('') :
        '<tr><td colspan="10" class="pr-empty"><i class="fas fa-check-circle" style="color:#27ae60;font-size:28px"></i><br>Không có đơn phù hợp</td></tr>') +
        '</tbody>' +
        '<tfoot><tr>' +
          '<td colspan="4" style="text-align:right;font-weight:700;padding:10px">Tổng cộng:</td>' +
          '<td class="num fw7">'+fmt(rows.reduce(function(s,r){return s+r.tongGT;},0))+'</td>' +
          '<td class="num fw7" style="color:#27ae60">'+fmt(rows.reduce(function(s,r){return s+r.tongNhap;},0))+'</td>' +
          '<td class="num fw7" style="color:#e67e22">'+fmt(tongConNo)+'</td>' +
          '<td colspan="3"></td>' +
        '</tr></tfoot>' +
      '</table></div>' +
    '</div>';
  }

  // ============================================================
  // HELPERS RENDER
  // ============================================================
  function _renderReportHeader(title){
    var now = new Date();
    var ngay = ('0'+now.getDate()).slice(-2)+'/'+('0'+(now.getMonth()+1)).slice(-2)+'/'+now.getFullYear();
    return '<div class="pr-report-header">' +
      '<div>' +
        '<div class="pr-report-title">'+title+'</div>' +
        '<div class="pr-report-date">Tại ngày: <b>'+ngay+'</b></div>' +
      '</div>' +
      '<button class="pr-print-btn" onclick="window.print()"><i class="fas fa-print"></i> In</button>' +
    '</div>';
  }

  function _kpi(label, value, icon, color, alert){
    return '<div class="pr-kpi'+(alert?' pr-kpi-alert':'')+'">' +
      '<div class="pr-kpi-icon" style="background:'+color+'20;color:'+color+'"><i class="'+icon+'"></i></div>' +
      '<div class="pr-kpi-body">' +
        '<div class="pr-kpi-label">'+label+'</div>' +
        '<div class="pr-kpi-value" style="color:'+(alert?'#e74c3c':color)+'">'+value+'</div>' +
      '</div>' +
    '</div>';
  }

  // ============================================================
  // FILTER HANDLERS
  // ============================================================
  function filterTH(q)  { _filterNCC=q; document.getElementById('pr-main-content').innerHTML=_renderTongHop(); }
  function filterTHTT(t){ _filterTrangThai=t; document.getElementById('pr-main-content').innerHTML=_renderTongHop(); }
  function filterCT(q)  { _filterNCC=q; document.getElementById('pr-main-content').innerHTML=_renderChiTiet(); }
  function filterCTTT(t){ _filterTrangThai=t; document.getElementById('pr-main-content').innerHTML=_renderChiTiet(); }
  function filterDMH(q) { _filterNCC=q; document.getElementById('pr-main-content').innerHTML=_renderTheoDMH(); }
  function filterDMHTT(t){ _filterTrangThai=t; document.getElementById('pr-main-content').innerHTML=_renderTheoDMH(); }

  // Drill-down: click NCC ở tổng hợp → mở chi tiết của NCC đó
  function drillNCC(ncc){
    _activeReport = 'chi-tiet';
    _filterTrangThai = 'all';
    document.querySelectorAll('.pr-menu-item').forEach(function(el){
      el.classList.toggle('active', el.getAttribute('onclick') && el.getAttribute('onclick').indexOf("'chi-tiet'")>=0);
    });
    document.getElementById('pr-main-content').innerHTML = _renderChiTiet(ncc);
  }

  // Mở phiếu mua hàng
  function openVoucher(id){
    if (typeof PurchaseModule !== 'undefined') {
      navigate('purchase');
      setTimeout(function(){ PurchaseModule.openNK(id); }, 100);
    }
  }

  // Export giả lập
  function exportTH(){ showToast('Xuất Excel tổng hợp công nợ NCC...', 'info'); }
  function exportCT(){ showToast('Xuất Excel chi tiết công nợ NCC...', 'info'); }

  return {
    render, switchReport,
    filterTH, filterTHTT,
    filterCT, filterCTTT,
    filterDMH, filterDMHTT,
    drillNCC, openVoucher,
    exportTH, exportCT
  };
})();

function renderPurchaseReports(){
  PurchaseReportModule.render();
}
