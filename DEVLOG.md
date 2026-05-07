# KTNB — Dev Log & Architecture

## Phiên bản hiện tại: v28
## Ngày cập nhật: 07/05/2026

---

## KIẾN TRÚC TỔNG THỂ

### Stack
- Thuần HTML/CSS/JS (không dùng framework)
- Dữ liệu: `AppData` object toàn cục trong `js/data.js`
- Mỗi phân hệ = 1 IIFE module trong `js/modules/`

### Cấu trúc thư mục
```
KTNB_v27/
├── index.html              # Entry point, load tất cả scripts
├── css/
│   ├── style.css           # CSS toàn cục + clone dropdown
│   ├── purchase.css        # CSS mua hàng (+ ghi sổ btn, CPMH, quick-add)
│   ├── purchase-reports.css# CSS báo cáo công nợ
│   └── banking.css / cash.css / warehouse.css / ...
└── js/
    ├── data.js             # AppData + seed data + seedWarehouseFromPurchase()
    ├── app.js              # navigate(), pageInfo routes
    └── modules/
        ├── clone.js            # CloneModule — nhân bản toàn phân hệ
        ├── purchase.js         # PurchaseModule — mua hàng
        ├── purchase-reports.js # PurchaseReportModule — báo cáo CN
        ├── categories.js       # CategoriesModule — danh mục
        ├── warehouse.js        # WarehouseModule — kho
        ├── banking.js          # BankModule
        ├── cash.js             # CashModule
        ├── sales.js            # bán hàng
        ├── partners.js         # đối tượng KH/NCC
        └── ...
```

---

## AppData — CÁC KEY QUAN TRỌNG

```js
AppData = {
  // Đối tượng
  partners: [],           // KH + NCC (isCustomer, isSupplier)
  nhanVien: [],           // {ma, ten, phongBan, chucVu, email}

  // Hàng hóa
  vatTu: [],              // {ma, ten, dvt, tkKho, giaMuaGanNhat, thueSuat, ...}
  khoVatTu: [],           // {ma, ten, tkKho, diaChi, thuKho}
  nhomHang: [],           // {ma, ten, moTa}
  donViTinh: [],          // {ma, ten, moTa}

  // Mua hàng
  purchases: [],          // Đơn mua hàng (DMH)
  purchaseVouchers: [],   // Chứng từ NK {id, loai, ncc, tenNcc, hangHoa[], chiPhiMuaHang[], daGhiSo, thanhToan, paymentDoc}

  // Kho (warehouse module)
  whPhieuNhap: [],        // Phiếu nhập kho {id, ngay, loai, nguonId, hangHoa[]}
  whPhieuXuat: [],        // Phiếu xuất kho
  whPhieuKiemKe: [],      // Phiếu kiểm kê

  // Thu chi / Ngân hàng
  cashVouchers: [],       // Phiếu thu/chi
  bankVouchers: [],       // UNC / báo nợ
  bankAccounts: [],       // Tài khoản ngân hàng

  // Danh mục bổ sung (thêm vào cuối data.js)
  khoanMucCP: [],         // {ma, ten} — khoản mục chi phí
  congTrinh: [],          // công trình
  nganHangDM: [],         // danh mục ngân hàng
  dieuKhoanTT: [],        // {ma, ten, soNgay}
  mucThuChi: [],          // {ma, ten, loai, tk}
  loaiTienDM: [],         // {ma, ten, kyHieu, tyGia}
  loaiChungTu: [],        // {ma, ten, kyHieu, tk}
  loaiCongTrinh: [],      // {ma, ten}
  loaiCCDC: [],           // {ma, ten, tk, ppPB, soKy}
  loaiTSCD: [],           // {ma, ten, tkNG, tkHM, tgKH, ppKH}
  tkNgamDinh: [],         // {nghiepVu, tkNo, tkCo}
  nhomDoiTuong: [],       // {ma, ten, loai}
  nhomHang: [],
  donViTinh: [],
  serviceCosts: [],       // phiếu DV đánh dấu CPMH cho picker chọn CT CP
}
```

---

## MODULE: PURCHASE (js/modules/purchase.js)

### Cấu trúc `_eNK` (chứng từ đang edit)
```js
{
  id, loai, ncc, tenNcc, diaChiNcc,
  ngayCT, ngayHT, soPhieuNhap,
  thanhToan: 'Chưa thanh toán' | 'Thanh toán ngay',
  phuongThuc: 'Tiền mặt' | 'Chuyển khoản' | 'Thẻ',
  paymentDoc: { soChungTu, ngayTT, tkChiTra, tkDoiUng, soTien, ... },
  daGhiSo: false,
  loaiTien, tyGia,
  hangHoa: [{ ma, ten, kho, tkKho, tkCongNo, dvt, soLuong, donGia,
              thanhTien, thueSuat, tienThue, cpPhanBo, giaTriNhapKho }],
  chiPhiMuaHang: [{ _hangKey?, voucherId?, dienGiai, tkNo, tkCo,
                    soTien, ncc, daPhanBo, type }],
  tongTienHang, tongThueGTGT, tongCPMH, tongTT,
}
```

### Luồng CPMH (chi phí mua hàng)
1. Dòng mã `CPMH` trong tab Hàng tiền → `_syncCPMHRows()` tự sync sang tab Chi phí (key: `hang-tien-{rowIdx}`)
2. Nút "Chọn chứng từ CP" → picker `AppData.purchaseVouchers[loai=dich-vu, laChiPhiMuaHang=true]` + `AppData.serviceCosts`
3. "Phân bổ CP" → `openAllocModal()` filter bỏ CPMH, chỉ phân bổ vào hàng hóa thật
4. `giaTriNhapKho` = thanhTien + cpPhanBo (từng dòng)

### Thanh toán ngay
- Chọn "Thanh toán ngay" + phương thức → hiện tab "Phiếu chi" / "Ủy nhiệm chi"
- `_ensurePaymentDoc()` sinh paymentDoc, `_commitPaymentDoc()` lưu vào `AppData.cashVouchers` / `AppData.bankVouchers` khi saveNK

### Ghi sổ
- `toggleGhiSo(id, val)` — từ danh sách
- `ghiSoNK(val)` — từ trong form

### Nhân bản
- Nút 🟣 copy icon → `CloneModule.showMenu(event, 'nk', id)`

---

## MODULE: WAREHOUSE (js/modules/warehouse.js)

### Data source
- `getPhieuNhap()` → `AppData.whPhieuNhap`
- `getPhieuXuat()` → `AppData.whPhieuXuat`
- `getDanhSachKho()` → `AppData.khoVatTu[].ten`
- `getKhoTen(maOrTen)` → map mã kho → tên

### Auto-sync từ mua hàng
- `saveNK()` tự gọi `WarehouseModule.nhapTuMuaHang(voucher)` nếu loại nhập kho
- `nhapTuMuaHang()`: filter bỏ CPMH, dùng `giaTriNhapKho/soLuong` làm donGia
- Seed init: `data.js` tự tạo `whPhieuNhap` từ `purchaseVouchers` khi load

---

## MODULE: CATEGORIES (js/modules/categories.js)

### Cấu trúc
- `CFG[key]._appKey` → tên array trong AppData
- `_getArray(key)` → `AppData[_appKey]` (tự tạo [] nếu chưa có)
- `saveRow()` → ghi thẳng vào AppData
- `getRows(key)` → public API cho module khác dùng

### Key → AppData mapping
```
'hang-hoa'    → vatTu
'kho'         → khoVatTu
'nhan-vien'   → nhanVien
'khoan-muc-cp'→ khoanMucCP
'cong-trinh'  → congTrinh
...
```

---

## MODULE: CLONE (js/modules/clone.js)

### Cách dùng
```js
CloneModule.showMenu(event, type, id, extraIdx?)
// type: 'nk'|'dmh'|'sale-order'|'sale-voucher'|'bank'|'cash'|'wh-nhap'|'wh-xuat'|'partner'|'category'
```

### Logic nhân bản
1. Deep clone object gốc
2. Sinh ID mới: max số cuối + 1
3. Reset: ngày = hôm nay, daGhiSo=false, thanhToan='Chưa thanh toán'
4. Tự mở form để user chỉnh trước khi lưu

---

## MODULE: PURCHASE-REPORTS (js/modules/purchase-reports.js)

### 3 báo cáo
1. **Tổng hợp CN NCC** — `PurchaseReportModule.switchReport('tong-hop')`
2. **Chi tiết CN NCC** — `switchReport('chi-tiet')`
3. **CN theo ĐMH** — `switchReport('theo-dmh')`

### Cảnh báo hạn nợ
- `daysDiff(hanThanhToan)` → dương=còn hạn, âm=quá hạn
- Badge: 🔴 Quá hạn / 🟡 Hôm nay / 🟠 ≤7 ngày / 🟢 OK

### Drill-down
- Click NCC ở tổng hợp → chi tiết của NCC đó
- Click phiếu → mở thẳng `PurchaseModule.openNK(id)`

---

## LỖI ĐÃ XỬ LÝ (ĐỪNG LÀM LẠI)

### Warehouse
- ❌ `phieuNhap` local → ✅ `AppData.whPhieuNhap`
- ❌ DANH_SACH_KHO hardcode → ✅ `getDanhSachKho()` từ AppData.khoVatTu
- ❌ CPMH lọt vào phiếu nhập kho → ✅ filter `ma !== 'CPMH'`
- ❌ `ngay: undefined` → ✅ `ngayCT || ngayHT || ngay || today()`

### Categories
- ❌ `DATA[key].rows` local → ✅ `AppData[_appKey]`
- ❌ `_syncCPMHFromHangTien` dùng `h._idx` không tồn tại → ✅ đã xóa, thay bằng `_syncCPMHRows` dùng `rowIdx`

### Purchase
- ❌ `_filterCTCP` re-render toàn modal → mất focus ô search → ✅ chỉ update tbody
- ❌ Phân bổ CPMH vào chính dòng CPMH → ✅ filter `ma !== 'CPMH'` trong `openAllocModal`
- ❌ `_applyAlloc` dùng index `i` → lệch sau filter → ✅ dùng `r.idx` (origIdx)

---

## CÁCH THÊM TÍNH NĂNG MỚI

### Thêm danh mục mới
1. Thêm `AppData.tenMoi = []` vào cuối `data.js`
2. Thêm entry vào `CFG` trong `categories.js` với `_appKey: 'tenMoi'`
3. Thêm vào `MENU` array trong `categories.js`

### Thêm báo cáo mới
- Thêm vào `PurchaseReportModule` trong `purchase-reports.js`
- Thêm route vào `app.js`

### Thêm nhân bản cho phân hệ mới
1. Thêm hàm `cloneXxx(id)` vào `clone.js`
2. Thêm case vào `_menuItems()` và `_run()`
3. Thêm nút `CloneModule.showMenu(event,'xxx',id)` vào list row

---

## SCRIPT LOAD ORDER (index.html)
```html
data.js → clone.js → purchase.js → purchase-reports.js → 
categories.js → warehouse.js → banking.js → cash.js → 
sales.js → partners.js → ... → app.js
```
