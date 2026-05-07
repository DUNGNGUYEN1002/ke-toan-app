// ===== MODULE: DANH MỤC =====
// Mọi dữ liệu đọc/ghi trực tiếp từ AppData — không có rows cứng trong code
// -------------------------------------------------------

var CategoriesModule = (() => {

  // ============================================================
  // CẤU HÌNH MENU
  // ============================================================
  const MENU = [
    {
      title: 'Đối tượng', icon: 'fas fa-users', color: 'blue',
      items: [
        { label: 'Khách hàng',                     key: 'khach-hang' },
        { label: 'Nhà cung cấp',                   key: 'nha-cung-cap' },
        { label: 'Nhân viên',                      key: 'nhan-vien' },
        { label: 'Nhóm khách hàng / nhà cung cấp', key: 'nhom-doi-tuong' },
      ]
    },
    {
      title: 'Vật tư hàng hóa', icon: 'fas fa-boxes', color: 'green',
      items: [
        { label: 'Vật tư hàng hóa',       key: 'hang-hoa' },
        { label: 'Kho',                   key: 'kho' },
        { label: 'Nhóm vật tư, hàng hóa', key: 'nhom-hang' },
        { label: 'Đơn vị tính',           key: 'don-vi-tinh' },
      ]
    },
    {
      title: 'Tài khoản', icon: 'fas fa-list-ol', color: 'purple',
      items: [
        { label: 'Hệ thống tài khoản',  key: 'he-thong-tk' },
        { label: 'Tài khoản ngầm định', key: 'tk-ngam-dinh' },
      ]
    },
    {
      title: 'Chi phí', icon: 'fas fa-tags', color: 'orange',
      items: [
        { label: 'Khoản mục chi phí', key: 'khoan-muc-cp' },
        { label: 'Công trình',        key: 'cong-trinh' },
        { label: 'Loại công trình',   key: 'loai-cong-trinh' },
      ]
    },
    {
      title: 'Ngân hàng', icon: 'fas fa-university', color: 'teal',
      items: [
        { label: 'Ngân hàng',           key: 'ngan-hang' },
        { label: 'Tài khoản ngân hàng', key: 'tk-ngan-hang' },
      ]
    },
    {
      title: 'Tài sản', icon: 'fas fa-building', color: 'red',
      items: [
        { label: 'Loại công cụ dụng cụ', key: 'loai-ccdc' },
        { label: 'Loại tài sản cố định', key: 'loai-tscd' },
      ]
    },
    {
      title: 'Khác', icon: 'fas fa-ellipsis-h', color: 'gray',
      items: [
        { label: 'Điều khoản thanh toán', key: 'dieu-khoan-tt' },
        { label: 'Mục thu / chi',          key: 'muc-thu-chi' },
        { label: 'Loại tiền',              key: 'loai-tien' },
        { label: 'Loại chứng từ',          key: 'loai-chung-tu' },
      ]
    },
  ];

  // ============================================================
  // CẤU HÌNH TỪNG DANH MỤC — chỉ định AppData key, fields, cols
  // _appKey: tên mảng trong AppData
  // _colKeys: các field hiển thị trong bảng (theo thứ tự cols)
  // _colFormat: hàm format giá trị hiển thị (tùy chọn)
  // ============================================================
  const CFG = {
    'hang-hoa': {
      title: 'Vật tư hàng hóa',
      _appKey: 'vatTu',
      cols: ['Mã hàng','Tên hàng','Nhóm','ĐVT','Giá mua','Thuế %'],
      _colKeys: ['ma','ten','nhomHH','dvt','giaMuaGanNhat','thueSuat'],
      fields: [
        {label:'Mã hàng',          key:'ma',               type:'text'},
        {label:'Tên hàng',         key:'ten',              type:'text'},
        {label:'Nhóm hàng',        key:'nhomHH',           type:'text'},
        {label:'Đơn vị tính',      key:'dvt',              type:'text'},
        {label:'Giá mua gần nhất', key:'giaMuaGanNhat',    type:'number'},
        {label:'Thuế suất %',      key:'thueSuat',         type:'select', opts:['0','5','8','10']},
        {label:'TK Kho',           key:'tkKho',            type:'text'},
        {label:'TK Giá vốn',       key:'tkGiaVon',         type:'text'},
        {label:'TK Doanh thu',     key:'tkDoanhThu',       type:'text'},
      ],
    },
    'kho': {
      title: 'Kho',
      _appKey: 'khoVatTu',
      cols: ['Mã kho','Tên kho','TK Kho','Địa chỉ','Thủ kho'],
      _colKeys: ['ma','ten','tkKho','diaChi','thuKho'],
      fields: [
        {label:'Mã kho',    key:'ma',     type:'text'},
        {label:'Tên kho',   key:'ten',    type:'text'},
        {label:'TK Kho',    key:'tkKho',  type:'text'},
        {label:'Địa chỉ',   key:'diaChi', type:'text'},
        {label:'Thủ kho',   key:'thuKho', type:'text'},
      ],
    },
    'nhom-hang': {
      title: 'Nhóm vật tư hàng hóa',
      _appKey: 'nhomHang',
      cols: ['Mã nhóm','Tên nhóm','Mô tả'],
      _colKeys: ['ma','ten','moTa'],
      fields: [
        {label:'Mã nhóm', key:'ma',   type:'text'},
        {label:'Tên nhóm',key:'ten',  type:'text'},
        {label:'Mô tả',   key:'moTa', type:'text'},
      ],
    },
    'don-vi-tinh': {
      title: 'Đơn vị tính',
      _appKey: 'donViTinh',
      cols: ['Mã','Tên đơn vị tính','Mô tả'],
      _colKeys: ['ma','ten','moTa'],
      fields: [
        {label:'Mã',              key:'ma',   type:'text'},
        {label:'Tên đơn vị tính', key:'ten',  type:'text'},
        {label:'Mô tả',           key:'moTa', type:'text'},
      ],
    },
    'nhan-vien': {
      title: 'Nhân viên',
      _appKey: 'nhanVien',
      cols: ['Mã NV','Họ tên','Phòng ban','Chức vụ','Email'],
      _colKeys: ['ma','ten','phongBan','chucVu','email'],
      fields: [
        {label:'Mã nhân viên', key:'ma',       type:'text'},
        {label:'Họ và tên',    key:'ten',      type:'text'},
        {label:'Phòng ban',    key:'phongBan', type:'text'},
        {label:'Chức vụ',      key:'chucVu',   type:'text'},
        {label:'Email',        key:'email',    type:'text'},
      ],
    },
    'nhom-doi-tuong': {
      title: 'Nhóm khách hàng / nhà cung cấp',
      _appKey: 'nhomDoiTuong',
      cols: ['Mã nhóm','Tên nhóm','Loại','Mô tả'],
      _colKeys: ['ma','ten','loai','moTa'],
      fields: [
        {label:'Mã nhóm', key:'ma',   type:'text'},
        {label:'Tên nhóm',key:'ten',  type:'text'},
        {label:'Loại',    key:'loai', type:'select', opts:['Khách hàng','Nhà cung cấp','Cả hai']},
        {label:'Mô tả',   key:'moTa', type:'text'},
      ],
    },
    'ngan-hang': {
      title: 'Ngân hàng',
      _appKey: 'nganHangDM',
      cols: ['Mã','Tên ngân hàng','Viết tắt','Website'],
      _colKeys: ['ma','ten','vietTat','web'],
      fields: [
        {label:'Mã',           key:'ma',      type:'text'},
        {label:'Tên ngân hàng',key:'ten',     type:'text'},
        {label:'Viết tắt',     key:'vietTat', type:'text'},
        {label:'Website',      key:'web',     type:'text'},
      ],
    },
    'tk-ngan-hang': {
      title: 'Tài khoản ngân hàng',
      _appKey: 'bankAccounts',
      cols: ['Mã','Số TK','Ngân hàng','Chi nhánh','TK KT','Loại tiền'],
      _colKeys: ['ma','soTK','nganHang','chiNhanh','tkKT','loaiTien'],
      fields: [
        {label:'Mã',           key:'ma',       type:'text'},
        {label:'Số tài khoản', key:'soTK',     type:'text'},
        {label:'Tên TK',       key:'tenTK',    type:'text'},
        {label:'Ngân hàng',    key:'nganHang', type:'text'},
        {label:'Chi nhánh',    key:'chiNhanh', type:'text'},
        {label:'TK Kế toán',   key:'tkKT',     type:'text'},
        {label:'Loại tiền',    key:'loaiTien', type:'select', opts:['VND','USD','EUR']},
      ],
    },
    'khoan-muc-cp': {
      title: 'Khoản mục chi phí',
      _appKey: 'khoanMucCP',
      cols: ['Mã','Tên khoản mục'],
      _colKeys: ['ma','ten'],
      fields: [
        {label:'Mã',       key:'ma',  type:'text'},
        {label:'Tên KM CP',key:'ten', type:'text'},
      ],
    },
    'cong-trinh': {
      title: 'Công trình',
      _appKey: 'congTrinh',
      cols: ['Mã','Tên công trình','Chủ đầu tư','Trạng thái','Bắt đầu','Kết thúc'],
      _colKeys: ['ma','ten','chuDauTu','tinhTrang','ngayBD','ngayKT'],
      fields: [
        {label:'Mã CT',        key:'ma',        type:'text'},
        {label:'Tên CT',       key:'ten',       type:'text'},
        {label:'Chủ đầu tư',   key:'chuDauTu',  type:'text'},
        {label:'Trạng thái',   key:'tinhTrang', type:'select', opts:['Đang thực hiện','Hoàn thành','Tạm dừng','Hủy']},
        {label:'Ngày bắt đầu', key:'ngayBD',    type:'text'},
        {label:'Ngày kết thúc',key:'ngayKT',    type:'text'},
      ],
    },
    'loai-cong-trinh': {
      title: 'Loại công trình',
      _appKey: 'loaiCongTrinh',
      cols: ['Mã','Tên loại','Mô tả'],
      _colKeys: ['ma','ten','moTa'],
      fields: [
        {label:'Mã',      key:'ma',   type:'text'},
        {label:'Tên loại',key:'ten',  type:'text'},
        {label:'Mô tả',   key:'moTa', type:'text'},
      ],
    },
    'loai-ccdc': {
      title: 'Loại công cụ dụng cụ',
      _appKey: 'loaiCCDC',
      cols: ['Mã','Tên loại CCDC','TK','PP phân bổ','Số kỳ'],
      _colKeys: ['ma','ten','tk','ppPB','soKy'],
      fields: [
        {label:'Mã',            key:'ma',   type:'text'},
        {label:'Tên loại CCDC', key:'ten',  type:'text'},
        {label:'Tài khoản',     key:'tk',   type:'text'},
        {label:'PP phân bổ',    key:'ppPB', type:'select', opts:['Phân bổ 1 lần','Phân bổ nhiều kỳ']},
        {label:'Số kỳ phân bổ', key:'soKy', type:'number'},
      ],
    },
    'loai-tscd': {
      title: 'Loại tài sản cố định',
      _appKey: 'loaiTSCD',
      cols: ['Mã','Tên loại TSCĐ','TK Nguyên giá','TK Hao mòn','Thời gian KH'],
      _colKeys: ['ma','ten','tkNG','tkHM','tgKH'],
      fields: [
        {label:'Mã',            key:'ma',   type:'text'},
        {label:'Tên loại TSCĐ', key:'ten',  type:'text'},
        {label:'TK nguyên giá', key:'tkNG', type:'text'},
        {label:'TK hao mòn',    key:'tkHM', type:'text'},
        {label:'TK KH',         key:'tkKH', type:'text'},
        {label:'Thời gian KH',  key:'tgKH', type:'number'},
        {label:'PP khấu hao',   key:'ppKH', type:'select', opts:['Đường thẳng','Số dư giảm dần']},
      ],
    },
    'dieu-khoan-tt': {
      title: 'Điều khoản thanh toán',
      _appKey: 'dieuKhoanTT',
      cols: ['Mã','Tên điều khoản','Số ngày nợ','Mô tả'],
      _colKeys: ['ma','ten','soNgay','moTa'],
      fields: [
        {label:'Mã',             key:'ma',     type:'text'},
        {label:'Tên điều khoản', key:'ten',    type:'text'},
        {label:'Số ngày được nợ',key:'soNgay', type:'number'},
        {label:'Mô tả',          key:'moTa',   type:'text'},
      ],
    },
    'muc-thu-chi': {
      title: 'Mục thu / Chi',
      _appKey: 'mucThuChi',
      cols: ['Mã','Tên mục','Loại','TK'],
      _colKeys: ['ma','ten','loai','tk'],
      fields: [
        {label:'Mã',       key:'ma',   type:'text'},
        {label:'Tên mục',  key:'ten',  type:'text'},
        {label:'Loại',     key:'loai', type:'select', opts:['Thu','Chi']},
        {label:'Tài khoản',key:'tk',   type:'text'},
        {label:'Mô tả',    key:'moTa', type:'text'},
      ],
    },
    'loai-tien': {
      title: 'Loại tiền',
      _appKey: 'loaiTienDM',
      cols: ['Mã','Tên loại tiền','Ký hiệu','Tỷ giá'],
      _colKeys: ['ma','ten','kyHieu','tyGia'],
      fields: [
        {label:'Mã',           key:'ma',     type:'text'},
        {label:'Tên loại tiền',key:'ten',    type:'text'},
        {label:'Ký hiệu',      key:'kyHieu', type:'text'},
        {label:'Tỷ giá',       key:'tyGia',  type:'number'},
      ],
    },
    'loai-chung-tu': {
      title: 'Loại chứng từ',
      _appKey: 'loaiChungTu',
      cols: ['Mã','Tên loại CT','Ký hiệu','TK'],
      _colKeys: ['ma','ten','kyHieu','tk'],
      fields: [
        {label:'Mã',          key:'ma',     type:'text'},
        {label:'Tên loại CT', key:'ten',    type:'text'},
        {label:'Ký hiệu',     key:'kyHieu', type:'text'},
        {label:'Tài khoản',   key:'tk',     type:'text'},
      ],
    },
    'he-thong-tk': {
      title: 'Hệ thống tài khoản',
      _appKey: 'accounts',
      cols: ['Mã TK','Tên tài khoản','Loại','Số dư'],
      _colKeys: ['code','name','type','balance'],
      _colFormat: {
        type: v => ({'asset':'Tài sản','liability':'Nợ phải trả','equity':'Vốn chủ','revenue':'Doanh thu','expense':'Chi phí'}[v]||v),
        balance: v => fmtMoney(v||0),
      },
      fields: [
        {label:'Mã TK',   key:'code',    type:'text'},
        {label:'Tên TK',  key:'name',    type:'text'},
        {label:'Loại',    key:'type',    type:'select', opts:['asset','liability','equity','revenue','expense']},
        {label:'Số dư',   key:'balance', type:'number'},
      ],
    },
    'tk-ngam-dinh': {
      title: 'Tài khoản ngầm định',
      _appKey: 'tkNgamDinh',
      cols: ['Nghiệp vụ','TK Nợ','TK Có','Mô tả'],
      _colKeys: ['nghiepVu','tkNo','tkCo','moTa'],
      fields: [
        {label:'Nghiệp vụ', key:'nghiepVu', type:'text'},
        {label:'TK Nợ',     key:'tkNo',     type:'text'},
        {label:'TK Có',     key:'tkCo',     type:'text'},
        {label:'Mô tả',     key:'moTa',     type:'text'},
      ],
    },
  };

  // ============================================================
  // HELPER: lấy mảng thật từ AppData (tự tạo nếu chưa có)
  // ============================================================
  function _getArray(key) {
    const cfg = CFG[key];
    if (!cfg) return [];
    if (!AppData[cfg._appKey]) AppData[cfg._appKey] = [];
    return AppData[cfg._appKey];
  }

  let activeKey = null;

  // ============================================================
  // RENDER TRANG CHÍNH
  // ============================================================
  function render() {
    return `<div class="dm-wrap">
      <div class="dm-grid">
        ${MENU.map(group => `
          <div class="dm-group">
            <div class="dm-group-header">
              <i class="${group.icon} dm-group-icon dm-icon-${group.color}"></i>
              <span>${group.title}</span>
            </div>
            <ul class="dm-items">
              ${group.items.map(item => `
                <li class="dm-item" onclick="CategoriesModule.openList('${item.key}')">
                  <i class="fas fa-circle dm-dot"></i>
                  ${item.label}
                </li>`).join('')}
            </ul>
          </div>`).join('')}
      </div>
    </div>`;
  }

  // ============================================================
  // DANH SÁCH
  // ============================================================
  function openList(key) {
    if (key === 'khach-hang' || key === 'nha-cung-cap') {
      if (typeof setPartnerFilter === 'function') {
        _partnerFilter = (key === 'khach-hang') ? 'customer' : 'supplier';
      }
      navigate('partners');
      return;
    }
    if (key === 'he-thong-tk') { navigate('accounts'); return; }

    activeKey = key;
    const cfg = CFG[key];
    if (!cfg) { showToast('Chức năng đang phát triển...', 'info'); return; }

    const rows = _getArray(key);

    document.getElementById('pageContent').innerHTML = `
    <div class="page-inner">
      <div class="dm-list-wrap card">
        <div class="dm-list-header">
          <div style="display:flex;align-items:center;gap:10px">
            <button class="misa-btn-default" onclick="renderCategories()">
              <i class="fas fa-chevron-left"></i> Danh mục
            </button>
            <span class="dm-list-title">${cfg.title}</span>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <div class="misa-search" style="min-width:200px">
              <i class="fas fa-search"></i>
              <input placeholder="Tìm kiếm..." oninput="CategoriesModule.search(this.value,'${key}')"/>
            </div>
            <button class="misa-btn-primary" onclick="CategoriesModule.openForm('${key}',null)">
              <i class="fas fa-plus"></i> Thêm mới
            </button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table" id="dm-table-${key}">
            <thead><tr>
              <th style="width:36px"><input type="checkbox"/></th>
              ${cfg.cols.map(c=>`<th>${c}</th>`).join('')}
              <th style="width:80px">Thao tác</th>
            </tr></thead>
            <tbody>${renderRows(key, rows)}</tbody>
          </table>
        </div>
        <div class="misa-pagination" style="padding:10px 16px">
          <span>Tổng: <b id="dm-count-${key}">${rows.length}</b> bản ghi</span>
        </div>
      </div>
    </div>`;
  }

  function renderRows(key, rows) {
    const cfg = CFG[key];
    const colKeys = cfg._colKeys;
    const colFmt  = cfg._colFormat || {};

    if (!rows || !rows.length) {
      return `<tr><td colspan="${cfg.cols.length+2}" style="text-align:center;padding:40px;color:var(--text-muted)">
        <i class="fas fa-inbox" style="font-size:32px;display:block;margin-bottom:8px;opacity:.3"></i>
        Chưa có dữ liệu</td></tr>`;
    }

    return rows.map((row, i) => {
      const cells = colKeys.map(k => {
        const val = row[k] ?? '';
        const fmt = colFmt[k];
        const display = fmt ? fmt(val) : (typeof val === 'number' ? fmtMoney(val) : val);
        return `<td>${display}</td>`;
      }).join('');
      return `<tr>
        <td><input type="checkbox"/></td>
        ${cells}
        <td>
          <button class="act-btn" onclick="CategoriesModule.openForm('${key}',${i})" title="Sửa">
            <i class="fas fa-edit"></i>
          </button>
          <button class="act-btn" onclick="CloneModule.showMenu(event,'category','${key}',${i})" title="Nhân bản" style="color:#9b59b6">
            <i class="fas fa-copy"></i>
          </button>
          <button class="act-btn danger" onclick="CategoriesModule.deleteRow('${key}',${i})" title="Xóa">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>`;
    }).join('');
  }

  function search(q, key) {
    const rows = _getArray(key);
    const filtered = q
      ? rows.filter(r => Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()))
      : rows;
    const tbody = document.querySelector(`#dm-table-${key} tbody`);
    if (tbody) tbody.innerHTML = renderRows(key, filtered);
    const cnt = document.getElementById(`dm-count-${key}`);
    if (cnt) cnt.textContent = filtered.length;
  }

  // ============================================================
  // FORM THÊM / SỬA
  // ============================================================
  function openForm(key, idx) {
    const cfg = CFG[key];
    const rows = _getArray(key);
    const editRow = (idx !== null && idx >= 0) ? { ...rows[idx] } : {};

    const fields = cfg.fields.map(f => `
      <div class="form-row">
        <label class="form-label">${f.label}</label>
        ${f.type === 'select'
          ? `<select class="form-control" id="dmf-${f.key}">
               ${f.opts.map(o=>`<option ${(editRow[f.key]??'')==o?'selected':''}>${o}</option>`).join('')}
             </select>`
          : `<input class="form-control" type="${f.type==='number'?'number':'text'}"
               id="dmf-${f.key}" value="${editRow[f.key] ?? ''}"
               ${f.type==='number'?'step="any"':''}/>`
        }
      </div>`).join('');

    openModal(`
      <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
        <div class="modal">
          <div class="modal-header">
            <h3>${(idx !== null && idx >= 0) ? 'Chỉnh sửa' : 'Thêm mới'} — ${cfg.title}</h3>
            <button class="modal-close" onclick="closeModal()">×</button>
          </div>
          <div class="modal-body" style="max-height:60vh;overflow-y:auto">${fields}</div>
          <div class="modal-footer">
            <button class="btn btn-light" onclick="closeModal()">Hủy</button>
            <button class="btn btn-primary" onclick="CategoriesModule.saveRow('${key}',${idx})">
              <i class="fas fa-save"></i> Lưu
            </button>
          </div>
        </div>
      </div>`);
  }

  // Lưu vào AppData trực tiếp
  function saveRow(key, idx) {
    const cfg = CFG[key];
    const rows = _getArray(key);

    const row = {};
    cfg.fields.forEach(f => {
      const el = document.getElementById(`dmf-${f.key}`);
      if (!el) return;
      row[f.key] = f.type === 'number' ? (parseFloat(el.value) || 0) : el.value;
    });

    if (idx !== null && idx >= 0) {
      rows[idx] = row;                // cập nhật phần tử đã có trong AppData
    } else {
      rows.push(row);                 // thêm mới vào AppData
    }

    closeModal();
    openList(key);
    showToast('Lưu thành công!', 'success');
  }

  // Xóa khỏi AppData trực tiếp
  function deleteRow(key, idx) {
    if (!confirm('Xóa bản ghi này?')) return;
    _getArray(key).splice(idx, 1);
    openList(key);
    showToast('Đã xóa!', 'success');
  }

  // ============================================================
  // PUBLIC API cho module khác dùng
  // CategoriesModule.getRows('hang-hoa') → AppData.vatTu
  // ============================================================
  function getRows(key)  { return _getArray(key); }
  function _getRows(key) { return _getArray(key); }   // alias cũ

  return { render, openList, openForm, saveRow, deleteRow, search, getRows, _getRows };
})();

function renderCategories() {
  document.getElementById('pageContent').innerHTML =
    `<div class="page-inner">${CategoriesModule.render()}</div>`;
}
