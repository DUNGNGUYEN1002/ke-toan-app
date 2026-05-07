// ===== MODULE: KHO =====
// Nhập kho | Xuất kho | Kiểm kê | Tính giá BQ | Báo cáo
// -------------------------------------------------------
// ĐỂ TÍCH HỢP VÀO APP:
//   1. Thêm vào index.html: <script src="js/modules/warehouse.js"></script>
//   2. Thêm vào css/style.css (hoặc file riêng): xem cuối file này
//   3. Thêm vào js/app.js pageInfo:
//      'warehouse': {title:'Quản lý kho', bread:'Kho / Tổng quan', fn:renderWarehouse},
//   4. Thêm nav-item vào sidebar trong index.html:
//      <div class="nav-item" data-page="warehouse" onclick="navigate('warehouse')">
//        <i class="fas fa-warehouse"></i><span>Quản lý kho</span>
//      </div>
// -------------------------------------------------------

var WarehouseModule = (() => {

  // ============================================================
  // DỮ LIỆU — chỉnh sửa ở đây
  // ============================================================

  // Danh sách kho — lấy từ AppData.khoVatTu (danh mục)
  // Fallback về tên nếu không có AppData
  function getDanhSachKho(){ return (AppData.khoVatTu||[]).map(function(k){return k.ten;}); }
  function getKhoTen(maOrTen){
    // Chuyển mã kho (K01) → tên kho, nếu đã là tên thì giữ nguyên
    var kv = (AppData.khoVatTu||[]).find(function(k){return k.ma===maOrTen||k.ten===maOrTen;});
    return kv ? kv.ten : (maOrTen||'Kho chính');
  }
  function getKhoMa(ten){
    var kv = (AppData.khoVatTu||[]).find(function(k){return k.ten===ten||k.ma===ten;});
    return kv ? kv.ma : ten;
  }

  // Phiếu nhập / xuất / kiểm kê — đọc/ghi từ AppData
  function getPhieuNhap(){ AppData.whPhieuNhap=AppData.whPhieuNhap||[]; return AppData.whPhieuNhap; }
  function getPhieuXuat(){ AppData.whPhieuXuat=AppData.whPhieuXuat||[]; return AppData.whPhieuXuat; }
  function getPhieuKiemKe(){ AppData.whPhieuKiemKe=AppData.whPhieuKiemKe||[]; return AppData.whPhieuKiemKe; }

  // ============================================================
  // LOẠI PHIẾU — THÊM/SỬA TẠI ĐÂY
  // ============================================================
  const LOAI_NHAP = {
    'nhap-mh':  'Nhập kho từ mua hàng',
    'nhap-kk':  'Nhập kho do kiểm kê',
    'nhap-khac':'Nhập kho khác',
  };
  const LOAI_XUAT = {
    'xuat-bh':  'Xuất kho bán hàng',
    'xuat-sx':  'Xuất kho cho sản xuất',
    'xuat-kk':  'Xuất kho do kiểm kê',
    'xuat-khac':'Xuất kho khác',
  };

  // ============================================================
  // TÍNH GIÁ BÌNH QUÂN GIA QUYỀN
  // Trả về map: { 'MA_HANG|KHO': { soLuong, donGiaBQ } }
  // ============================================================
  function tinhTonKho() {
    const map = {}; // key = `${ma}|${kho}`
    const key = (ma, kho) => `${ma}|${kho}`;

    // Gộp tất cả phiếu nhập (kể cả từ mua hàng đã được chuyển thành PN)
    for (const p of getPhieuNhap()) {
      for (const h of p.hangHoa) {
        const k = key(h.ma, h.kho);
        if (!map[k]) map[k] = { ma: h.ma, ten: h.ten, dvt: h.dvt, kho: h.kho, soLuong: 0, tongGiaTri: 0 };
        map[k].soLuong    += h.soLuong;
        map[k].tongGiaTri += h.soLuong * h.donGia;
      }
    }
    // Trừ xuất kho
    for (const p of getPhieuXuat()) {
      for (const h of p.hangHoa) {
        const k = key(h.ma, h.kho);
        if (!map[k]) map[k] = { ma: h.ma, ten: h.ten, dvt: h.dvt, kho: h.kho, soLuong: 0, tongGiaTri: 0 };
        map[k].soLuong -= h.soLuong;
        // Giá trị xuất = SL × đơn giá BQ tại thời điểm xuất (đã lưu trong phiếu)
        map[k].tongGiaTri -= h.soLuong * (h.donGiaBQ || 0);
      }
    }
    // Tính đơn giá BQ
    for (const k in map) {
      const m = map[k];
      m.donGiaBQ = m.soLuong > 0 ? Math.round(m.tongGiaTri / m.soLuong) : 0;
    }
    return map;
  }

  // Lấy đơn giá BQ hiện tại của 1 mặt hàng tại 1 kho
  function getDonGiaBQ(ma, kho) {
    const tonKho = tinhTonKho();
    return tonKho[`${ma}|${kho}`]?.donGiaBQ || 0;
  }

  // ============================================================
  // TỰ ĐỘNG LẬP PHIẾU XUẤT KHO TỪ CHỨNG TỪ BÁN HÀNG
  // Gọi hàm này khi user tích "Kiêm phiếu xuất kho" trên CT bán hàng
  // ============================================================
  function xuatTuBanHang(ctBH) {
    // ctBH: { id, ngay, khachHang, hangHoa: [{ma, ten, dvt, kho, soLuong}] }
    if (getPhieuXuat().find(p => p.nguonId === ctBH.id)) {
      showToast('Chứng từ bán hàng ' + ctBH.id + ' đã có phiếu xuất kho!', 'warning');
      return null;
    }
    // Lấy đơn giá BQ từ tồn kho hiện tại
    const ton = tinhTonKho();
    const px = {
      id: nextId('PX', getPhieuXuat()),
      ngay: ctBH.ngay,
      loai: 'xuat-bh',
      ghiChu: 'Xuất bán cho ' + (ctBH.khachHang || ''),
      nguonId: ctBH.id,
      hangHoa: (ctBH.hangHoa||[])
        .filter(h => h.ma && h.soLuong > 0)
        .map(h => {
          const kho = h.kho || getDanhSachKho()[0]||'Kho chính';
          const t = ton[`${h.ma}|${kho}`];
          return {
            ma: h.ma, ten: h.ten, dvt: h.dvt, kho,
            soLuong: h.soLuong,
            donGiaBQ: t ? Math.round(t.tongGiaTri / t.soLuong) : 0,
          };
        })
    };
    getPhieuXuat().unshift(px);
    showToast('Đã lập phiếu xuất kho ' + px.id + ' từ ' + ctBH.id, 'success');
    return px;
  }

  // ============================================================
  // TỰ ĐỘNG LẤY PHIẾU NHẬP TỪ MUA HÀNG
  // Gọi hàm này khi user bấm "Lập phiếu nhập kho" từ chứng từ NK
  // ============================================================
  function nhapTuMuaHang(ctNK) {
    // Chỉ xử lý loại nhập kho
    if (!ctNK.loai || (!ctNK.loai.includes('nhap-kho') && !ctNK.loai.includes('nhập kho'))) return null;

    // Nếu đã có phiếu rồi thì cập nhật thay vì tạo mới
    var existing = getPhieuNhap().find(function(p){ return p.nguonId === ctNK.id; });

    // Lấy ngày hợp lệ
    var ngay = ctNK.ngayCT || ctNK.ngayHT || ctNK.ngay || today();

    // Chỉ lấy dòng hàng hóa thật:
    // - Có mã, số lượng > 0
    // - Loại bỏ CPMH (chi phí mua hàng — không nhập tồn kho)
    // - Đơn giá = giá trị nhập kho / số lượng (đã bao gồm CP phân bổ)
    var hangHoaNhap = (ctNK.hangHoa||[])
      .filter(function(h){
        return h.ma &&
               h.ma.toUpperCase() !== 'CPMH' &&
               (h.soLuong||0) > 0;
      })
      .map(function(h){
        // Đơn giá nhập kho = giaTriNhapKho / soLuong (đã gồm CP phân bổ)
        // Nếu chưa có giaTriNhapKho thì dùng donGia gốc
        var donGiaNhapKho = (h.giaTriNhapKho && h.soLuong > 0)
          ? Math.round(h.giaTriNhapKho / h.soLuong)
          : (h.donGia || 0);
        var khoObj = (AppData.khoVatTu||[]).find(function(k){ return k.ma===h.kho||k.ten===h.kho; });
        return {
          ma: h.ma,
          ten: h.ten,
          dvt: h.dvt,
          kho: khoObj ? khoObj.ten : (getDanhSachKho()[0]||'Kho chính'),
          soLuong: h.soLuong,
          donGia: donGiaNhapKho,
        };
      });

    if (hangHoaNhap.length === 0) {
      showToast('Không có hàng hóa để nhập kho (dòng CPMH không được nhập tồn)', 'warning');
      return null;
    }

    if (existing) {
      // Cập nhật phiếu đã có (khi lưu lại chứng từ mua hàng)
      existing.ngay = ngay;
      existing.hangHoa = hangHoaNhap;
      showToast('Đã cập nhật phiếu nhập kho ' + existing.id + ' từ ' + ctNK.id, 'info');
      return existing;
    }

    var pn = {
      id: nextId('PN', getPhieuNhap()),
      ngay: ngay,
      loai: 'nhap-mh',
      ghiChu: 'Nhập từ ' + ctNK.id + (ctNK.dienGiai ? ' - ' + ctNK.dienGiai : ''),
      nguonId: ctNK.id,
      hangHoa: hangHoaNhap,
    };
    getPhieuNhap().unshift(pn);
    showToast('Đã lập phiếu nhập kho ' + pn.id + ' từ ' + ctNK.id, 'success');
    return pn;
  }

  // ============================================================
  // RENDER TRANG CHÍNH
  // ============================================================
  let activeTab = 'nhap';

  function render() {
    return `
    <div class="wh-wrap">
      <div class="wh-tabs">
        <button class="wh-tab ${activeTab==='nhap'?'active':''}" onclick="WarehouseModule.tab('nhap')"><i class="fas fa-arrow-down"></i> Nhập kho</button>
        <button class="wh-tab ${activeTab==='xuat'?'active':''}" onclick="WarehouseModule.tab('xuat')"><i class="fas fa-arrow-up"></i> Xuất kho</button>
        <button class="wh-tab ${activeTab==='kk'?'active':''}" onclick="WarehouseModule.tab('kk')"><i class="fas fa-clipboard-check"></i> Kiểm kê</button>
        <button class="wh-tab ${activeTab==='bc'?'active':''}" onclick="WarehouseModule.tab('bc')"><i class="fas fa-chart-bar"></i> Báo cáo</button>
      </div>
      <div id="wh-content">${tabContent()}</div>
    </div>`;
  }

  function tab(t) { activeTab = t; rerender(); document.querySelectorAll('.wh-tab').forEach((b,i)=>b.classList.toggle('active',[...document.querySelectorAll('.wh-tab')][i]===b&&b.textContent.toLowerCase().includes(t==='nhap'?'nhập':t==='xuat'?'xuất':t==='kk'?'kiểm':'báo'))); }
  function rerender() { const c=document.getElementById('wh-content'); if(c) c.innerHTML=tabContent(); }
  function tabContent() {
    if (activeTab==='nhap') return listNhap();
    if (activeTab==='xuat') return listXuat();
    if (activeTab==='kk')   return listKiemKe();
    if (activeTab==='bc')   return baoCao();
    return '';
  }

  // ============================================================
  // NHẬP KHO
  // ============================================================
  function listNhap() {
    return `<div class="wh-list">
      <div class="wh-toolbar">
        <div style="display:flex;gap:8px">
          <button class="misa-btn-primary" onclick="WarehouseModule.openNhap(null,'nhap-mh')"><i class="fas fa-plus"></i> Nhập từ mua hàng</button>
          <button class="misa-btn-default" onclick="WarehouseModule.openNhap(null,'nhap-kk')"><i class="fas fa-clipboard-check"></i> Nhập do kiểm kê</button>
          <button class="misa-btn-default" onclick="WarehouseModule.openNhap(null,'nhap-khac')"><i class="fas fa-plus-circle"></i> Nhập khác</button>
        </div>
      </div>
      <div class="misa-table-wrap"><table class="misa-table">
        <thead><tr><th>Số phiếu</th><th>Ngày</th><th>Loại</th><th>Chứng từ gốc</th><th>Ghi chú</th><th class="num">Tổng tiền</th><th>Thao tác</th></tr></thead>
        <tbody>${getPhieuNhap().map(p=>{
          const tong = p.hangHoa.reduce((s,h)=>s+h.soLuong*h.donGia,0);
          return `<tr>
            <td class="link-cell" onclick="WarehouseModule.openNhap('${p.id}')">${p.id}</td>
            <td>${p.ngay}</td>
            <td><span class="status-tag st-active">${LOAI_NHAP[p.loai]||p.loai}</span></td>
            <td>${p.nguonId||'—'}</td>
            <td>${p.ghiChu||''}</td>
            <td class="num">${fmtMoney(tong)}</td>
            <td><button class="act-btn" onclick="WarehouseModule.openNhap('${p.id}')" title="Sửa"><i class="fas fa-edit"></i></button>
                <button class="act-btn" onclick="CloneModule.showMenu(event,'wh-nhap','${p.id}')" title="Nhân bản" style="color:#9b59b6"><i class="fas fa-copy"></i></button>
                <button class="act-btn danger" onclick="WarehouseModule.delNhap('${p.id}')" title="Xóa"><i class="fas fa-trash"></i></button></td>
          </tr>`;}).join('')}
        </tbody>
      </table></div>
      <div class="misa-pagination"><span>Tổng: <b>${getPhieuNhap().length}</b> phiếu nhập</span></div>
    </div>`;
  }

  let editPN = null;
  function openNhap(id, loaiMac='nhap-mh') {
    editPN = id ? JSON.parse(JSON.stringify(getPhieuNhap().find(p=>p.id===id)))
      : { id: nextId('PN', getPhieuNhap()), ngay: today(), loai: loaiMac, ghiChu: '', nguonId: '', hangHoa: [newHH()] };
    document.getElementById('wh-content').innerHTML = formNhap();
  }
  function newHH() { return { ma:'', ten:'', dvt:'', kho: getDanhSachKho()[0]||'Kho chính', soLuong:0, donGia:0 }; }

  function formNhap() {
    const p = editPN;
    return `<div class="wh-form">
      <div class="wh-form-header">
        <button class="misa-back-btn" style="background:var(--bg);border-color:var(--border);color:var(--text)" onclick="WarehouseModule.rerender()"><i class="fas fa-chevron-left"></i></button>
        <span class="wh-form-title"><i class="fas fa-arrow-down" style="color:var(--success)"></i> Phiếu nhập kho <b>${p.id}</b></span>
      </div>
      <div class="wh-form-body">
        <div class="misa-form-grid-4">
          <div class="misa-field"><label>Loại phiếu</label>
            <select class="misa-select" onchange="editPN.loai=this.value">
              ${Object.entries(LOAI_NHAP).map(([v,l])=>`<option value="${v}" ${p.loai===v?'selected':''}>${l}</option>`).join('')}
            </select>
          </div>
          <div class="misa-field"><label>Ngày nhập</label>
            <div class="misa-input-row"><input class="misa-input" value="${p.ngay}" oninput="editPN.ngay=this.value"/><button class="misa-field-btn"><i class="fas fa-calendar-alt"></i></button></div>
          </div>
          <div class="misa-field"><label>Số phiếu</label><input class="misa-input" value="${p.id}" readonly/></div>
          <div class="misa-field"><label>Chứng từ gốc</label><input class="misa-input" value="${p.nguonId||''}" oninput="editPN.nguonId=this.value" placeholder="NK00083..."/></div>
        </div>
        <div class="misa-form-grid-4" style="margin-bottom:8px">
          <div class="misa-field span3"><label>Ghi chú</label><input class="misa-input" value="${p.ghiChu||''}" oninput="editPN.ghiChu=this.value"/></div>
        </div>

        <div class="misa-table-scroll"><table class="misa-form-table">
          <thead><tr>
            <th style="width:30px">#</th><th style="width:100px">Mã hàng</th>
            <th style="min-width:180px">Tên hàng</th><th style="width:130px">Kho nhập</th>
            <th style="width:50px">ĐVT</th><th style="width:100px">Số lượng</th>
            <th style="width:120px">Đơn giá</th><th style="width:120px">Thành tiền</th>
            <th style="width:30px"></th>
          </tr></thead>
          <tbody id="pn-rows">${p.hangHoa.map((h,i)=>rowNhap(h,i)).join('')}</tbody>
          <tfoot><tr style="background:var(--bg);font-weight:700">
            <td colspan="7" style="text-align:right;padding:7px 8px;font-size:13px">Tổng cộng:</td>
            <td style="text-align:right;padding:7px 8px;color:var(--primary)" id="pn-total">${fmtMoney(p.hangHoa.reduce((s,h)=>s+h.soLuong*h.donGia,0))}</td>
            <td></td>
          </tr></tfoot>
        </table></div>
        <div class="misa-row-actions">
          <button class="misa-btn-ghost" onclick="WarehouseModule.addHH_nhap()"><i class="fas fa-plus"></i> Thêm dòng</button>
        </div>
      </div>
      <div class="wh-form-footer">
        <button class="misa-btn-default" onclick="WarehouseModule.rerender()"><i class="fas fa-ban"></i> Hủy</button>
        <button class="misa-btn-primary" onclick="WarehouseModule.saveNhap(false)"><i class="fas fa-save"></i> Cất</button>
        <button class="misa-btn-primary" onclick="WarehouseModule.saveNhap(true)"><i class="fas fa-save"></i> Cất và Đóng</button>
      </div>
    </div>`;
  }

  function rowNhap(h, i) {
    const tt = h.soLuong * h.donGia;
    return `<tr class="misa-form-row">
      <td class="row-num">${i+1}</td>
      <td><input class="cell-input" value="${h.ma}" oninput="editPN.hangHoa[${i}].ma=this.value"/></td>
      <td><input class="cell-input" value="${h.ten}" oninput="editPN.hangHoa[${i}].ten=this.value"/></td>
      <td><select class="cell-input" style="font-size:12px" onchange="editPN.hangHoa[${i}].kho=this.value">
        ${getDanhSachKho().map(function(k){return'<option '+(h.kho===k?'selected':'')+'>'+k+'</option>';}).join('')}
      </select></td>
      <td><input class="cell-input c" value="${h.dvt}" style="width:42px" oninput="editPN.hangHoa[${i}].dvt=this.value"/></td>
      <td><input class="cell-input r" value="${h.soLuong}" oninput="editPN.hangHoa[${i}].soLuong=+this.value||0;WarehouseModule.calcNhap()"/></td>
      <td><input class="cell-input r" value="${fmtMoney(h.donGia)}" oninput="editPN.hangHoa[${i}].donGia=parseNum(this.value);WarehouseModule.calcNhap()"/></td>
      <td class="cell-input r" id="pn-tt-${i}" style="padding:4px 6px;font-weight:600">${fmtMoney(tt)}</td>
      <td><button class="row-del-btn" onclick="WarehouseModule.delHH_nhap(${i})"><i class="fas fa-times"></i></button></td>
    </tr>`;
  }

  function calcNhap() {
    let tong = 0;
    editPN.hangHoa.forEach((h,i) => {
      const tt = h.soLuong * h.donGia;
      tong += tt;
      const el = document.getElementById(`pn-tt-${i}`);
      if (el) el.textContent = fmtMoney(tt);
    });
    setEl('pn-total', fmtMoney(tong));
  }

  function addHH_nhap() {
    editPN.hangHoa.push(newHH());
    const i = editPN.hangHoa.length - 1;
    document.getElementById('pn-rows').insertAdjacentHTML('beforeend', rowNhap(newHH(), i));
  }

  function delHH_nhap(i) {
    if (editPN.hangHoa.length <= 1) return;
    editPN.hangHoa.splice(i, 1);
    document.getElementById('wh-content').innerHTML = formNhap();
  }

  function saveNhap(close) {
    const i = getPhieuNhap().findIndex(p => p.id === editPN.id);
    if (i >= 0) getPhieuNhap()[i] = { ...editPN }; else getPhieuNhap().unshift({ ...editPN });
    showToast('Lưu phiếu nhập kho thành công!', 'success');
    if (close) rerender();
  }

  function delNhap(id) {
    if (!confirm('Xóa phiếu nhập ' + id + '?')) return;
    getPhieuNhap() = getPhieuNhap().filter(p => p.id !== id);
    rerender(); showToast('Đã xóa!', 'success');
  }

  // ============================================================
  // XUẤT KHO
  // ============================================================
  function listXuat() {
    return `<div class="wh-list">
      <div class="wh-toolbar">
        <div style="display:flex;gap:8px">
          <button class="misa-btn-primary" onclick="WarehouseModule.openXuat(null,'xuat-sx')"><i class="fas fa-plus"></i> Xuất cho sản xuất</button>
          <button class="misa-btn-default" onclick="WarehouseModule.openXuat(null,'xuat-kk')"><i class="fas fa-clipboard-check"></i> Xuất do kiểm kê</button>
          <button class="misa-btn-default" onclick="WarehouseModule.openXuat(null,'xuat-khac')"><i class="fas fa-minus-circle"></i> Xuất khác</button>
        </div>
      </div>
      <div class="misa-table-wrap"><table class="misa-table">
        <thead><tr><th>Số phiếu</th><th>Ngày</th><th>Loại</th><th>Ghi chú</th><th class="num">Giá trị xuất (BQ)</th><th>Thao tác</th></tr></thead>
        <tbody>${getPhieuXuat().map(p=>{
          const tong = p.hangHoa.reduce((s,h)=>s+h.soLuong*(h.donGiaBQ||0),0);
          return `<tr>
            <td class="link-cell" onclick="WarehouseModule.openXuat('${p.id}')">${p.id}</td>
            <td>${p.ngay}</td>
            <td><span class="status-tag st-cancel">${LOAI_XUAT[p.loai]||p.loai}</span></td>
            <td>${p.ghiChu||''}</td>
            <td class="num">${fmtMoney(tong)}</td>
            <td><button class="act-btn" onclick="WarehouseModule.openXuat('${p.id}')" title="Sửa"><i class="fas fa-edit"></i></button>
                <button class="act-btn" onclick="CloneModule.showMenu(event,'wh-xuat','${p.id}')" title="Nhân bản" style="color:#9b59b6"><i class="fas fa-copy"></i></button>
                <button class="act-btn danger" onclick="WarehouseModule.delXuat('${p.id}')" title="Xóa"><i class="fas fa-trash"></i></button></td>
          </tr>`;}).join('')}
        </tbody>
      </table></div>
      <div class="misa-pagination"><span>Tổng: <b>${getPhieuXuat().length}</b> phiếu xuất</span></div>
    </div>`;
  }

  let editPX = null;
  function openXuat(id, loaiMac='xuat-sx') {
    editPX = id ? JSON.parse(JSON.stringify(getPhieuXuat().find(p=>p.id===id)))
      : { id: nextId('PX', getPhieuXuat()), ngay: today(), loai: loaiMac, ghiChu: '', hangHoa: [newHH_x()] };
    document.getElementById('wh-content').innerHTML = formXuat();
  }
  function newHH_x() { return { ma:'', ten:'', dvt:'', kho: getDanhSachKho()[0]||'Kho chính', soLuong:0, donGiaBQ:0 }; }

  function formXuat() {
    const p = editPX;
    const tonKho = tinhTonKho();
    return `<div class="wh-form">
      <div class="wh-form-header">
        <button class="misa-back-btn" style="background:var(--bg);border-color:var(--border);color:var(--text)" onclick="WarehouseModule.rerender()"><i class="fas fa-chevron-left"></i></button>
        <span class="wh-form-title"><i class="fas fa-arrow-up" style="color:var(--danger)"></i> Phiếu xuất kho <b>${p.id}</b></span>
        <span class="wh-bq-note"><i class="fas fa-info-circle"></i> Đơn giá xuất tự động tính theo giá bình quân gia quyền</span>
      </div>
      <div class="wh-form-body">
        <div class="misa-form-grid-4">
          <div class="misa-field"><label>Loại phiếu</label>
            <select class="misa-select" onchange="editPX.loai=this.value">
              ${Object.entries(LOAI_XUAT).map(([v,l])=>`<option value="${v}" ${p.loai===v?'selected':''}>${l}</option>`).join('')}
            </select>
          </div>
          <div class="misa-field"><label>Ngày xuất</label>
            <div class="misa-input-row"><input class="misa-input" value="${p.ngay}" oninput="editPX.ngay=this.value"/><button class="misa-field-btn"><i class="fas fa-calendar-alt"></i></button></div>
          </div>
          <div class="misa-field"><label>Số phiếu</label><input class="misa-input" value="${p.id}" readonly/></div>
          <div class="misa-field span1"><label>Ghi chú</label><input class="misa-input" value="${p.ghiChu||''}" oninput="editPX.ghiChu=this.value"/></div>
        </div>

        <div class="misa-table-scroll"><table class="misa-form-table">
          <thead><tr>
            <th style="width:30px">#</th><th style="width:100px">Mã hàng</th>
            <th style="min-width:180px">Tên hàng</th><th style="width:130px">Kho xuất</th>
            <th style="width:50px">ĐVT</th><th style="width:100px">Tồn hiện tại</th>
            <th style="width:100px">Số lượng xuất</th>
            <th style="width:120px">Đơn giá BQ</th><th style="width:120px">Thành tiền</th>
            <th style="width:30px"></th>
          </tr></thead>
          <tbody id="px-rows">${p.hangHoa.map((h,i)=>rowXuat(h,i,tonKho)).join('')}</tbody>
          <tfoot><tr style="background:var(--bg);font-weight:700">
            <td colspan="8" style="text-align:right;padding:7px 8px;font-size:13px">Tổng giá trị xuất (BQ):</td>
            <td style="text-align:right;padding:7px 8px;color:var(--danger)" id="px-total">${fmtMoney(p.hangHoa.reduce((s,h)=>s+h.soLuong*(h.donGiaBQ||0),0))}</td>
            <td></td>
          </tr></tfoot>
        </table></div>
        <div class="misa-row-actions">
          <button class="misa-btn-ghost" onclick="WarehouseModule.addHH_xuat()"><i class="fas fa-plus"></i> Thêm dòng</button>
        </div>
      </div>
      <div class="wh-form-footer">
        <button class="misa-btn-default" onclick="WarehouseModule.rerender()"><i class="fas fa-ban"></i> Hủy</button>
        <button class="misa-btn-primary" onclick="WarehouseModule.saveXuat(false)"><i class="fas fa-save"></i> Cất</button>
        <button class="misa-btn-primary" onclick="WarehouseModule.saveXuat(true)"><i class="fas fa-save"></i> Cất và Đóng</button>
      </div>
    </div>`;
  }

  function rowXuat(h, i, tonKho) {
    const k = `${h.ma}|${h.kho}`;
    const ton = tonKho[k]?.soLuong || 0;
    const bq  = tonKho[k]?.donGiaBQ || 0;
    const tt  = h.soLuong * bq;
    return `<tr class="misa-form-row">
      <td class="row-num">${i+1}</td>
      <td><input class="cell-input" value="${h.ma}" oninput="editPX.hangHoa[${i}].ma=this.value;WarehouseModule.updateBQ(${i})"/></td>
      <td><input class="cell-input" value="${h.ten}" oninput="editPX.hangHoa[${i}].ten=this.value"/></td>
      <td><select class="cell-input" style="font-size:12px" onchange="editPX.hangHoa[${i}].kho=this.value;WarehouseModule.updateBQ(${i})">
        ${getDanhSachKho().map(function(kk){return '<option '+(h.kho===kk?'selected':'')+'>'+kk+'</option>';}).join('')}
      </select></td>
      <td><input class="cell-input c" value="${h.dvt}" style="width:42px" oninput="editPX.hangHoa[${i}].dvt=this.value"/></td>
      <td style="text-align:right;padding:4px 6px;color:${ton<h.soLuong?'var(--danger)':'var(--success)'};font-weight:600">${fmtMoney(ton)}</td>
      <td><input class="cell-input r" value="${h.soLuong}" oninput="editPX.hangHoa[${i}].soLuong=+this.value||0;WarehouseModule.calcXuat()"/></td>
      <td style="text-align:right;padding:4px 6px;color:var(--text-muted);font-size:12px" id="px-bq-${i}">${fmtMoney(bq)}</td>
      <td style="text-align:right;padding:4px 6px;font-weight:600" id="px-tt-${i}">${fmtMoney(tt)}</td>
      <td><button class="row-del-btn" onclick="WarehouseModule.delHH_xuat(${i})"><i class="fas fa-times"></i></button></td>
    </tr>`;
  }

  function updateBQ(i) {
    const h = editPX.hangHoa[i];
    const bq = getDonGiaBQ(h.ma, h.kho);
    h.donGiaBQ = bq;
    const el = document.getElementById(`px-bq-${i}`);
    if (el) el.textContent = fmtMoney(bq);
    calcXuat();
  }

  function calcXuat() {
    let tong = 0;
    editPX.hangHoa.forEach((h,i) => {
      const bq = getDonGiaBQ(h.ma, h.kho);
      h.donGiaBQ = bq;
      const tt = h.soLuong * bq;
      tong += tt;
      const el = document.getElementById(`px-tt-${i}`);
      if (el) el.textContent = fmtMoney(tt);
    });
    setEl('px-total', fmtMoney(tong));
  }

  function addHH_xuat() {
    editPX.hangHoa.push(newHH_x());
    const i = editPX.hangHoa.length - 1;
    document.getElementById('px-rows').insertAdjacentHTML('beforeend', rowXuat(newHH_x(), i, tinhTonKho()));
  }

  function delHH_xuat(i) {
    if (editPX.hangHoa.length <= 1) return;
    editPX.hangHoa.splice(i, 1);
    document.getElementById('wh-content').innerHTML = formXuat();
  }

  function saveXuat(close) {
    // Validate tồn kho trước khi lưu
    const tonKho = tinhTonKho();
    for (const h of editPX.hangHoa) {
      const ton = tonKho[`${h.ma}|${h.kho}`]?.soLuong || 0;
      if (h.soLuong > ton) {
        showToast(`Mặt hàng "${h.ma}" tại "${h.kho}": tồn kho không đủ (tồn: ${fmtMoney(ton)}, xuất: ${fmtMoney(h.soLuong)})`, 'warning');
        return;
      }
      h.donGiaBQ = getDonGiaBQ(h.ma, h.kho);
    }
    const idx = getPhieuXuat().findIndex(p => p.id === editPX.id);
    if (idx >= 0) getPhieuXuat()[idx] = { ...editPX }; else getPhieuXuat().unshift({ ...editPX });
    showToast('Lưu phiếu xuất kho thành công!', 'success');
    if (close) rerender();
  }

  function delXuat(id) {
    if (!confirm('Xóa phiếu xuất ' + id + '?')) return;
    getPhieuXuat() = getPhieuXuat().filter(p => p.id !== id);
    rerender(); showToast('Đã xóa!', 'success');
  }

  // ============================================================
  // KIỂM KÊ
  // ============================================================
  function listKiemKe() {
    return `<div class="wh-list">
      <div class="wh-toolbar">
        <button class="misa-btn-primary" onclick="WarehouseModule.openKK(null)"><i class="fas fa-plus"></i> Lập phiếu kiểm kê</button>
        <span style="font-size:12.5px;color:var(--text-muted);margin-left:8px"><i class="fas fa-info-circle"></i> Sau kiểm kê sẽ tự tạo phiếu nhập/xuất điều chỉnh</span>
      </div>
      ${getPhieuKiemKe().length === 0 ? `<div class="empty-state"><i class="fas fa-clipboard-check"></i><h3>Chưa có phiếu kiểm kê</h3><p>Nhấn "Lập phiếu kiểm kê" để bắt đầu</p></div>` :
      `<div class="misa-table-wrap"><table class="misa-table">
        <thead><tr><th>Số phiếu KK</th><th>Ngày</th><th>Kho</th><th>Số mặt hàng</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
        <tbody>${getPhieuKiemKe().map(kk=>`<tr>
          <td class="link-cell" onclick="WarehouseModule.openKK('${kk.id}')">${kk.id}</td>
          <td>${kk.ngay}</td><td>${kk.kho}</td><td>${kk.hangHoa.length} mặt hàng</td>
          <td><span class="status-tag ${kk.xacNhan?'st-done':'st-active'}">${kk.xacNhan?'Đã xác nhận':'Nháp'}</span></td>
          <td><button class="act-btn" onclick="WarehouseModule.openKK('${kk.id}')"><i class="fas fa-edit"></i></button>
              ${!kk.xacNhan?`<button class="misa-btn-primary" style="padding:4px 10px;font-size:12px" onclick="WarehouseModule.xacNhanKK('${kk.id}')"><i class="fas fa-check"></i> Xác nhận</button>`:''}
          </td>
        </tr>`).join('')}</tbody>
      </table></div>`}
    </div>`;
  }

  let editKK = null;
  function openKK(id) {
    if (id) {
      editKK = JSON.parse(JSON.stringify(getPhieuKiemKe().find(k=>k.id===id)));
    } else {
      // Tự động load tồn kho hiện tại
      const tonKho = tinhTonKho();
      editKK = {
        id: nextId('KK', getPhieuKiemKe()),
        ngay: today(), kho: getDanhSachKho()[0]||'Kho chính', xacNhan: false,
        hangHoa: Object.values(tonKho)
          .filter(t => t.soLuong > 0)
          .map(t => ({
            ma: t.ma, ten: t.ten, dvt: t.dvt, kho: t.kho,
            soLuongHT: t.soLuong,   // hệ thống
            soLuongTT: t.soLuong,   // thực tế (user nhập)
            donGiaBQ: t.donGiaBQ,
          }))
      };
    }
    document.getElementById('wh-content').innerHTML = formKK();
  }

  function formKK() {
    const kk = editKK;
    return `<div class="wh-form">
      <div class="wh-form-header">
        <button class="misa-back-btn" style="background:var(--bg);border-color:var(--border);color:var(--text)" onclick="WarehouseModule.rerender()"><i class="fas fa-chevron-left"></i></button>
        <span class="wh-form-title"><i class="fas fa-clipboard-check" style="color:var(--warning)"></i> Phiếu kiểm kê <b>${kk.id}</b></span>
      </div>
      <div class="wh-form-body">
        <div class="misa-form-grid-4" style="margin-bottom:10px">
          <div class="misa-field"><label>Ngày kiểm kê</label><input class="misa-input" value="${kk.ngay}" oninput="editKK.ngay=this.value"/></div>
          <div class="misa-field"><label>Kho kiểm kê</label>
            <select class="misa-select" onchange="editKK.kho=this.value">
              ${getDanhSachKho().map(function(k){return'<option '+(kk.kho===k?'selected':'')+'>'+k+'</option>';}).join('')}
            </select>
          </div>
          <div class="misa-field"><label>Số phiếu KK</label><input class="misa-input" value="${kk.id}" readonly/></div>
        </div>
        <div class="kk-note"><i class="fas fa-lightbulb"></i> Nhập <b>Số lượng thực tế</b> vào cột bên phải. Chênh lệch sẽ tự tạo phiếu nhập/xuất điều chỉnh khi bạn xác nhận.</div>
        <div class="misa-table-scroll"><table class="misa-form-table">
          <thead><tr>
            <th style="width:30px">#</th><th style="width:100px">Mã hàng</th>
            <th style="min-width:160px">Tên hàng</th><th style="width:50px">ĐVT</th>
            <th style="width:110px">SL hệ thống</th><th style="width:110px">SL thực tế</th>
            <th style="width:110px">Chênh lệch</th><th style="width:110px">Đơn giá BQ</th>
            <th style="width:110px">Giá trị CL</th>
          </tr></thead>
          <tbody id="kk-rows">${kk.hangHoa.map((h,i)=>rowKK(h,i)).join('')}</tbody>
        </table></div>
      </div>
      <div class="wh-form-footer">
        <button class="misa-btn-default" onclick="WarehouseModule.rerender()"><i class="fas fa-ban"></i> Hủy</button>
        <button class="misa-btn-primary" onclick="WarehouseModule.saveKK()"><i class="fas fa-save"></i> Lưu nháp</button>
        ${!kk.xacNhan?`<button class="misa-btn-primary" style="background:var(--success)" onclick="WarehouseModule.xacNhanKK('${kk.id}',true)"><i class="fas fa-check-circle"></i> Xác nhận & Lập phiếu</button>`:''}
      </div>
    </div>`;
  }

  function rowKK(h, i) {
    const cl = (h.soLuongTT || 0) - h.soLuongHT;
    const giaCL = cl * h.donGiaBQ;
    return `<tr class="misa-form-row">
      <td class="row-num">${i+1}</td>
      <td>${h.ma}</td><td>${h.ten}</td><td>${h.dvt}</td>
      <td style="text-align:right;padding:4px 8px;font-weight:600">${fmtMoney(h.soLuongHT)}</td>
      <td><input class="cell-input r" value="${h.soLuongTT??h.soLuongHT}" oninput="editKK.hangHoa[${i}].soLuongTT=+this.value||0;WarehouseModule.calcKK(${i})"/></td>
      <td style="text-align:right;padding:4px 8px;font-weight:600;color:${cl>0?'var(--success)':cl<0?'var(--danger)':'var(--text-muted)'}" id="kk-cl-${i}">${cl>=0?'+':''}${fmtMoney(cl)}</td>
      <td style="text-align:right;padding:4px 8px;color:var(--text-muted)">${fmtMoney(h.donGiaBQ)}</td>
      <td style="text-align:right;padding:4px 8px;font-weight:600;color:${giaCL>=0?'var(--success)':'var(--danger)'}" id="kk-gcl-${i}">${giaCL>=0?'+':''}${fmtMoney(giaCL)}</td>
    </tr>`;
  }

  function calcKK(i) {
    const h = editKK.hangHoa[i];
    const cl = (h.soLuongTT || 0) - h.soLuongHT;
    const giaCL = cl * h.donGiaBQ;
    const elCL = document.getElementById(`kk-cl-${i}`);
    const elGCL = document.getElementById(`kk-gcl-${i}`);
    if (elCL) { elCL.textContent = (cl>=0?'+':'')+fmtMoney(cl); elCL.style.color = cl>0?'var(--success)':cl<0?'var(--danger)':'var(--text-muted)'; }
    if (elGCL) { elGCL.textContent = (giaCL>=0?'+':'')+fmtMoney(giaCL); elGCL.style.color = giaCL>=0?'var(--success)':'var(--danger)'; }
  }

  function saveKK() {
    const i = getPhieuKiemKe().findIndex(k=>k.id===editKK.id);
    if (i>=0) getPhieuKiemKe()[i]={...editKK}; else getPhieuKiemKe().unshift({...editKK});
    showToast('Lưu phiếu kiểm kê thành công!', 'success');
    rerender();
  }

  function xacNhanKK(id, fromForm=false) {
    const kk = fromForm ? editKK : getPhieuKiemKe().find(k=>k.id===id);
    if (!kk) return;
    if (!confirm('Xác nhận kiểm kê và tự động lập phiếu nhập/xuất điều chỉnh?')) return;

    const nhapHH = [], xuatHH = [];
    for (const h of kk.hangHoa) {
      const cl = (h.soLuongTT ?? h.soLuongHT) - h.soLuongHT;
      if (cl > 0) nhapHH.push({ ...h, soLuong: cl, donGia: h.donGiaBQ });
      if (cl < 0) xuatHH.push({ ...h, soLuong: -cl, donGiaBQ: h.donGiaBQ });
    }

    if (nhapHH.length > 0) {
      getPhieuNhap().unshift({ id: nextId('PN',getPhieuNhap()), ngay: kk.ngay, loai:'nhap-kk', ghiChu:'Nhập điều chỉnh từ '+kk.id, nguonId:kk.id, hangHoa: nhapHH });
    }
    if (xuatHH.length > 0) {
      getPhieuXuat().unshift({ id: nextId('PX',getPhieuXuat()), ngay: kk.ngay, loai:'xuat-kk', ghiChu:'Xuất điều chỉnh từ '+kk.id, hangHoa: xuatHH });
    }

    kk.xacNhan = true;
    const i = getPhieuKiemKe().findIndex(k=>k.id===kk.id);
    if (i>=0) getPhieuKiemKe()[i]=kk; else getPhieuKiemKe().unshift(kk);

    const msg = `Đã xác nhận! ${nhapHH.length>0?'Tạo '+nextId('PN',getPhieuNhap().slice(1))+' (nhập điều chỉnh). ':''}${xuatHH.length>0?'Tạo phiếu xuất điều chỉnh.':''}`;
    showToast(msg, 'success');
    activeTab = 'kk'; rerender();
  }

  // ============================================================
  // BÁO CÁO
  // ============================================================
  function baoCao() {
    const tonKho = tinhTonKho();
    const hang = Object.values(tonKho);
    const tongGiaTri = hang.reduce((s,h)=>s+(h.soLuong>0?h.soLuong*h.donGiaBQ:0),0);

    return `<div class="wh-list">
      <div class="wh-bc-tabs">
        <button class="wh-bc-tab active" id="bc-tab-th" onclick="WarehouseModule.showBC('th')">Tổng hợp tồn kho</button>
        <button class="wh-bc-tab" id="bc-tab-ct" onclick="WarehouseModule.showBC('ct')">Chi tiết nhập xuất</button>
      </div>
      <div id="bc-content">${bcTongHop(hang, tongGiaTri)}</div>
    </div>`;
  }

  function showBC(tab) {
    const tonKho = tinhTonKho();
    const hang = Object.values(tonKho);
    const tongGiaTri = hang.reduce((s,h)=>s+(h.soLuong>0?h.soLuong*h.donGiaBQ:0),0);
    document.getElementById('bc-content').innerHTML = tab==='th' ? bcTongHop(hang, tongGiaTri) : bcChiTiet(hang);
    document.querySelectorAll('.wh-bc-tab').forEach(b=>b.classList.remove('active'));
    document.getElementById('bc-tab-'+tab)?.classList.add('active');
  }

  function bcTongHop(hang, tongGiaTri) {
    return `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px">
      <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-boxes"></i></div><div class="stat-info"><div class="stat-label">Tổng mặt hàng</div><div class="stat-value">${hang.filter(h=>h.soLuong>0).length}</div></div></div>
      <div class="stat-card"><div class="stat-icon green"><i class="fas fa-warehouse"></i></div><div class="stat-info"><div class="stat-label">Tổng giá trị tồn</div><div class="stat-value">${fmtMoney(tongGiaTri/1000000)}M</div></div></div>
      <div class="stat-card"><div class="stat-icon orange"><i class="fas fa-exclamation-triangle"></i></div><div class="stat-info"><div class="stat-label">Hàng tồn âm</div><div class="stat-value" style="color:var(--danger)">${hang.filter(h=>h.soLuong<0).length}</div></div></div>
    </div>
    <div class="misa-table-wrap"><table class="misa-table">
      <thead><tr><th>Mã hàng</th><th>Tên hàng</th><th>ĐVT</th><th>Kho</th><th class="num">Tồn kho</th><th class="num">Đơn giá BQ</th><th class="num">Giá trị tồn</th></tr></thead>
      <tbody>
        ${hang.length===0?`<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text-muted)">Chưa có dữ liệu</td></tr>`:
          hang.map(h=>`<tr>
            <td style="font-weight:600;color:var(--primary)">${h.ma}</td>
            <td>${h.ten}</td><td>${h.dvt}</td><td>${h.kho}</td>
            <td class="num" style="font-weight:600;color:${h.soLuong<0?'var(--danger)':h.soLuong===0?'var(--text-muted)':'var(--success)'}">${fmtMoney(h.soLuong)}</td>
            <td class="num">${fmtMoney(h.donGiaBQ)}</td>
            <td class="num" style="font-weight:600">${h.soLuong>0?fmtMoney(h.soLuong*h.donGiaBQ):'—'}</td>
          </tr>`).join('')}
        <tr style="background:var(--bg);font-weight:700">
          <td colspan="6" style="text-align:right;padding:10px">Tổng giá trị tồn kho:</td>
          <td class="num" style="font-size:15px;color:var(--primary)">${fmtMoney(tongGiaTri)}</td>
        </tr>
      </tbody>
    </table></div>`;
  }

  function bcChiTiet(hang) {
    // Gộp tất cả chứng từ theo thứ tự thời gian cho từng mặt hàng
    const allChungTu = [
      ...getPhieuNhap().map(p=>p.hangHoa.map(h=>({...h,soPhieu:p.id,ngay:p.ngay,loai:'Nhập',loaiPhieu:LOAI_NHAP[p.loai]||p.loai}))).flat(),
      ...getPhieuXuat().map(p=>p.hangHoa.map(h=>({...h,soPhieu:p.id,ngay:p.ngay,loai:'Xuất',loaiPhieu:LOAI_XUAT[p.loai]||p.loai}))).flat(),
    ];
    return `<div class="misa-table-wrap"><table class="misa-table">
      <thead><tr><th>Ngày</th><th>Số phiếu</th><th>Loại</th><th>Mã hàng</th><th>Tên hàng</th><th>Kho</th><th class="num">SL nhập</th><th class="num">SL xuất</th><th class="num">Đơn giá</th><th class="num">Giá trị</th></tr></thead>
      <tbody>
        ${allChungTu.length===0?`<tr><td colspan="10" style="text-align:center;padding:40px;color:var(--text-muted)">Chưa có dữ liệu</td></tr>`:
          allChungTu.map(h=>`<tr>
            <td>${h.ngay}</td>
            <td style="font-weight:600;color:var(--primary)">${h.soPhieu}</td>
            <td><span class="status-tag ${h.loai==='Nhập'?'st-done':'st-cancel'}">${h.loaiPhieu}</span></td>
            <td style="font-weight:600">${h.ma}</td><td>${h.ten}</td><td>${h.kho}</td>
            <td class="num" style="color:var(--success)">${h.loai==='Nhập'?fmtMoney(h.soLuong):'—'}</td>
            <td class="num" style="color:var(--danger)">${h.loai==='Xuất'?fmtMoney(h.soLuong):'—'}</td>
            <td class="num">${fmtMoney(h.donGia||h.donGiaBQ||0)}</td>
            <td class="num" style="font-weight:600">${fmtMoney(h.soLuong*(h.donGia||h.donGiaBQ||0))}</td>
          </tr>`).join('')}
      </tbody>
    </table></div>`;
  }

  // ============================================================
  // HELPERS
  // ============================================================
  function nextId(prefix, arr) {
    const nums = arr.map(x=>parseInt(x.id.replace(prefix,''))||0);
    const max  = nums.length ? Math.max(...nums) : 0;
    return prefix + String(max + 1).padStart(5, '0');
  }

  // ============================================================
  // PUBLIC API
  // ============================================================
  return {
    render, tab, rerender,
    // Nhập
    openNhap, saveNhap, delNhap, addHH_nhap, delHH_nhap, calcNhap,
    // Xuất
    openXuat, saveXuat, delXuat, addHH_xuat, delHH_xuat, calcXuat, updateBQ,
    // Kiểm kê
    openKK, saveKK, xacNhanKK, calcKK,
    // Báo cáo
    showBC,
    // Dùng từ bên ngoài (purchase.js, sales.js gọi)
    nhapTuMuaHang,
    xuatTuBanHang,
    tinhTonKho,
  };
})();

function renderWarehouse() {
  document.getElementById('pageContent').innerHTML = WarehouseModule.render();
}

// ============================================================
// CSS — copy vào cuối file css/style.css hoặc css/purchase.css
// ============================================================
/*
.wh-wrap { display:flex; flex-direction:column; height:100%; }
.wh-tabs { display:flex; gap:2px; padding:10px 20px 0; background:#fff; border-bottom:2px solid var(--border); }
.wh-tab { padding:9px 22px; font-size:13.5px; font-weight:500; cursor:pointer; border:none; background:transparent; color:var(--text-muted); border-bottom:2px solid transparent; margin-bottom:-2px; border-radius:4px 4px 0 0; transition:all .15s; display:flex; align-items:center; gap:8px; }
.wh-tab:hover { color:var(--primary); background:#f0f5ff; }
.wh-tab.active { color:var(--primary); border-bottom-color:var(--primary); background:#f0f5ff; }
.wh-list { padding:16px 20px; }
.wh-toolbar { display:flex; align-items:center; gap:10px; margin-bottom:14px; flex-wrap:wrap; }
.wh-form { display:flex; flex-direction:column; background:var(--bg-light); min-height:calc(100vh - 150px); }
.wh-form-header { display:flex; align-items:center; gap:12px; background:#fff; padding:12px 18px; border-bottom:1px solid var(--border); }
.wh-form-title { font-size:15px; font-weight:600; color:var(--text); }
.wh-bq-note { font-size:12px; color:var(--primary); background:var(--primary-light); padding:4px 10px; border-radius:4px; margin-left:auto; }
.wh-form-body { flex:1; padding:14px 18px; overflow-y:auto; }
.wh-form-footer { display:flex; align-items:center; justify-content:flex-end; gap:8px; background:#fff; padding:10px 18px; border-top:1px solid var(--border); }
.kk-note { background:#fff8e1; border:1px solid #ffe082; border-radius:6px; padding:9px 14px; font-size:13px; color:#7a5800; margin-bottom:12px; }
.wh-bc-tabs { display:flex; gap:4px; margin-bottom:14px; }
.wh-bc-tab { padding:7px 18px; border:1.5px solid var(--border); border-radius:6px; font-size:13px; cursor:pointer; background:#fff; color:var(--text-muted); transition:all .15s; }
.wh-bc-tab.active { background:var(--primary); color:#fff; border-color:var(--primary); }
*/
