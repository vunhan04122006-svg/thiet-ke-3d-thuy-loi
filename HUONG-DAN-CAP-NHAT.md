# 3D THỦY LỢI — Website hoàn chỉnh — Quản trị V4 — thành viên và SEO

Đây là toàn bộ dự án website đã hợp nhất từ phiên bản Pinegrow mới nhất từ các file đã lưu trong Pinegrow ngày 27/12/2026. Trang chủ, CSS, ảnh, file miễn phí, trang dịch vụ, giỏ hàng, báo giá và các trang không thuộc phần nâng cấp đã được giữ lại. Không phải gói file vá; bạn có thể mở trực tiếp toàn bộ thư mục mới.

## A. Sử dụng bản đã hợp nhất

1. Lưu tất cả thay đổi trên Pinegrow hiện tại; giữ nguyên thư mục cũ để sao lưu.
2. Giải nén ZIP thành một thư mục mới; bên trong có public, functions, scripts, supabase. Mở thư mục đó với File > Open Project trong Pinegrow (đóng dự án cũ trước khi mở, sau khi lưu).
3. Trang chủ nằm ở public/index.html; quản trị ở public/quan-tri.html; tài khoản ở public/tai-khoan.html.
4. Để chạy thử trực tiếp trên máy, mở Terminal tại thư mục đã giải nén, chạy node scripts/serve.mjs. Mở http://127.0.0.1:8765/tai-khoan.html. Nếu cổng đã dùng, đặt PORT khác.
5. Không chạy scripts/build.mjs vì trình dựng cũ có thể ghi đè giao diện đã chỉnh bằng Pinegrow.
6. Khi bạn cập nhật thêm thiết kế trên thư mục cũ sau thời điểm sao chép, cần đồng bộ các thay đổi đó sang bản mới trước khi đưa lên GitHub. Không thay thế hoặc xóa dự án cũ nếu chưa đối chiếu.

## B. Thử hai vai trò — không cần kết nối dữ liệu

Tài khoản > Khách hàng > Tiếp tục với vai trò khách hàng. Gửi yêu cầu báo giá với thông tin giả, hoặc thêm file trả phí vào giỏ và gửi yêu cầu mua (không thanh toán). Trong tài khoản, xem mã yêu cầu, đơn hàng và trạng thái.

Đăng xuất trong cùng tab. Chọn Quản trị viên > Tiếp tục với vai trò quản trị viên. Mở Yêu cầu dịch vụ > Xử lý. Làm từng bước theo quy trình V5 tại mục H bên dưới. Mục Đơn mua file cho phép duyệt/hủy đơn thử. Đăng xuất rồi đăng nhập vai trò khách hàng để theo dõi kết quả. Demo sử dụng sessionStorage trong cùng phiên/tab; không nhập dữ liệu cá nhân thật, không có thanh toán thật và không cấp file trả phí thật. Dữ liệu demo không đồng bộ giữa thiết bị.

### Viết bài SEO — không cần sửa code

1. Trong quản trị, chọn Bài viết > + Tạo bài viết.
2. Nhập tiêu đề và viết/dán nội dung vào khung soạn thảo. Bôi đen nội dung, chọn H2/H3, in đậm, in nghiêng, danh sách hoặc liên kết nội bộ như một trình soạn thảo văn bản.
3. Chọn chuyên mục Tin tức hoặc Kiến thức 3D, tải ảnh đại diện (hoặc chọn ảnh sẵn có).
4. Tiêu đề SEO, đường dẫn, mô tả Google, tóm tắt và ALT tự sinh từ nội dung. Mở Tùy chỉnh SEO nếu muốn thay đổi. Bạn vẫn cần viết nội dung hữu ích, đặt tiêu đề chính xác và chọn ảnh phù hợp; SEO tự động không bảo đảm xếp hạng.
5. Chọn Xem trước, Lưu nháp hoặc Xuất bản. Sau đó mở danh sách để tìm, lọc và chỉnh sửa bài.

### Đăng sản phẩm file 3D

1. Chọn Sản phẩm > + Thêm sản phẩm.
2. Nhập tên, danh mục, định dạng và mô tả. Chọn miễn phí hoặc trả phí rồi nhập giá nếu có.
3. Tải ảnh sản phẩm hoặc chọn ảnh sẵn. Với dữ liệu thật, đính kèm file ZIP/STL/OBJ/GLB (tối đa 50 MB); file miễn phí vào kho công khai, file trả phí vào kho riêng tư. Không đính kèm tài liệu khách hàng vào các kho công khai.
4. Nhập giấy phép sử dụng, chọn Lưu & ẩn hoặc Đăng sản phẩm. Sản phẩm đang hiển thị xuất hiện trong kho file. Nếu tải file không thành công, kiểm tra sản phẩm ẩn trước khi đăng lại.
5. Tìm và lọc sản phẩm ở danh sách. Khi chưa kết nối Supabase, file demo miễn phí chỉ chọn được file mẫu có sẵn; sản phẩm trả phí chỉ là mô phỏng. Ảnh tải trong bản demo tối đa 800 KB và chỉ tồn tại trong phiên.

Bản demo chỉ lưu nội dung trong phiên/tab hiện tại; không xuất bản cho người truy cập khác. Khi kết nối dữ liệu thật thành công, quản lý bài và sản phẩm ngay trong trang quản trị, không cần sửa code hoặc commit cho từng bài/sản phẩm.

## C. Kết nối dữ liệu thật (bắt buộc trước khi tiếp nhận khách thật)

Tình trạng bản nguồn: Supabase URL và anon/public key chưa được điền. Không coi chế độ demo là đăng nhập thật.

- Tạo một project Supabase qua tài khoản của bạn. Nếu là project mới, chạy supabase/schema.sql rồi supabase/seed.sql trong SQL Editor. Sau đó chạy supabase/upgrade-v2.sql rồi supabase/upgrade-v3.sql. Nếu đã có database từ bản cũ thì sao lưu và chỉ chạy upgrade-v2.sql sau khi xác nhận cấu trúc tương thích, không chạy lại schema.sql hoặc seed.sql. Nếu upgrade-v2 đã được áp dụng thì chỉ chạy upgrade-v3.sql sau khi sao lưu và kiểm tra cấu trúc. Migration V3 thêm kho file miễn phí và điều kiện bắt buộc file riêng tư trước khi đăng file trả phí.
- Trong Authentication, đặt Site URL là https://thiet-ke-3d-thuy-loi.pages.dev. Thiết lập đúng redirect URL cho /tai-khoan.html và /tai-khoan.html?recover=1; bật xác nhận email và cấu hình email phù hợp.
- Điền supabaseUrl, supabaseAnonKey (chỉ anon hoặc publishable key) trong public/config.js. Giữ ga4Id của bạn. Tuyệt đối không đặt service_role hoặc secret key trong mã nguồn/trình duyệt.
- Đăng ký tài khoản dành cho người quản trị và xác nhận email. Chỉ chủ dự án cấp quyền admin qua Supabase SQL Editor, thay email ví dụ bên dưới bằng email đã xác thực của bạn:
  update public.profiles set role='admin' where id=(select id from auth.users where email='email-quan-tri@example.com');
  Đăng xuất rồi đăng nhập bằng lựa chọn Quản trị viên. Khách hàng tự đăng ký nhận vai trò member, không được tự cấp quyền quản trị.
- Tài khoản khách thật chỉ đọc yêu cầu/đơn của chính mình; quyền admin được kiểm tra phía cơ sở dữ liệu. Chạy kiểm thử trên 2 tài khoản khách ở 2 trình duyệt + 1 admin trước khi mở hoạt động: khách A không thấy đơn khách B, khách không vào trang quản trị hoặc sửa trạng thái, không tải file trả phí khi chưa duyệt.
- Admin xem thông tin liên hệ từ yêu cầu và đơn; không có cổng thanh toán tự động. Chỉ duyệt đơn thật khi đã xác nhận điều kiện và thanh toán thực tế. Kho paid-files phải PRIVATE. Chỉ ảnh bài viết/sản phẩm được phép công khai để trong article-media. Kho free-files cũng là công khai, chỉ dành cho model miễn phí. Không dùng kho ảnh công khai để lưu bản vẽ/tài liệu của khách.
- Không nhận thông tin thật trước khi xác nhận RLS hoạt động đúng, hoàn thiện chống spam/giới hạn tần suất, quy trình sao lưu, hạn lưu dữ liệu, xử lý sự cố và kiểm tra đăng ký/khôi phục mật khẩu. Migration chưa chạy trên một Supabase thật trong lần cập nhật này.

## D. Đưa bản chỉnh sửa lên website Cloudflare đang có

Dùng repository GitHub hiện tại, không cần tạo website mới. Đồng bộ bản mới nhất của dự án vào repository, bao gồm public, functions, scripts, supabase. Commit lên main. Cloudflare Pages tự tạo bản triển khai mới nếu Automatic deployments enabled; kiểm tra dấu tích xanh. Không upload cả file ZIP, không upload thư mục sao lưu, model trả phí, file .env hoặc khóa bí mật. Build output directory vẫn là public và không cần chạy build.

SEO: sáu bài mẫu hiện tại đã có trang HTML riêng và sitemap. Sau khi Supabase và CMS chạy thật: tại Cloudflare Pages Settings, thiết lập SUPABASE_URL, SUPABASE_ANON_KEY (public/publishable key), SITE_ORIGIN (https://thiet-ke-3d-thuy-loi.pages.dev). Deploy lại và xác minh một URL /bai-viet/{slug}/ và /sitemap.xml trả về HTML/XML đúng cho bài đã xuất bản, bài nháp trả 404; sau đó sửa seoRoutes: true trong config.js và deploy. Tính năng Pages Functions chạy với Supabase thật chưa được kiểm thử trong lần này. seoRoutes mặc định false để liên kết bài mới vẫn dùng trang chi tiết thông thường trong giai đoạn kết nối.

## E. Kiểm tra và giới hạn

Đã kiểm tra cú pháp JavaScript, HTTP 200 cho các trang tài khoản, quản trị, bài SEO mẫu và sitemap. Đã thử khách gửi yêu cầu in, admin đổi sang Đang xử lý và phản hồi, khách thấy trạng thái và phản hồi; đã thử gửi yêu cầu mua file và admin thấy đơn pending. Chưa kiểm thử hoàn chỉnh duyệt đơn thực tế, đăng ký tài khoản thật hoặc cơ sở dữ liệu thật. Đây là bản nâng cấp thử nghiệm cho dự án, không phải chứng nhận bảo mật.

## F. Kiểm thử V3

Đã chạy thử trực tiếp trên trình duyệt: tạo bài, tự sinh SEO, lưu nháp, mở lại và xuất bản; bài xuất hiện trong Kiến thức 3D và trang chi tiết; đăng một sản phẩm trả phí mô phỏng, thấy tên và giá tại kho file. Đã kiểm tra giao diện quản trị 1280x720. Dữ liệu kiểm thử chỉ lưu trong phiên riêng đã đóng. Chưa thử tài khoản, RLS, tải file, lưu dữ liệu hoặc thanh toán thật trên Supabase. Bản xuất ZIP không ghi đè thư mục Pinegrow cũ và chưa triển khai lên Cloudflare.


## G. Bổ sung thành viên mẫu và bài SEO thực hành (V4)

- Thành viên: 8 hồ sơ hoàn toàn giả định, có vai trò, trạng thái, ngày tham gia và ghi chú quản trị. Có thể tìm kiếm, lọc, mở hồ sơ và lưu thay đổi trong cùng tab. Những hồ sơ này không tạo tài khoản đăng nhập thật, không được đưa vào cơ sở dữ liệu khách hàng.
- Bài viết: đã có bản nháp “Hướng dẫn chuẩn bị file in 3D đồ án kiến trúc cho sinh viên Thủy Lợi”, ảnh đại diện, H2/H3, ba ảnh nội dung, chú thích, mô tả ALT, liên kết nội bộ, tiêu đề và mô tả SEO. Các ảnh được dùng từ kho ảnh minh họa của website.
- Nhấn H2 hoặc H3 sau khi đặt con trỏ trong đoạn để đổi heading. Chọn + Ảnh để chèn ngay sau đoạn; chọn ảnh từ máy hoặc ảnh đã có, ghi ALT và chú thích. Ảnh trong bài có nút sửa/xóa. Khi ở chế độ thật, chèn ảnh từ máy sẽ tải lên kho ảnh công khai article-media ngay lúc chèn; đừng tải tài liệu cá nhân hoặc bí mật.
- Bài mẫu chưa xuất bản. Bạn có thể vào Bài viết > Chỉnh sửa > Xem trước > Xuất bản khi đã duyệt nội dung. Chế độ demo chỉ lưu bản đã chỉnh trong tab. Với Supabase thật, nếu muốn có bản nháp trên cơ sở dữ liệu, chạy riêng supabase/sample-seo-draft.sql sau upgrade-v2 và upgrade-v3 (không ghi đè bài đã có).
- Đã thử mở 8 thành viên, đổi trạng thái và lưu, chỉnh bài, chèn ảnh sẵn có kèm ALT/chú thích, lưu nháp, mở lại rồi xuất bản trong tab thử riêng; trang chi tiết hiện H1/H2/H3 và ảnh đúng. Chưa kiểm tra tải ảnh lên Supabase thật hoặc đo thứ hạng Google. Bản ZIP vẫn chưa triển khai lên Cloudflare.


## H. Quy trình xử lý yêu cầu dịch vụ (V5)

1. Mở http://127.0.0.1:8769/quan-tri.html, đăng nhập quản trị thử nghiệm và chọn Yêu cầu dịch vụ. Có 5 yêu cầu giả định để thực hành. Chọn YC-2601 > Xử lý để thử toàn bộ quy trình.
2. Bấm Xác nhận tiếp nhận. Sau khi kiểm tra file/thông số, nhập giá báo bằng VNĐ, ngày giao dự kiến và nội dung công việc (vật liệu, kích thước, số lượng, số lần sửa, bàn giao, điều kiện thanh toán), rồi chọn Gửi báo giá.
3. Trong cùng tab, Đăng xuất / đổi vai trò > Khách hàng > Tiếp tục với vai trò khách hàng. Chọn Đồng ý báo giá hoặc Từ chối báo giá và có thể nhập phản hồi. Nếu khách từ chối, quản trị có thể lập báo giá điều chỉnh. Nếu yêu cầu được gửi khi chưa đăng nhập, quản trị phải liên hệ ngoài website để xác nhận, ghi lại căn cứ đồng ý; không tự xác nhận thay khách đã đăng nhập.
4. Quay lại vai trò quản trị viên. Sau khi khách đồng ý và đã thống nhất các điều kiện thực tế, ghi thông báo cho khách và bấm Bắt đầu thực hiện. Khi kiểm tra xong, nhập kết quả và cách nhận rồi bấm Đánh dấu sẵn sàng bàn giao. Chỉ bấm Xác nhận đã bàn giao khi thực sự bàn giao. Khách xem tiến độ và lịch sử trong Tài khoản > Yêu cầu dịch vụ; dùng Làm mới để lấy cập nhật.
5. Các nút phụ cho phép gửi cập nhật, chỉnh lại báo giá đang chờ hoặc hủy yêu cầu ở giai đoạn phù hợp. Các đơn mua file 3D vẫn quản lý riêng trong Đơn mua file.

Cập nhật Supabase: sau khi sao lưu, và sau schema/upgrade-v2/upgrade-v3 đã áp dụng, chạy thêm supabase/upgrade-v5-service-workflow.sql. Migration bổ sung trạng thái và cột báo giá, lịch sử, hai RPC kiểm tra quyền và bước chuyển hợp lệ; khách chỉ được xác nhận báo giá của yêu cầu do chính mình gửi. Kiểm thử thực tế với 2 tài khoản khách và 1 quản trị, gồm từ chối, báo lại, khách A không truy cập B và báo giá cũ không thể xác nhận sau thay đổi. Chưa chạy migration hoặc kiểm thử trên database thật. Chế độ demo không phát email, không thực hiện thanh toán, không đồng bộ qua thiết bị, chỉ lưu trong cùng phiên/tab. Không thu thập thông tin thật khi chưa hoàn thiện hệ thống dữ liệu.

Đã chạy kiểm thử tự động scripts/test-service-workflow.mjs (bao gồm từ chối, báo lại và chặn bước nhảy sai), và thử trực tiếp trên trình duyệt toàn bộ luồng tiếp nhận → báo giá → khách đồng ý → thực hiện → bàn giao → hoàn tất trong phiên thử riêng. Bản sao này giữ các chỉnh sửa giao diện Pinegrow đã lưu tại lúc đồng bộ, song không ghi đè thư mục Pinegrow gốc và chưa triển khai lên Cloudflare. Bản đang chỉnh sửa trong Pinegrow sau thời điểm đó cần đối chiếu trước khi triển khai.
## Giao diện mới và hộp thư chatbot
- Dự án hiện tại dùng cấu hình Supabase trống nên chatbot hoạt động thử nghiệm cục bộ theo cùng origin; không nhập thông tin thật.
- Trang khách: mở nút Chat với chúng tôi, gửi câu hỏi hoặc chọn câu hỏi nhanh.
- Quản trị: đăng nhập vai trò quản trị viên → Hộp thư & chatbot. Chọn hội thoại, trả lời, bật/tắt chatbot, kết thúc/mở lại. Tab Cài đặt chatbot cho phép sửa và thêm từ khóa/câu trả lời.
- Chat thật: cấu hình Supabase bằng URL và anon key, chạy các SQL nâng cấp theo thứ tự đến supabase/upgrade-v6-chat.sql, xác nhận RLS và tài khoản quản trị. Khách cần đăng nhập để gửi hội thoại riêng. Không đưa service_role key vào config.js.
- Không phải chatbot dùng AI sinh văn bản; đây là trợ lý FAQ theo từ khóa, kết hợp tư vấn viên.
- Các thay đổi chưa tự động xuất bản lên Cloudflare.
