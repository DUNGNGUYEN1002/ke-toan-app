// ===== DASHBOARD — Pure CSS/SVG charts, zero CDN dependency =====
function renderDashboard() {
  var d = AppData;
  var totalRevenue = d.monthlyData.revenue.reduce(function(a,b){return a+b;},0);
  var totalExpense = d.monthlyData.expense.reduce(function(a,b){return a+b;},0);
  var profit       = totalRevenue - totalExpense;
  var totalDebt    = d.customers.reduce(function(a,c){return a+(c.debt||0);},0);
  var profitMargin = totalRevenue>0 ? Math.round(profit/totalRevenue*100) : 0;
  var now = new Date();
  var monthLabel = 'T'+(now.getMonth()+1)+'/'+now.getFullYear();

  document.getElementById('pageContent').innerHTML =
    '<div class="page-inner dash-page">' +

    // STAT CARDS
    '<div class="stats-grid">' +
      dashStat('fas fa-chart-line','blue','Doanh thu năm',fmtMoney(Math.round(totalRevenue/1e6))+'M đ','+12.5%','up') +
      dashStat('fas fa-money-bill-wave','red','Chi phí năm',fmtMoney(Math.round(totalExpense/1e6))+'M đ','+8.2%','down') +
      dashStat('fas fa-hand-holding-usd','green','Lợi nhuận năm',fmtMoney(Math.round(profit/1e6))+'M đ','+18.4%','up') +
      dashStat('fas fa-file-invoice-dollar','orange','Công nợ phải thu',fmtMoney(Math.round(totalDebt/1e6))+'M đ','-5.1%','up') +
    '</div>' +

    // CHARTS ROW
    '<div class="charts-grid">' +
      '<div class="card">' +
        '<div class="card-header"><span class="card-title">Doanh thu &amp; Chi phí theo tháng</span><span class="dash-year-badge">2026</span></div>' +
        '<div class="card-body" style="padding:14px 16px">' + buildBarChart(d.monthlyData) + '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-header"><span class="card-title">Cơ cấu chi phí</span></div>' +
        '<div class="card-body" style="padding:14px 16px">' + buildDonutChart(d.costBreakdown) + '</div>' +
      '</div>' +
    '</div>' +

    // BOTTOM ROW
    '<div class="dash-bottom-row">' +
      // Giao dịch gần đây
      '<div class="card" style="flex:1;min-width:0">' +
        '<div class="card-header"><span class="card-title">Hoạt động gần đây</span><a onclick="navigate(\'transactions\')" style="font-size:13px;color:var(--primary);cursor:pointer">Xem tất cả →</a></div>' +
        '<div class="card-body" style="padding:0">' +
          '<div class="table-wrap"><table class="data-table"><thead><tr><th>Mã</th><th>Ngày</th><th>Mô tả</th><th>Đối tác</th><th class="num">Số tiền</th><th>Loại</th></tr></thead><tbody>' +
          d.transactions.slice(0,6).map(function(t){
            return '<tr><td style="font-weight:600;color:var(--primary)">'+t.id+'</td><td>'+t.date+'</td><td>'+t.description+'</td><td>'+t.partner+'</td>'+
              '<td class="num" style="color:'+(t.type==='receipt'?'var(--success)':'var(--danger)')+';font-weight:600">'+(t.type==='receipt'?'+':'-')+fmtMoney(t.amount)+'</td>'+
              '<td><span class="badge-pill '+(t.type==='receipt'?'badge-success':'badge-danger')+'">'+(t.type==='receipt'?'Thu':'Chi')+'</span></td></tr>';
          }).join('') +
          '</tbody></table></div>' +
        '</div>' +
      '</div>' +

      // Sidebar
      '<div class="dash-sidebar-col">' +
        '<div class="card dash-todo-card">' +
          '<div class="card-header"><span class="card-title">Nhắc việc '+monthLabel+'</span></div>' +
          '<div class="card-body" style="padding:10px 14px">' +
            todoItem('Phân bổ CCDC & CP trả trước','ccdc','warning') +
            todoItem('Nhập số dư ban đầu (nếu chưa)','opening-balance','info') +
            todoItem('Kiểm tra công nợ quá hạn','partners','danger') +
            todoItem('Đối chiếu số dư ngân hàng','opening-balance','success') +
          '</div>' +
        '</div>' +
        '<div class="card" style="margin-top:14px">' +
          '<div class="card-header"><span class="card-title">Tình hình tài chính</span></div>' +
          '<div class="card-body" style="padding:10px 14px">' +
            finRow('Tài sản ngắn hạn',1640000000,'#1e5fa8') +
            finRow('Tài sản dài hạn',840000000,'#1e5fa8') +
            finRow('Nợ phải trả',295000000,'#e74c3c') +
            finRow('Vốn chủ sở hữu',2345000000,'#27ae60') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '</div>';
}

function dashStat(icon,color,label,value,change,dir){
  var isUp = change[0] !== '-';
  return '<div class="stat-card">'+
    '<div class="stat-icon '+color+'"><i class="'+icon+'"></i></div>'+
    '<div class="stat-info">'+
      '<div class="stat-label">'+label+'</div>'+
      '<div class="stat-value">'+value+'</div>'+
      '<div class="stat-change '+(isUp?'up':'down')+'">'+
        '<i class="fas fa-arrow-'+(isUp?'up':'down')+'"></i> '+change+' so với kỳ trước'+
      '</div>'+
    '</div>'+
  '</div>';
}

function buildBarChart(data) {
  var H=150, labels=data.labels, rev=data.revenue, exp=data.expense;
  var maxV = Math.max.apply(null, rev.concat(exp));
  if (!maxV) maxV = 1;
  var bars = labels.map(function(lbl,i){
    var rH=Math.max(2,Math.round(rev[i]/maxV*H));
    var eH=Math.max(2,Math.round(exp[i]/maxV*H));
    var tip=lbl+': DT '+fmtMoney(rev[i])+' | CP '+fmtMoney(exp[i]);
    return '<div class="dash-bar-group" title="'+tip+'">'+
      '<div class="dash-bar-pair">'+
        '<div class="dash-bar dash-bar-rev" style="height:'+rH+'px" title="DT: '+fmtMoney(rev[i])+'"></div>'+
        '<div class="dash-bar dash-bar-exp" style="height:'+eH+'px" title="CP: '+fmtMoney(exp[i])+'"></div>'+
      '</div>'+
      '<div class="dash-bar-label">'+lbl+'</div>'+
    '</div>';
  }).join('');
  return '<div class="dash-bar-chart">'+
    '<div class="dash-bar-chart-inner">'+bars+'</div>'+
    '<div class="dash-bar-legend">'+
      '<span class="dash-legend-dot" style="background:#1e5fa8"></span> Doanh thu &nbsp;'+
      '<span class="dash-legend-dot" style="background:#e74c3c"></span> Chi phí'+
    '</div>'+
  '</div>';
}

function buildDonutChart(data) {
  var colors=['#1e5fa8','#27ae60','#f39c12','#e74c3c','#9b59b6'];
  var total=data.values.reduce(function(a,b){return a+b;},0);
  if(!total) total=1;
  var S=140,cx=70,cy=70,r=50,sw=20;
  var rc=r-sw/2, circ=2*Math.PI*rc;
  var segments='',legend='',offset=0;
  data.values.forEach(function(val,i){
    var pct=val/total, dash=pct*circ, gap=circ-dash;
    var rot=offset*360-90;
    var color=colors[i%colors.length];
    segments+='<circle cx="'+cx+'" cy="'+cy+'" r="'+rc+'"'+
      ' fill="none" stroke="'+color+'" stroke-width="'+sw+'"'+
      ' stroke-dasharray="'+dash.toFixed(2)+' '+gap.toFixed(2)+'"'+
      ' transform="rotate('+rot.toFixed(1)+' '+cx+' '+cy+')">'+
      '<title>'+data.labels[i]+': '+val+'M ('+Math.round(pct*100)+'%)</title></circle>';
    legend+='<div class="dash-donut-legend-item">'+
      '<span class="dash-legend-dot" style="background:'+color+'"></span>'+
      '<span class="dash-donut-legend-label">'+data.labels[i]+'</span>'+
      '<span class="dash-donut-legend-val">'+Math.round(pct*100)+'%</span>'+
    '</div>';
    offset+=pct;
  });
  return '<div class="dash-donut-wrap">'+
    '<div class="dash-donut-chart">'+
      '<svg width="'+S+'" height="'+S+'" viewBox="0 0 '+S+' '+S+'">'+
        '<circle cx="'+cx+'" cy="'+cy+'" r="'+rc+'" fill="none" stroke="#e8edf2" stroke-width="'+sw+'"/>'+
        segments+
        '<text x="'+cx+'" y="'+(cy-4)+'" text-anchor="middle" font-size="10" fill="#8a9bb0" font-family="sans-serif">Tổng</text>'+
        '<text x="'+cx+'" y="'+(cy+10)+'" text-anchor="middle" font-size="14" fill="#1a202c" font-weight="700" font-family="sans-serif">'+total+'M</text>'+
      '</svg>'+
    '</div>'+
    '<div class="dash-donut-legend">'+legend+'</div>'+
  '</div>';
}

function todoItem(label,page,type){
  var c={info:'#1e5fa8',warning:'#e67e22',danger:'#e74c3c',success:'#27ae60'};
  var ic={info:'info-circle',warning:'exclamation-triangle',danger:'times-circle',success:'check-circle'};
  return '<div class="dash-todo-item" onclick="navigate(\''+page+'\')">'+
    '<i class="fas fa-'+ic[type]+'" style="color:'+c[type]+';flex-shrink:0;width:16px"></i>'+
    '<span>'+label+'</span>'+
    '<i class="fas fa-chevron-right" style="color:#c0c8d0;font-size:10px;margin-left:auto"></i>'+
  '</div>';
}

function finRow(label,amount,color){
  return '<div class="dash-finance-row">'+
    '<span class="dash-finance-label">'+label+'</span>'+
    '<span class="dash-finance-val" style="color:'+color+'">'+fmtMoney(Math.round(amount/1e6))+'M</span>'+
  '</div>';
}
