// ===== REPORTS =====
function renderBalanceSheet(){
  const assets=AppData.accounts.filter(a=>a.type==='asset');
  const liab=AppData.accounts.filter(a=>a.type==='liability');
  const equity=AppData.accounts.filter(a=>a.type==='equity');
  const totalA=assets.reduce((s,a)=>s+a.balance,0);
  const totalL=liab.reduce((s,a)=>s+a.balance,0);
  const totalE=equity.reduce((s,a)=>s+a.balance,0);
  document.getElementById('pageContent').innerHTML=`<div class="page-inner"><div class="card">
    <div class="card-header"><span class="card-title">Bảng cân đối kế toán</span><span style="font-size:13px;color:var(--text-muted)">Tại ngày ${today()}</span></div>
    <div class="card-body">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">
        <div>
          <div style="font-weight:700;font-size:15px;color:var(--primary-navy);padding:10px 0;border-bottom:2px solid var(--primary);margin-bottom:10px">TÀI SẢN</div>
          ${assets.map(a=>`<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:0.5px solid var(--border-light);font-size:13.5px"><span><b>${a.code}</b> ${a.name}</span><span style="font-weight:600">${fmtMoney(a.balance)}</span></div>`).join('')}
          <div style="display:flex;justify-content:space-between;padding:12px 0;font-weight:700;font-size:15px;border-top:2px solid var(--primary);margin-top:8px"><span>TỔNG TÀI SẢN</span><span style="color:var(--primary)">${fmtMoney(totalA)}</span></div>
        </div>
        <div>
          <div style="font-weight:700;font-size:15px;color:var(--primary-navy);padding:10px 0;border-bottom:2px solid var(--primary);margin-bottom:10px">NGUỒN VỐN</div>
          <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px;padding:6px 0;font-weight:700">Nợ phải trả</div>
          ${liab.map(a=>`<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:0.5px solid var(--border-light);font-size:13.5px"><span><b>${a.code}</b> ${a.name}</span><span style="font-weight:600">${fmtMoney(a.balance)}</span></div>`).join('')}
          <div style="font-size:12px;color:var(--text-muted);text-transform:uppercase;letter-spacing:.5px;padding:10px 0 6px;font-weight:700;margin-top:6px">Vốn chủ sở hữu</div>
          ${equity.map(a=>`<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:0.5px solid var(--border-light);font-size:13.5px"><span><b>${a.code}</b> ${a.name}</span><span style="font-weight:600">${fmtMoney(a.balance)}</span></div>`).join('')}
          <div style="display:flex;justify-content:space-between;padding:12px 0;font-weight:700;font-size:15px;border-top:2px solid var(--primary);margin-top:8px"><span>TỔNG NGUỒN VỐN</span><span style="color:var(--primary)">${fmtMoney(totalL+totalE)}</span></div>
        </div>
      </div>
    </div>
  </div></div>`;
}

function renderIncomeStatement(){
  const rev=AppData.accounts.filter(a=>a.type==='revenue').reduce((s,a)=>s+a.balance,0);
  const exp=AppData.accounts.filter(a=>a.type==='expense').reduce((s,a)=>s+a.balance,0);
  const profit=rev-exp;
  const tax=Math.round(profit*0.2);
  const net=profit-tax;
  document.getElementById('pageContent').innerHTML=`<div class="page-inner"><div class="card" style="max-width:700px;margin:0 auto">
    <div class="card-header"><span class="card-title">Báo cáo kết quả hoạt động kinh doanh</span><span style="font-size:13px;color:var(--text-muted)">Năm ${new Date().getFullYear()}</span></div>
    <div class="card-body">
      ${[
        {label:'1. Doanh thu bán hàng',val:rev,bold:false},
        {label:'2. Giá vốn hàng bán',val:-1120000000,bold:false},
        {label:'Lợi nhuận gộp',val:rev-1120000000,bold:true},
        {label:'3. Doanh thu tài chính',val:12000000,bold:false},
        {label:'4. Chi phí tài chính',val:-38000000,bold:false},
        {label:'5. Chi phí bán hàng',val:-185000000,bold:false},
        {label:'6. Chi phí quản lý',val:-210000000,bold:false},
        {label:'Lợi nhuận trước thuế',val:profit,bold:true},
        {label:'7. Thuế TNDN (20%)',val:-tax,bold:false},
        {label:'Lợi nhuận sau thuế',val:net,bold:true,highlight:true},
      ].map(r=>`<div style="display:flex;justify-content:space-between;padding:${r.bold?'10px':'7px'} 12px;border-bottom:${r.bold?'1.5px solid var(--border)':'0.5px solid var(--border-light)'};font-size:${r.bold?'14px':'13.5px'};font-weight:${r.bold?700:400};background:${r.highlight?'#f0f8ff':r.bold?'#f8f9fa':'transparent'}">
        <span style="color:${r.bold?'var(--primary-navy)':'var(--text)'}">${r.label}</span>
        <span style="color:${r.val<0?'var(--danger)':r.highlight?'var(--primary)':'var(--text)'}">${r.val<0?'('+fmtMoney(-r.val)+')':fmtMoney(r.val)}</span>
      </div>`).join('')}
    </div>
  </div></div>`;
}

function renderCashflow(){
  document.getElementById('pageContent').innerHTML=`<div class="page-inner"><div class="card" style="max-width:700px;margin:0 auto">
    <div class="card-header"><span class="card-title">Báo cáo lưu chuyển tiền tệ</span><span style="font-size:13px;color:var(--text-muted)">Năm ${new Date().getFullYear()}</span></div>
    <div class="card-body">
      ${[
        {label:'I. LCT từ hoạt động kinh doanh',val:null,section:true},
        {label:'1. Tiền thu từ bán hàng',val:1850000000},
        {label:'2. Tiền chi trả cho người bán',val:-1100000000},
        {label:'3. Tiền chi trả lương',val:-400000000},
        {label:'4. Tiền chi nộp thuế',val:-95000000},
        {label:'Lưu chuyển thuần từ HĐKD',val:255000000,bold:true},
        {label:'II. LCT từ hoạt động đầu tư',val:null,section:true},
        {label:'1. Tiền chi mua TSCĐ',val:-150000000},
        {label:'Lưu chuyển thuần từ HĐĐT',val:-150000000,bold:true},
        {label:'III. LCT từ hoạt động tài chính',val:null,section:true},
        {label:'1. Tiền vay nhận được',val:200000000},
        {label:'2. Tiền trả nợ vay',val:-120000000},
        {label:'Lưu chuyển thuần từ HĐTC',val:80000000,bold:true},
        {label:'Lưu chuyển tiền thuần trong kỳ',val:185000000,bold:true,highlight:true},
        {label:'Tiền đầu kỳ',val:790000000},
        {label:'Tiền cuối kỳ',val:975000000,bold:true,highlight:true},
      ].map(r=>r.section?`<div style="font-weight:700;font-size:14px;color:var(--primary-navy);padding:12px;background:#f0f4f9;margin:8px -12px;border-left:4px solid var(--primary)">${r.label}</div>`:
        `<div style="display:flex;justify-content:space-between;padding:7px 12px;border-bottom:${r.bold?'1.5px solid var(--border)':'0.5px solid var(--border-light)'};font-size:${r.bold?'14px':'13.5px'};font-weight:${r.bold?700:400};background:${r.highlight?'#f0f8ff':r.bold?'#f8f9fa':'transparent'}">
        <span>${r.label}</span><span style="color:${r.val<0?'var(--danger)':r.highlight?'var(--primary)':'var(--text)'}">${r.val!==null?(r.val<0?'('+fmtMoney(-r.val)+')':fmtMoney(r.val)):''}</span>
      </div>`).join('')}
    </div>
  </div></div>`;
}
