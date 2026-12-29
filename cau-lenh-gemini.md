# Câu lệnh tạo ảnh bằng Gemini

Toàn bộ ảnh món trong `mon/` được tạo bằng câu lệnh này. Khi thêm món mới:

1. Dán **câu chung** cộng với mô tả món bằng tiếng Anh vào Gemini, tải ảnh về.
2. Kiểm tra ảnh có đúng nguyên liệu trong công thức không, sai thì tạo lại.
3. Đổi tên ảnh thành mã món, ví dụ `canh-bi-dao.jpg`, đưa vào thư mục `mon/`.
4. Thêm mã món vào `ANH_RIENG` trong `anh.js`.

Mã món là trường `id` trong `data.js`, `the-gioi.js`, `chau-a.js`, `viet-dai.js` và `them-mon.js`.
Ảnh do AI tạo chỉ để minh họa, nên giữ phần ghi chú ở `nguon-anh.html`.

## Câu chung

> Create one square food advertising photo: premium restaurant menu photography, 45-degree angle, soft natural side light, ceramic dish on a light pale wooden table, plain soft sage-green background, dish centered and fully visible, glossy fresh appetizing, no text, no logos, no hands. The dish:

## Ví dụ mô tả

- Canh bí đao gừng: clear soup with translucent winter melon cubes and thin ginger strips
- Canh khổ qua sườn: clear soup with bumpy pale green bitter melon chunks and pork spare ribs
- Mộc nhĩ trộn gừng: cold black wood ear mushroom salad with ginger and cucumber strips
