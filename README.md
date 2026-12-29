# Love Cooking

**Dùng thử:** https://sher30-rgb.github.io/bep-dai/

App lên thực đơn món Đài Loan và các nước cho gia đình: gợi ý bữa trưa và bữa tối, công thức, giỏ đi chợ tính bằng NT$ sửa giá được tại chỗ, sổ chi tiêu theo tháng, nhật ký món đã nấu, tài khoản, kết bạn và gửi ảnh món vừa nấu cho bạn bè. Có tiếng Việt, tiếng Hoa phồn thể và tiếng Anh.

Web tĩnh thuần HTML, CSS, JavaScript. Không cần build. Tài khoản, bạn bè và ảnh chạy trên Supabase của bạn. Chưa nối Supabase thì app vẫn chạy, nhưng dữ liệu chỉ nằm trên từng máy.

## Đưa lên GitHub Pages

1. Giải nén file zip trước. GitHub không tự giải nén.
2. Trên GitHub, bấm **New repository**, đặt tên, ví dụ `bep-dai`, chọn **Public**, rồi **Create repository**.
3. Bấm **uploading an existing file**, chọn tất cả file đã giải nén (không có thư mục con), rồi **Commit changes**.
4. Vào **Settings → Pages**. Ở **Source** chọn **Deploy from a branch**, ở **Branch** chọn `main` và `/ (root)`, bấm **Save**.
5. Đợi vài phút rồi mở `https://<tên-tài-khoản>.github.io/bep-dai/`.

Chạy thử trên máy: mở thẳng `index.html` bằng trình duyệt.

## Nối Supabase để có tài khoản và bạn bè

Làm một lần. Tên nút trên trang Supabase có thể đổi theo thời gian.

1. Tạo tài khoản ở `supabase.com`, rồi tạo một project mới. Giữ mật khẩu cơ sở dữ liệu cho riêng bạn.
2. Mở **SQL Editor**, dán toàn bộ file `supabase.sql`, bấm **Run**.
3. Mở **Authentication**, phần cài đặt đăng nhập bằng email, tắt **Confirm email**. Máy gửi thư có sẵn của Supabase chỉ gửi được cho thành viên project, nên để bật thì người khác không đăng ký được.
4. Ở **Authentication → URL Configuration**, đặt **Site URL** là địa chỉ GitHub Pages của bạn, và thêm địa chỉ đó vào **Redirect URLs**.
5. Lấy **Project URL** và **Publishable key** (`sb_publishable_...`), dán vào `cau-hinh.js`, rồi đưa file đó lên GitHub.

Khóa publishable để công khai được, vì luật trong `supabase.sql` chặn từng người chỉ xem được phần của mình. **Không bao giờ** đưa khóa `sb_secret_`, `service_role` hay mật khẩu cơ sở dữ liệu lên GitHub hoặc gửi cho ai.

## Trước khi mở cho người lạ

1. **Thông tin liên hệ:** điền `CHU_APP` và `EMAIL_LIEN_HE` trong `cau-hinh.js`. Trang `rieng-tu.html` lấy từ đây.
2. **CAPTCHA:** tạo widget Turnstile ở Cloudflare cho tên miền `<tên-tài-khoản>.github.io`. Dán **Site key** vào `TURNSTILE_SITE_KEY` và đưa lên GitHub trước. Sau đó mới bật **CAPTCHA protection** trong phần Authentication của Supabase, chọn Turnstile và dán **Secret key** ở đó. Bật ngược thứ tự thì không ai đăng nhập được.
3. **Gửi thư:** cài SMTP riêng trong phần Authentication của Supabase, điền tên dịch vụ vào `DICH_VU_THU`, thử nút Quên mật khẩu, rồi bật lại **Confirm email**.
4. **Quyền riêng tư:** đọc lại `rieng-tu.html` mỗi khi thêm tính năng hoặc dịch vụ mới. Đây là bản soạn sẵn, chưa được luật sư xem.

## Các file

| File | Nội dung |
| --- | --- |
| `index.html` | Khung trang |
| `style.css` | Giao diện và bảng màu |
| `data.js` | Nguyên liệu, giá, gia vị, món Đài Loan |
| `the-gioi.js` | Món các nước khác |
| `chau-a.js` | Thêm món Việt, Nhật, Hàn, Đông Nam Á, có sẵn ba thứ tiếng |
| `viet-dai.js` | Thêm món Việt Nam và Đài Loan |
| `them-mon.js` | Thêm món Ấn Độ - Trung Đông, Âu, Mỹ - Mexico, Philippines |
| `tieng-hoa.js` | Cách nấu tiếng Hoa và chữ giao diện hai thứ tiếng |
| `tieng-anh.js` | Toàn bộ phần tiếng Anh |
| `anh.js` | Danh sách ảnh và nguồn ảnh |
| `mon/` | Ảnh món ăn, tên file là mã món |
| `cau-lenh-gemini.md` | Câu lệnh tạo ảnh cho món mới |
| `ve.js` | Hình vẽ dự phòng khi không có ảnh |
| `app.js` | Xếp thực đơn, tính tiền, giỏ hàng, sổ chi tiêu, nhật ký, sao lưu |
| `cau-hinh.js` | Địa chỉ và khóa công khai của Supabase |
| `mang.js` | Phần nói chuyện với máy chủ |
| `supabase.sql` | Bảng, luật riêng tư, kho ảnh. Chạy trong Supabase |
| `supabase.js` | Thư viện supabase-js, giấy phép MIT |
| `nguon-anh.html` | Nguồn ảnh: ghi rõ ảnh do AI tạo |
| `rieng-tu.html` | Chính sách quyền riêng tư ba thứ tiếng |
| `icon.svg`, `icon-180.png` | Biểu tượng app |

## Sửa cho nhà mình

- **Đổi màu:** chọn nền ở mục Của tôi, hoặc sửa các biến ở đầu `style.css`.
- **Đổi giá:** bấm vào giá trong Đi chợ, vào Của tôi → Giá nguyên liệu, hoặc sửa bảng `NL` trong `data.js` để đổi cho mọi người.
- **Nước ưu tiên:** chọn ở ô Ưu tiên món trong Hôm nay. Thực đơn và nút Random chỉ lấy món nước đó; loại món nước đó chưa có thì để trống, trái cây dùng chung. Chưa chọn thì app đoán theo ngôn ngữ của máy.
- **Video hướng dẫn:** mỗi món có liên kết mở trang tìm kiếm YouTube theo tên món. App không chép hay nhúng video của ai.
- **Thêm món:** chép một món trong `viet-dai.js` rồi sửa, mỗi món có đủ ba thứ tiếng (`b` Việt, `h` Hoa, `e` Anh). Lượng tính cho 4 người, ví dụ `dui800` là 800 g đùi gà.

## Lưu ý

- Giá và calo là số ước chừng.
- Ảnh món ăn nằm trong thư mục `mon/`, là ảnh minh họa tạo bằng AI (Google Gemini), không phải ảnh chụp; trang `nguon-anh.html` ghi rõ điều này. Nếu thêm món mà chưa có ảnh, app dùng ảnh từ Wikimedia Commons khai trong `anh.js`, kèm tác giả và giấy phép ở trang đó.
- Đã đăng nhập thì nhật ký, sổ chi tiêu, yêu thích, giỏ và cài đặt tự lưu vào tài khoản và đồng bộ giữa các máy. Chưa đăng nhập thì chỉ nằm trên máy đang dùng.
- Bộ lọc dựa trên công thức, không thay cho việc đọc nhãn khi có người dị ứng.
- Ảnh đã gửi nằm trong kho riêng tư, chỉ bạn bè được chọn mới xem được. Bảng ảnh tự cập nhật khi app đang mở, chưa có thông báo đẩy. Máy ảnh chỉ mở được khi web chạy bằng `https`.
- Có người dùng thật thì bạn là người giữ dữ liệu của họ. Người dùng tự xóa tài khoản được trong app.
- Đây là dự án cá nhân, không liên kết với ứng dụng giao đồ ăn nào.

Bảng màu: `5D7B6F` `A4C3A2` `B0D4B8` `EAE7D6` `D7F9FA`
