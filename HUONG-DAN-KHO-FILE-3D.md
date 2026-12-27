# Kho File 3D — 30 mẫu STL

- `public/kho-file.html`: kho file (6 danh mục; miễn phí/giá hiển thị theo sản phẩm, không chia thành 2 kho).
- `public/index.html`: kho mẫu chọn lọc, liên kết vào danh mục.
- `public/san-pham.html`: chi tiết mẫu; khách có thể tải trực tiếp sáu file miễn phí.
- `public/quan-tri.html`: đăng nhập quản trị viên demo, mục Sản phẩm, có bộ lọc theo danh mục.
- `private-models/`: 24 file STL gốc trả phí (nằm ngoài thư mục xuất bản `public`, gitignore). Tuyệt đối không chuyển file trả phí vào public khi kinh doanh.
- `supabase/catalog-2026-12-27.sql`: tùy chọn nhập danh mục vào Supabase khi vận hành thật, chưa chạy. File trả phí được nhập ẩn cho đến khi upload file riêng tư và bật hiển thị trong quản trị.

Dữ liệu demo giữ các sản phẩm cũ ở trạng thái ẩn, để bảo toàn tham chiếu đơn hàng. Giá tiền là giá tham khảo. Không phát sinh thanh toán thật; trong demo chỉ mô phỏng quản trị đơn hàng trả phí. Các STL đã kiểm tra độ kín lưới nhưng chưa in thử; cần kiểm tra slicer và vật liệu.

Ba file kiến trúc mẫu cũ được chuyển từ public/downloads vào private-models/legacy, không còn được tải công khai. Không chạy scripts/build.mjs vì có thể ghi đè các thiết kế đã chỉnh trong Pinegrow.
