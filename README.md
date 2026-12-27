# Bản nâng cấp 27/12/2026

Xem HUONG-DAN-CAP-NHAT.md trước khi sử dụng. Không chạy scripts/build.mjs để tránh mất các sửa đổi Pinegrow. CSDL thật chưa được kết nối.

# 3D THỦY LỢI — Mã nguồn website

**Kho file mới:** xem [HUONG-DAN-KHO-FILE-3D.md](HUONG-DAN-KHO-FILE-3D.md) để biết cách sử dụng 30 mẫu STL và nhập vào Supabase khi cần. Không đưa `private-models/` lên website.

Bản dựng lại website Wix của nhóm, tập trung vào thiết kế và bàn giao file 3D kỹ thuật số. Giao diện xanh navy – cam, có 18 trang HTML, thư viện file miễn phí/trả phí, dịch vụ doanh nghiệp/sinh viên, báo giá, tin tức, kiến thức, thành viên, bản tin, giỏ hàng và quản trị.

## 1. Chạy thử ngay
- Giải nén ZIP vào một thư mục. Mở thư mục này bằng VS Code.
- Mở Terminal, chạy `node scripts/serve.mjs` (cần Node.js). Vào http://127.0.0.1:8765/.
- Hoặc dùng Live Server của VS Code, mở public/index.html từ Live Server.
- Không cần cài package để chạy giao diện thử nghiệm.
- Chế độ demo: dùng nút tài khoản thử nghiệm; giỏ hàng, đơn thử nghiệm, biểu mẫu và quản trị demo chỉ lưu ở trình duyệt. Không nhập thông tin thật. Tải được 3 mẫu miễn phí thực tế. Không có thanh toán thật.

## 2. Đưa mã nguồn lên GitHub
1. Đăng nhập https://github.com, chọn New repository, tên gợi ý: 3d-thuy-loi.
2. Giải nén **3D-Thuy-Loi-GitHub.zip**. Trong repo chọn Add file > Upload files hoặc upload files khi repo trống.
3. Kéo các thư mục public, scripts, supabase và các file README.md, KIEM-THU.md, .gitignore vào. Commit changes. Không upload cả file ZIP.
4. KHÔNG tải ZIP Private Models hay file mẫu trả phí lên repo công khai. Tệp trả phí phải ở kho riêng tư, không nằm trong public.
5. GitHub dùng để lưu mã nguồn. Để xuất bản website thương mại điện tử, nên dùng Cloudflare Pages; không dùng GitHub Pages để vận hành cửa hàng thực tế.

## 3. Xuất bản bằng Cloudflare Pages
- Đăng nhập Cloudflare Dashboard > Workers & Pages > Create > Pages > Connect to Git.
- Chọn repository vừa tạo, nhánh main.
- Framework preset: None; Build command: để trống; Build output directory: public.
- Deploy; nhận địa chỉ pages.dev. Sau đó mỗi lần sửa và commit, Cloudflare sẽ triển khai lại.
- Mã nguồn HTML đã được dựng sẵn; không cần chạy build khi deploy.
- Tên/tùy chọn giao diện Cloudflare có thể thay đổi. Không cung cấp khóa bí mật khi xuất bản.

## 4. Bật chức năng lưu dữ liệu thật bằng Supabase (chưa kết nối sẵn)
1. Tạo project tại https://supabase.com. SQL Editor: chạy toàn bộ supabase/schema.sql rồi supabase/seed.sql (mỗi file một lần, trong dự án mới). Đây là cấu hình tham khảo cần kiểm tra trong Supabase thực tế trước khi sử dụng thật.
2. Storage > paid-files: bucket phải là Private. Giải nén **3D-Thuy-Loi-Private-Models.zip** riêng, upload 3 file trực tiếp vào bucket: sa-ban-do-thi.glb, thap-van-phong.stl, binh-decor.stl. Không bật Public và không cấp URL tải công khai.
3. Mở public/config.js: nhập supabaseUrl (https://...supabase.co) và supabaseAnonKey (anon/public key, KHÔNG dùng service_role hoặc secret key); nhập email, phone, siteUrl của nhóm. Commit lại.
4. Auth > URL Configuration: đặt Site URL là địa chỉ website đã xuất bản; cấu hình redirect URLs cho địa chỉ xác nhận/đăng nhập hợp lệ. Giữ xác nhận email. Đăng ký tài khoản quản trị qua trang Tài khoản, xác nhận email.
5. Tạo admin đầu tiên từ SQL Editor (thay email ví dụ bằng email đã đăng ký):
   `update public.profiles set role='admin' where id=(select id from auth.users where email='email-nhom@example.com');`
6. Đăng xuất/đăng nhập lại. Vào /quan-tri.html để kiểm tra quyền quản lý. Thêm sản phẩm mới bằng Table Editor và cập nhật file/ảnh; giao diện admin có sửa mục có sẵn và quản trị bài viết.
7. Sau khi khách tạo yêu cầu mua, quản trị xác nhận thủ công. Khách nhận link tải có thời hạn khi đơn được duyệt. Chưa tích hợp API ngân hàng, cổng thanh toán hoặc giao dịch thật. Không đánh dấu đã trả tiền khi chưa kiểm tra thực tế.
8. Kiểm thử RLS bằng ít nhất 2 tài khoản khác nhau: thành viên không đọc được đơn/dữ liệu người khác, không cấp quyền quản trị và không tải được file trước khi được duyệt. Cần bổ sung chống spam, CAPTCHA / giới hạn tần suất ở backend và kiểm tra chính sách dữ liệu trước khi mở công khai. Newsletter chỉ lưu đăng ký; chưa có hệ thống gửi email marketing. Không đưa thông tin khách hàng lên GitHub.

## 5. Kết nối GA4
1. Dùng property GA4 đã tạo của nhóm hoặc tạo mới. Admin > Data streams > Web, đặt website URL theo địa chỉ đã xuất bản. Lấy Measurement ID bắt đầu G- (không phải GTM-).
2. Mở public/config.js, nhập ga4Id: "G-XXXXXXXXXX", commit. Banner xin đồng ý đo lường xuất hiện khi mã hợp lệ.
3. Sau khi deploy, mở website thật, đồng ý đo lường, chuyển trang. Kiểm tra GA4 Realtime/DebugView. Không có dữ liệu nếu bạn chưa triển khai, chưa cấu hình đúng hoặc không đồng ý đo lường.
4. Đã chuẩn bị sự kiện view_item, add_to_cart, remove_from_cart, view_cart, begin_checkout, generate_lead (yêu cầu mua/báo giá/đăng ký bản tin), tlu_file_download (bấm tải file), sign_up, login. Chế độ demo dùng demo_lead cho yêu cầu thử nghiệm; không có purchase do chưa có thanh toán xác thực. Không gửi email/tên khách hàng lên GA4.
5. Báo cáo Acquisition: nguồn, traffic, sessions. Engagement: lượt xem, thời gian tương tác trung bình, tỷ lệ thoát (thêm metric Bounce rate nếu cần). Exploration: tạo funnel view_item → add_to_cart → begin_checkout → generate_lead (lead_type=file_order), hoặc demo_lead nếu kiểm thử demo. Phân tích điểm rời bỏ quy trình đặt mua; chưa phải dữ liệu giao dịch thanh toán.
6. Tổ chức cho người dùng thử thực tế; ghi rõ thời gian, số người, chất lượng mẫu, chế độ demo hay thật. Không tự tạo số liệu.
7. Chụp ảnh cấu hình, Realtime và báo cáo/funnel để nộp bài.

## 6. Chỉnh sửa
- public/index.html: trang chủ; các HTML khác tương ứng trang.
- public/style.css: màu, responsive; public/app.js: logic; public/data.js: dữ liệu demo; public/config.js: cấu hình.
- scripts/build.mjs: mẫu dựng HTML. Chạy node scripts/build.mjs nếu sửa nguồn dựng trang; chú ý lệnh sẽ ghi đè HTML được tạo.
- public/assets: ảnh/video; public/downloads: chỉ chứa file miễn phí.
- supabase/schema.sql + seed.sql: cấu trúc DB và dữ liệu mẫu.
- Giá sản phẩm và ưu đãi là nội dung mẫu để nhóm xác nhận; mô hình phục vụ minh họa/học tập, chưa xác minh điều kiện in. Nhóm nên kiểm tra quyền dùng ảnh/file trước khi kinh doanh. Không mạo nhận website chính thức của trường.
- Mỗi trang có title, description; sau khi chốt domain hãy bổ sung sitemap / canonical, kiểm tra index và tốc độ bằng Search Console.
