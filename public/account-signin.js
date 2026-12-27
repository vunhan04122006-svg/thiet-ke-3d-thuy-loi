const userIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>';
const adminIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6v5c0 4.5 2.9 7.8 7.5 10 4.6-2.2 7.5-5.5 7.5-10V6L12 3Z"/><path d="m9 12 2 2 4-4"/></svg>';
const infoIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
export function loginDemoMarkup(admin){
 return '<div class="login-demo-note">'+infoIcon+'<div><strong>Chế độ trải nghiệm</strong>Dùng dữ liệu mô phỏng để kiểm tra chức năng. Không nhập thông tin cá nhân thật.</div></div><button type="button" class="btn primary full" data-demo-login>Tiếp tục với vai trò '+(admin?'quản trị viên':'khách hàng')+' <span aria-hidden="true">→</span></button>';
}
export function loginFrame(admin,form,{preview=false}={}){
 const roleButton=(role,label,ico,selected)=>{
  const cls='account-role'+(selected?' active':'');
  const inner='<span class="role-icon">'+ico+'</span><strong>'+label+'</strong>';
  return preview?'<a class="'+cls+'" href="tai-khoan.html?mode='+role+'" aria-current="'+(selected?'true':'false')+'">'+inner+'</a>':'<button class="'+cls+'" type="button" data-mode="'+role+'" aria-pressed="'+selected+'">'+inner+'</button>';
 };
 return '<div class="login-shell"><aside class="login-visual"><img src="'+encodeURI('Ảnh Hero sa bàn kiến trúc IN 3D THỦY LỢI.avif')+'" alt="Mô hình sa bàn và máy in 3D minh họa"><div class="login-visual-copy"><span class="login-brand"><img src="assets/tlu-brand.svg" alt="">3D THỦY LỢI</span><h2>Quản lý dự án 3D của bạn.</h2><p>Theo dõi yêu cầu thiết kế, báo giá và file mô hình trong cùng một tài khoản.</p><span class="login-visual-caption">Mô hình sa bàn 3D minh họa</span></div></aside><div class="login-content"><div class="login-heading"><h1>Đăng nhập</h1><p>Chọn loại tài khoản để tiếp tục.</p></div><div class="login-switch" aria-label="Chọn loại tài khoản">'+roleButton('member','Khách hàng',userIcon,!admin)+roleButton('admin','Quản trị viên',adminIcon,admin)+'</div><div class="login-context"><strong>'+(admin?'Khu vực quản trị':'Tài khoản khách hàng')+'</strong><p>'+(admin?'Tiếp nhận yêu cầu, xử lý đơn hàng và quản lý website.':'Gửi yêu cầu, đặt mua file 3D và theo dõi tiến độ.')+'</p></div><div class="account-form login-form-area">'+form+'</div><div class="login-foot"><a href="index.html">← Về trang chủ</a><a href="bao-mat.html">Chính sách bảo mật</a></div></div></div>';
}
