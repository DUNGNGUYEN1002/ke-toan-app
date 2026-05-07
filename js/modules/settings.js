// ===== SETTINGS =====
function renderSettings(){
  document.getElementById('pageContent').innerHTML=`<div class="page-inner">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="card"><div class="card-header"><span class="card-title"><i class="fas fa-building" style="color:var(--primary)"></i> Thông tin doanh nghiệp</span></div><div class="card-body">
        <div class="form-row"><label class="form-label">Tên doanh nghiệp</label><input class="form-control" value="Công ty TNHH ABC" /></div>
        <div class="form-row"><label class="form-label">Mã số thuế</label><input class="form-control" value="0300000001" /></div>
        <div class="form-row"><label class="form-label">Địa chỉ</label><input class="form-control" value="123 Nguyễn Huệ, Q1, TP.HCM" /></div>
        <div class="form-row col-2"><div><label class="form-label">Điện thoại</label><input class="form-control" value="028 3823 1234" /></div><div><label class="form-label">Email</label><input class="form-control" value="info@abc.com.vn" /></div></div>
        <div class="form-row"><label class="form-label">Đại diện pháp luật</label><input class="form-control" value="Nguyễn Văn Giám đốc" /></div>
        <button class="btn btn-primary" style="margin-top:8px" onclick="showToast('Đã lưu thông tin doanh nghiệp!','success')"><i class="fas fa-save"></i> Lưu thay đổi</button>
      </div></div>
      <div class="card"><div class="card-header"><span class="card-title"><i class="fas fa-cog" style="color:var(--primary)"></i> Cấu hình kế toán</span></div><div class="card-body">
        <div class="form-row"><label class="form-label">Chuẩn mực kế toán</label><select class="form-control"><option>Thông tư 200/2014/TT-BTC</option><option>Thông tư 133/2016/TT-BTC</option></select></div>
        <div class="form-row"><label class="form-label">Đơn vị tiền tệ</label><select class="form-control"><option>VND - Việt Nam Đồng</option><option>USD - Đô la Mỹ</option></select></div>
        <div class="form-row"><label class="form-label">Thuế suất VAT mặc định</label><select class="form-control"><option>10%</option><option>8%</option><option>5%</option><option>0%</option></select></div>
        <div class="form-row"><label class="form-label">Phương pháp tính giá xuất kho</label><select class="form-control"><option>Bình quân gia quyền</option><option>FIFO (Nhập trước xuất trước)</option><option>Đích danh</option></select></div>
        <div class="form-row"><label class="form-label">Năm tài chính bắt đầu từ</label><select class="form-control"><option>Tháng 1 (01/01 - 31/12)</option><option>Tháng 4 (01/04 - 31/03)</option></select></div>
        <button class="btn btn-primary" style="margin-top:8px" onclick="showToast('Đã lưu cấu hình kế toán!','success')"><i class="fas fa-save"></i> Lưu cấu hình</button>
      </div></div>
      <div class="card"><div class="card-header"><span class="card-title"><i class="fas fa-user-cog" style="color:var(--primary)"></i> Tài khoản người dùng</span></div><div class="card-body">
        <div class="form-row"><label class="form-label">Tên hiển thị</label><input class="form-control" value="Admin" /></div>
        <div class="form-row"><label class="form-label">Email</label><input class="form-control" value="admin@accpro.vn" /></div>
        <div class="form-row"><label class="form-label">Mật khẩu mới</label><input class="form-control" type="password" placeholder="Để trống nếu không đổi" /></div>
        <div class="form-row"><label class="form-label">Xác nhận mật khẩu</label><input class="form-control" type="password" placeholder="Nhập lại mật khẩu mới" /></div>
        <button class="btn btn-primary" style="margin-top:8px" onclick="showToast('Cập nhật tài khoản thành công!','success')"><i class="fas fa-save"></i> Cập nhật</button>
      </div></div>
      <div class="card"><div class="card-header"><span class="card-title"><i class="fas fa-database" style="color:var(--primary)"></i> Sao lưu & Phục hồi</span></div><div class="card-body">
        <p style="color:var(--text-muted);font-size:13.5px;margin-bottom:16px;line-height:1.7">Sao lưu dữ liệu định kỳ để bảo vệ thông tin kế toán quan trọng của doanh nghiệp.</p>
        <div style="display:flex;flex-direction:column;gap:10px">
          <button class="btn btn-outline" onclick="showToast('Đang xuất dữ liệu...','info')"><i class="fas fa-download"></i> Xuất dữ liệu (JSON)</button>
          <button class="btn btn-outline" onclick="showToast('Chọn file để nhập dữ liệu...','info')"><i class="fas fa-upload"></i> Nhập dữ liệu</button>
          <button class="btn btn-light" onclick="showToast('Đặt lại dữ liệu demo thành công!','success')"><i class="fas fa-undo"></i> Đặt lại dữ liệu demo</button>
        </div>
        <div style="margin-top:16px;padding:12px;background:#f0f8ff;border-radius:8px;border:1px solid #c8d9f5;font-size:13px;color:#1e40af">
          <i class="fas fa-info-circle"></i> <b>Lưu ý:</b> Dữ liệu hiện tại chỉ lưu trong bộ nhớ. Khi tải lại trang, dữ liệu sẽ reset về mặc định.
        </div>
      </div></div>
    </div>
  </div>`;
}
