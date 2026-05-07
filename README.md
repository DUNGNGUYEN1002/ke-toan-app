# 📊 AccPro - Phần mềm Kế toán (TT133)

## 🚀 Cách chạy
Double-click `index.html` hoặc dùng Live Server trong VS Code.

## 🔐 Đăng nhập
- **Username:** `admin`
- **Password:** `123456`

---

## ✨ v27 - Phân hệ MUA HÀNG hoàn chỉnh theo MISA AMIS

### 5 loại chứng từ mua hàng (giống MISA)
| Loại | Mô tả | Prefix |
|------|-------|--------|
| `nhap-kho` | Mua hàng trong nước nhập kho | NK |
| `khong-qua-kho` | Mua hàng trong nước không qua kho (hàng dùng ngay) | MH |
| `nhap-khau-kho` | Mua hàng nhập khẩu nhập kho | NK |
| `nhap-khau-kk` | Mua hàng nhập khẩu không qua kho | MH |
| `dich-vu` | Mua dịch vụ (vận chuyển, hải quan...) | MDV |

### Form layout MISA-style
- **Topbar**: tên CT + dropdown loại + ô tham chiếu PO + tổng tiền nổi bật
- **Payment bar**: radio Chưa/Thanh toán ngay + dropdown phương thức + checkbox "Là chi phí mua hàng" (cho dịch vụ)
- **Header 4-cột**: Mã NCC (🔍) / Tên NCC / Ngày HT-CT / Số phiếu / Diễn giải / NV mua hàng / Điều khoản TT
- **Inner tabs theo loại**:
  - Trong nước: `Hàng tiền` / `Chi phí mua hàng`
  - Nhập khẩu: `Hàng tiền` / `Thuế` / `Phí trước hải quan` / `Phí về kho`
  - Dịch vụ: `Hạch toán`
- **Bảng hàng hóa** đầy đủ cột phù hợp loại CT
- **Summary box** bên phải: Tổng tiền hàng / Thuế NK/TTĐB/BVMT/CBPG / GTGT / CP phân bổ / Giá trị nhập kho / Tổng thanh toán

### ⭐ Phân bổ chi phí mua hàng (Modal phân bổ)
Tính năng quan trọng nhất, MISA-style:
1. Người dùng nhập danh sách CP ở tab **Chi phí mua hàng** (vận chuyển, bốc xếp, lưu kho, …)
2. Bấm nút **Phân bổ chi phí** → mở modal MISA tím
3. Chọn **3 tiêu thức**:
   - **Theo số lượng** — `cpPB(i) = TổngCP × SL(i) / ΣSL`
   - **Theo giá trị** — `cpPB(i) = TổngCP × GiáTrị(i) / ΣGiáTrị`
   - **Tự nhập trọng số** — user gõ trọng số riêng từng dòng
4. Modal tự distribute, dòng cuối cộng phần lẻ làm tròn để đảm bảo tổng = 100%
5. Bấm **Áp dụng** → CP phân bổ đẩy vào field `cpPhanBo` của từng hàng
6. **Giá trị nhập kho** được tính lại: `GTNK = Thành tiền + Thuế NK + TTĐB + BVMT + CBPG + CP phân bổ`

### 📐 Logic tính toán chuẩn TT133

**Mua hàng trong nước:**
- `Thành tiền = SL × Đơn giá`
- `Tiền thuế = Thành tiền × %thuế / 100`
- `Tổng TT = Σ Thành tiền + Σ Tiền thuế`

**Mua hàng nhập khẩu:**
- `Thành tiền NT = SL × Đơn giá NT`
- `Thành tiền VND = Thành tiền NT × Tỷ giá`
- `Thuế NK = ΣThành tiền VND × %NK`
- `Thuế TTĐB / BVMT / CBPG` — tương tự, trên giá CIF
- `Thuế GTGT hàng NK = (ΣTT VND + Thuế NK + TTĐB + BVMT + CBPG) × %GTGT` ← chuẩn TT133
- Phân bổ thuế NK / TTĐB / BVMT / CBPG / GTGT về **từng dòng** theo tỷ trọng giá trị
- `Giá trị nhập kho = TT VND + thuế NK + TTĐB + BVMT + CBPG + CP phân bổ`

### 🔍 Picker đa dụng (8 loại danh mục)
Mỗi nút 🔍 mở popup MISA với search:
1. **Nhà cung cấp** — auto-fill mã, tên, MST, địa chỉ
2. **Nhân viên mua hàng**
3. **Vật tư hàng hóa** — auto-fill ĐVT, đơn giá gần nhất, TK kho/giá vốn, %thuế suất
4. **Kho** — auto-fill TK kho
5. **Công trình**
6. **Đơn đặt hàng** — gộp từ DMH có PO
7. **Khoản mục chi phí** — 24 KMCP TT133
8. **Đối tượng** (KH/NCC) — cho dòng dịch vụ

### 📦 Dịch vụ là CP mua hàng
- Trong CT dịch vụ, tích checkbox **"Là chi phí mua hàng"**
- Khi lưu → tự động đẩy sang `AppData.serviceCosts` để các CT mua hàng khác có thể kéo về phân bổ
- Dùng cho: phí vận chuyển, hải quan, dịch vụ kiểm định...

### 🔗 Đồng bộ với phân hệ khác
- Khi lưu CT có **Thanh toán = "Chưa thanh toán"** → tự cập nhật `partner.payable` (công nợ phải trả)
- Phiếu chi ngân hàng có thể tham chiếu đến PO của CT này (qua picker Đơn đặt hàng)
- DMH sau khi cất → có nút **"Lập chứng từ mua hàng"** tự dựng NK từ DMH

### 💾 Schema lưu trữ trong `data.js`
- `AppData.purchases[]` — Đơn mua hàng (DMH)
- `AppData.purchaseVouchers[]` — Chứng từ mua hàng (NK/MH/MDV)
- `AppData.serviceCosts[]` — Dịch vụ đánh dấu là CP mua hàng
- `AppData.vatTu[]` — 10 vật tư mẫu (NYLON, vải, thành phẩm, VPP, CCDC, dịch vụ)
- `AppData.khoVatTu[]` — 5 kho mẫu
- `AppData.nhanVien[]` / `kheUocVay[]` / `congTrinh[]` — bổ sung từ v26

### 🧪 Test đã chạy (chuẩn xác đến đồng)
✅ Phân bổ theo giá trị: 10M+8M=18M, CP 2M → row1: 1,111,111 / row2: 888,889 (tổng đúng 2M)  
✅ Phân bổ theo số lượng: SL 30/70 → CP 1M phân bổ 300,000 / 700,000  
✅ Nhập khẩu USD: 1500 USD × 25,500 = 38,250,000 VND  
✅ Thuế NK 5% = 1,912,500  
✅ Thuế GTGT 10% trên (giá + NK) = 4,016,250 (chuẩn TT133)  
✅ Giá trị nhập kho = 40,162,500  

---

## ✨ v26 - Form Phiếu thu/chi NGÂN HÀNG nâng cấp giao diện MISA

### Layout 3 cột giống MISA AMIS
- **Cột trái:** Mã đối tượng (kèm nút 🔍) / Người nộp/nhận / Nhân viên / Lý do
- **Cột giữa:** Tên đối tượng / Địa chỉ / Kèm theo + chứng từ gốc / Số UNC-GBC
- **Cột phải:** Ngày hạch toán / Ngày phiếu / Số phiếu / **Tổng tiền hiển thị lớn** + Loại tiền (VND/USD/EUR/...)

### Hàng riêng cho TK ngân hàng
Nổi bật bằng nền vàng, hiển thị **Số dư hiện tại** của TK đó realtime.

### Bảng hạch toán đầy đủ MISA - 13 cột
Mỗi dòng định khoản theo dõi 4 chiều:
| # | Diễn giải | TK Nợ | TK Có | Số tiền | **Nghiệp vụ** | **Đối tượng** 🔍 | Tên đối tượng | **Khế ước đi vay** 🔍 | **Khoản mục CP** 🔍 | **Công trình** 🔍 | **Đơn đặt hàng** 🔍 |

- TK Nợ/Có có **autocomplete** từ datalist toàn bộ hệ thống TK TT133
- Số tiền nhập kiểu chuỗi có **dấu chấm phân cách hàng nghìn** (1.500.000) — auto parse khi blur
- Mỗi cột master-data có nút **🔍** mở popup chọn từ danh mục có ô search

### Picker đa dụng
Modal popup full-featured với:
- Ô tìm kiếm (gõ mã, tên, MST đều khớp)
- Bảng 4 cột: Mã / Tên / Thông tin / Khác
- Click 1 dòng để chọn → auto-fill về form

Hỗ trợ 5 loại danh mục:
- **Đối tượng**: KH / NCC / NV (tự lọc theo nghiệp vụ)
- **Khế ước đi vay**: hiện số HĐ, NH, số vay, đã trả, lãi suất, hạn → khi chọn auto set TK 341
- **Khoản mục CP**: 24 khoản mục theo TT133
- **Công trình**: 4 công trình mẫu (chủ đầu tư, ngày BĐ-KT, tình trạng)
- **Đơn đặt hàng**: gộp PO bán hàng + DMH mua hàng

### Nút lưu kiểu MISA
- **Hủy** — đóng không lưu
- **Cất và Thêm** — lưu phiếu hiện tại rồi mở phiếu mới cùng nghiệp vụ
- **Cất** — lưu và đóng

### Logic kế toán mở rộng
- Mỗi dòng hạch toán lưu đủ 4 chiều: `doiTuong` / `kheUocVay` / `congTrinh` / `donDatHang` / `khoanMucCP`
- Sau này khi xem báo cáo công nợ: filter theo từng PO/khế ước/khách hàng/công trình đều OK
- Khi chọn khế ước vay: TK Có/Nợ tự đặt thành 341 (ngắn hạn) hoặc TK quy định trong khế ước

---

## 💡 MST mẫu để test tra cứu
- `0300100001` → Công ty CP XYZ
- `0301683166` → Thảm Minh Quang
- `0506070809` → Thiết bị VP Hà Nội
- Hoặc bất kỳ MST 10 số nào khác → trả về dữ liệu demo

## 📁 Cấu trúc
```
KTNB/
├── index.html
├── css/
│   ├── style.css
│   ├── purchase.css        ← +160 dòng (MISA form, alloc modal, picker)
│   ├── banking.css
│   └── categories.css
├── js/
│   ├── data.js             ← +vatTu, khoVatTu, purchaseVouchers, serviceCosts
│   ├── utils.js
│   ├── app.js
│   └── modules/
│       ├── purchase.js     ← REFACTOR LỚN: 462 → 2.000 dòng đầy đủ MISA
│       ├── banking.js      ← v26 MISA-style
│       ├── cash.js
│       └── ... (các module khác)
└── README.md
```

### Layout 3 cột giống MISA AMIS
- **Cột trái:** Mã đối tượng (kèm nút 🔍) / Người nộp/nhận / Nhân viên / Lý do
- **Cột giữa:** Tên đối tượng / Địa chỉ / Kèm theo + chứng từ gốc / Số UNC-GBC
- **Cột phải:** Ngày hạch toán / Ngày phiếu / Số phiếu / **Tổng tiền hiển thị lớn** + Loại tiền (VND/USD/EUR/...)

### Hàng riêng cho TK ngân hàng
Nổi bật bằng nền vàng, hiển thị **Số dư hiện tại** của TK đó realtime.

### Bảng hạch toán đầy đủ MISA - 13 cột
Mỗi dòng định khoản theo dõi 4 chiều:
| # | Diễn giải | TK Nợ | TK Có | Số tiền | **Nghiệp vụ** | **Đối tượng** 🔍 | Tên đối tượng | **Khế ước đi vay** 🔍 | **Khoản mục CP** 🔍 | **Công trình** 🔍 | **Đơn đặt hàng** 🔍 |

- TK Nợ/Có có **autocomplete** từ datalist toàn bộ hệ thống TK TT133
- Số tiền nhập kiểu chuỗi có **dấu chấm phân cách hàng nghìn** (1.500.000) — auto parse khi blur
- Mỗi cột master-data có nút **🔍** mở popup chọn từ danh mục có ô search

### Picker đa dụng
Modal popup full-featured với:
- Ô tìm kiếm (gõ mã, tên, MST đều khớp)
- Bảng 4 cột: Mã / Tên / Thông tin / Khác
- Click 1 dòng để chọn → auto-fill về form

Hỗ trợ 5 loại danh mục:
- **Đối tượng**: KH / NCC / NV (tự lọc theo nghiệp vụ)
- **Khế ước đi vay**: hiện số HĐ, NH, số vay, đã trả, lãi suất, hạn → khi chọn auto set TK 341
- **Khoản mục CP**: 24 khoản mục theo TT133
- **Công trình**: 4 công trình mẫu (chủ đầu tư, ngày BĐ-KT, tình trạng)
- **Đơn đặt hàng**: gộp PO bán hàng + DMH mua hàng

### Nút lưu kiểu MISA
- **Hủy** — đóng không lưu
- **Cất và Thêm** — lưu phiếu hiện tại rồi mở phiếu mới cùng nghiệp vụ
- **Cất** — lưu và đóng

### Logic kế toán mở rộng
- Mỗi dòng hạch toán lưu đủ 4 chiều: `doiTuong` / `kheUocVay` / `congTrinh` / `donDatHang` / `khoanMucCP`
- Sau này khi xem báo cáo công nợ: filter theo từng PO/khế ước/khách hàng/công trình đều OK
- Khi chọn khế ước vay: TK Có/Nợ tự đặt thành 341 (ngắn hạn) hoặc TK quy định trong khế ước

### Danh mục mới trong `data.js`
- `AppData.nhanVien` — 5 NV mẫu (mã NV, tên, chức vụ, phòng ban, email)
- `AppData.kheUocVay` — 3 khế ước (số HĐ, NH, số tiền vay, đã trả, lãi suất, kỳ hạn, mục đích)
- `AppData.congTrinh` — 4 công trình (mã, tên, chủ đầu tư, ngày BĐ-KT, tình trạng)
- `AppData.purchases` — 2 đơn mua hàng có PO (DMH00015 với PO.26040, DMH00014 với PO.26035)

---

## ✨ Các thay đổi cũ

### 1. Sidebar gọn lại
Mục **Kế toán**: bỏ "Sổ cái" và "Hệ thống TK" (vì đã có trong Báo cáo / Danh mục).
Mục **Đối tác**: gộp Khách hàng + Nhà cung cấp thành 1 trang **"Khách hàng / NCC"**.
Mục **Báo cáo**: thêm Sổ cái.

### 2. Hệ thống tài khoản đầy đủ TT133/2016/TT-BTC
- 70+ tài khoản theo Thông tư 133 (DN nhỏ và vừa)
- Cấp 1 → cấp 2 → cấp 3 (VD: 111 → 1111/1112; 333 → 3331 → 33311/33312; 642 → 6421/6422)
- Hiển thị dạng cây, chia theo 9 nhóm Loại 1-9
- Lọc theo loại + tìm kiếm
- Truy cập qua: Sidebar **Hệ thống → Danh mục → Hệ thống tài khoản**

### 3. Form Khách hàng / NCC như ảnh MISA
- Header có **2 radio**: Tổ chức / Cá nhân
- **2 checkbox vai trò**: "Là nhà cung cấp" + "Là khách hàng" (có thể tích cả 2)
- Trường **MST** có nút kính lúp **🔍**: nhập MST → click → tự lấy tên, địa chỉ, SĐT, đại diện PL
- Đầy đủ trường: Mã ĐVQHNS, mã KH, điện thoại, website, địa chỉ, nhóm KH, NV bán hàng, đối tượng nội bộ
- 6 tab: **Thông tin liên hệ / Điều khoản TT / Tài khoản NH / Địa chỉ khác / Ghi chú / Thông tin bổ sung**
- 3 nút: Hủy / **Cất và Thêm** / Cất

### 4. Đối tác vừa là KH vừa là NCC → Bù trừ công nợ
- Tích cả 2 checkbox khi tạo
- Trang KH/NCC có 4 tab lọc: **Tất cả / Khách hàng / Nhà cung cấp / KH + NCC (bù trừ)**
- Hàng có cả 2 vai trò → hiện nút **🔄 Bù trừ**
- Modal bù trừ:
  - Tự tính số tiền `min(Phải thu, Phải trả)`
  - Sinh bút toán **Nợ TK 331 / Có TK 131**
  - Cập nhật cả 2 chiều phải thu - phải trả
- Đã có sẵn 1 đối tác mẫu (KL577 - Thiết bị VP Hà Nội) tích cả 2 vai trò

---

## 💡 MST mẫu để test tra cứu
- `0300100001` → Công ty CP XYZ
- `0300200002` → Công ty TNHH DEF
- `0301683166` → Thảm Minh Quang
- `0506070809` → Thiết bị VP Hà Nội
- `0123456789` → ABC Việt Nam
- Hoặc bất kỳ MST 10 số nào khác → trả về dữ liệu demo

## 🔧 Tích hợp API thật
Sửa `lookupTaxCode()` trong `js/utils.js`:
```javascript
async function lookupTaxCode(taxCode){
  const res = await fetch(`https://api.vietqr.io/v2/business/${taxCode}`);
  const data = await res.json();
  return {name:data.data.name, address:data.data.address, phone:'', legalRep:''};
}
```

## 📁 Cấu trúc
```
KTNB/
├── index.html
├── css/
│   ├── style.css
│   ├── purchase.css
│   ├── categories.css
│   └── banking.css         ← + 280 dòng MISA-style cho form NH
├── js/
│   ├── data.js             ← + nhanVien, kheUocVay, congTrinh, purchases
│   ├── utils.js
│   ├── app.js
│   └── modules/
│       ├── dashboard.js
│       ├── transactions.js
│       ├── invoices.js
│       ├── purchase.js
│       ├── warehouse.js
│       ├── ledger.js
│       ├── accounts.js
│       ├── partners.js
│       ├── reports.js
│       ├── settings.js
│       ├── cash.js
│       ├── banking.js      ← REFACTOR LỚN: form MISA-style + 5 picker đa dụng
│       └── categories.js
└── README.md
```
