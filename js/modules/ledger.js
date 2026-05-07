// ===== LEDGER =====
function renderLedger(){
  const accs=AppData.accounts;
  document.getElementById('pageContent').innerHTML=`<div class="page-inner"><div class="card">
    <div class="card-header"><span class="card-title">Sổ cái tài khoản</span>
      <select class="form-control" style="width:220px;padding:6px 10px;font-size:13px" onchange="filterLedger(this.value)">
        <option value="">-- Chọn tài khoản --</option>${accs.map(a=>`<option value="${a.code}">${a.code} - ${a.name}</option>`).join('')}
      </select>
    </div>
    <div class="card-body" style="padding:0"><div class="table-wrap"><table class="data-table">
      <thead><tr><th>Mã TK</th><th>Tên tài khoản</th><th>Loại</th><th class="num">Số dư</th></tr></thead>
      <tbody id="ledger-body">${accs.map(a=>`<tr>
        <td style="font-weight:700;color:var(--primary)">${a.code}</td>
        <td>${a.name}</td>
        <td><span class="badge-pill ${a.type==='asset'?'badge-info':a.type==='liability'?'badge-warning':a.type==='equity'?'badge-success':a.type==='revenue'?'badge-success':'badge-danger'}">${{asset:'Tài sản',liability:'Nợ phải trả',equity:'Vốn chủ',revenue:'Doanh thu',expense:'Chi phí'}[a.type]}</span></td>
        <td class="num" style="font-weight:600;color:${a.balance>=0?'var(--success)':'var(--danger)'}">${fmtMoney(Math.abs(a.balance))}${a.balance<0?' (Dư Có)':''}</td>
      </tr>`).join('')}</tbody>
    </table></div></div>
  </div></div>`;
}
function filterLedger(code){
  const list=code?AppData.accounts.filter(a=>a.code===code):AppData.accounts;
  document.getElementById('ledger-body').innerHTML=list.map(a=>`<tr>
    <td style="font-weight:700;color:var(--primary)">${a.code}</td><td>${a.name}</td>
    <td><span class="badge-pill badge-info">${{asset:'Tài sản',liability:'Nợ phải trả',equity:'Vốn chủ',revenue:'Doanh thu',expense:'Chi phí'}[a.type]}</span></td>
    <td class="num" style="font-weight:600">${fmtMoney(Math.abs(a.balance))}</td>
  </tr>`).join('');
}
