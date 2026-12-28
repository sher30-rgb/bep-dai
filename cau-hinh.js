// Nối app với máy chủ Supabase của bạn. Cách lấy hai giá trị này có trong README.md.
// Chỉ dán khóa CÔNG KHAI (bắt đầu bằng sb_publishable_). Tuyệt đối không dán khóa sb_secret_ hay service_role.
const SUPABASE_URL = 'https://aamczdiojbmjgftttqnu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_B_GKcT5yul4CS6rQUyvQvA_Kr7t_c8x';

// Tên và email liên hệ hiện trong trang Quyền riêng tư. Phải điền trước khi mở cho người khác dùng.
const CHU_APP = '';
const EMAIL_LIEN_HE = '';
// CAPTCHA Cloudflare Turnstile: dán SITE KEY (công khai). SECRET KEY chỉ dán trong trang Supabase, không dán ở đây.
const TURNSTILE_SITE_KEY = '';
// Tên dịch vụ gửi thư đang dùng, ví dụ 'Brevo'. Để trống nếu chưa cài. Chỉ dùng để ghi trong trang Quyền riêng tư.
const DICH_VU_THU = '';
