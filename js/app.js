var pageInfo = {
  'dashboard':        {title:'Dashboard',             bread:'Trang chủ / Tổng quan',         fn:renderDashboard},
  'transactions':     {title:'Phiếu thu / Chi',       bread:'Kế toán / Phiếu thu chi',        fn:renderTransactions},
  'invoices':         {title:'Bán hàng',              bread:'Kế toán / Bán hàng',             fn:renderSales},
  'sales':            {title:'Bán hàng',              bread:'Kế toán / Bán hàng',             fn:renderSales},
  'purchase':         {title:'Mua hàng',              bread:'Kế toán / Mua hàng',             fn:renderPurchase},
  'purchase-reports': {title:'Báo cáo mua hàng',       bread:'Mua hàng / Báo cáo công nợ',      fn:renderPurchaseReports},
  'cn-tong-hop':      {title:'Tổng hợp CN NCC',         bread:'Mua hàng / Tổng hợp công nợ NCC',  fn:renderPurchaseReports},
  'cn-chi-tiet':      {title:'Chi tiết CN NCC',          bread:'Mua hàng / Chi tiết công nợ NCC',  fn:renderPurchaseReports},
  'cn-theo-dmh':      {title:'CN theo ĐMH',              bread:'Mua hàng / Công nợ theo ĐMH',      fn:renderPurchaseReports},
  'warehouse':        {title:'Quản lý kho',           bread:'Kế toán / Quản lý kho',          fn:renderWarehouse},
  'partners':         {title:'Khách hàng / Nhà cung cấp', bread:'Đối tác / Khách hàng - NCC', fn:renderPartners},
  'ledger':           {title:'Sổ cái',                bread:'Báo cáo / Sổ cái',               fn:renderLedger},
  'balance-sheet':    {title:'Bảng cân đối kế toán',  bread:'Báo cáo / BCĐKT',                fn:renderBalanceSheet},
  'income-statement': {title:'Kết quả kinh doanh',    bread:'Báo cáo / KQKD',                 fn:renderIncomeStatement},
  'cashflow':         {title:'Lưu chuyển tiền tệ',    bread:'Báo cáo / Lưu chuyển tiền',      fn:renderCashflow},
  'categories':       {title:'Danh mục',              bread:'Hệ thống / Danh mục',            fn:renderCategories},
  'opening-balance':  {title:'Nhập số dư ban đầu',    bread:'Kế toán / Nhập số dư ban đầu',   fn:renderOpeningBalance},
  'import-excel':     {title:'Import dữ liệu Excel',  bread:'Kế toán / Import Excel',          fn:renderImportPage},
  'ccdc':             {title:'CCDC & Chi phí trả trước', bread:'Kế toán / CCDC & CP trả trước',   fn:renderCCDC},
  'cash':             {title:'Tiền mặt',              bread:'Kế toán / Tiền mặt',             fn:renderCash},
  'bank':             {title:'Tiền gửi ngân hàng',    bread:'Kế toán / Tiền gửi',             fn:renderBank},
  'settings':         {title:'Cài đặt',               bread:'Hệ thống / Cài đặt',             fn:renderSettings},
  // Legacy aliases (giữ backward compat khi code khác navigate sang) - đều route về partners
  'customers':        {title:'Khách hàng / Nhà cung cấp', bread:'Đối tác / Khách hàng - NCC', fn:renderPartners},
  'suppliers':        {title:'Khách hàng / Nhà cung cấp', bread:'Đối tác / Khách hàng - NCC', fn:renderPartners},
  'accounts':         {title:'Hệ thống tài khoản',    bread:'Danh mục / Hệ thống TK',         fn:renderAccounts},
};

let currentPage = '';

function navigate(page) {
  if (!pageInfo[page]) return;
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  document.getElementById('pageTitle').textContent = pageInfo[page].title;
  document.getElementById('breadcrumb').textContent = pageInfo[page].bread;
  pageInfo[page].fn();
}

function login() {
  const u = document.getElementById('username').value;
  const p = document.getElementById('password').value;
  if (u === 'admin' && p === '123456') {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('mainApp').style.display = 'grid';
    navigate('dashboard');
  } else {
    showToast('Sai tên đăng nhập hoặc mật khẩu!', 'error');
  }
}

function logout() {
  if (confirm('Bạn có muốn đăng xuất?')) {
    document.getElementById('mainApp').style.display = 'none';
    document.getElementById('loginPage').style.display = 'flex';
  }
}

function toggleSidebar() {
  document.getElementById('mainApp').classList.toggle('collapsed');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.getElementById('loginPage').style.display !== 'none') login();
});
