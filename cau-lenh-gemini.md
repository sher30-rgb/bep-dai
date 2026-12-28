# Câu lệnh tạo ảnh bằng Gemini

12 món chưa có ảnh thật phù hợp, app đang dùng hình vẽ. Tạo ảnh như sau:

1. Mở Gemini, dán **câu chung** cộng với **mô tả món** (mỗi lần một món), tải ảnh về.
2. Đưa ảnh vào app theo một trong hai cách:
   - **Chỉ trên máy bạn:** mở món đó trong app, kéo xuống cuối, bấm **Thêm ảnh của mình**.
   - **Cho mọi người xem web:** đổi tên ảnh thành đúng tên file bên dưới (đuôi `.jpg`), đưa lên cùng thư mục trên GitHub, rồi thêm mã món vào `ANH_RIENG` trong `anh.js`, ví dụ `const ANH_RIENG = ['canh-bi-dao', 'goi-ga'];`

Ảnh do AI tạo chỉ để minh họa, nên ghi rõ khi đăng công khai.

## Câu chung

> Realistic home-cooked food photo, 45-degree angle, natural window light, plain ceramic dish on a light wooden table, soft sage-green background, the whole dish visible and centered, no text, no logo, no hands, 3:2 landscape. The dish:

## Mô tả từng món

| Tên file | Món | Mô tả dán vào sau câu chung |
| --- | --- | --- |
| `canh-rong-bien-trung.jpg` | Canh rong biển trứng 紫菜蛋花湯 | clear soup with purple laver seaweed, silky egg ribbons and chopped scallion |
| `canh-kho-qua-suon.jpg` | Canh khổ qua sườn 苦瓜排骨湯 | clear soup with white Taiwanese bitter melon chunks and pork spare ribs |
| `canh-ga-nam.jpg` | Canh gà nấm hương 香菇雞湯 | clear golden chicken soup with bone-in chicken pieces, shiitake mushrooms and ginger slices |
| `canh-bi-dao.jpg` | Canh bí đao gừng 薑絲冬瓜湯 | clear soup with translucent winter melon cubes and thin ginger strips |
| `canh-cu-cai-nam.jpg` | Canh củ cải nấm chay 香菇蘿蔔湯 | clear vegetarian soup with daikon chunks, carrot, shiitake and cilantro |
| `dau-kho-dau-phong.jpg` | Đậu hũ khô xào đậu phộng 豆干炒花生 | stir-fried diced brown pressed tofu with roasted peanuts and celery |
| `dau-hu-ap-chao.jpg` | Đậu hũ áp chảo 香煎豆腐 | golden pan-fried firm tofu slices with garlic soy sauce and scallion |
| `moc-nhi-tron.jpg` | Mộc nhĩ trộn gừng 涼拌木耳 | cold black wood ear mushroom salad with ginger and cucumber strips |
| `kho-qua-trung-muoi.jpg` | Khổ qua trứng muối 鹹蛋苦瓜 | stir-fried sliced bitter melon coated in crumbly golden salted egg yolk |
| `goi-ga.jpg` | Gỏi gà bắp cải 越式雞絲涼拌高麗菜 | Vietnamese shredded chicken and cabbage salad with herbs and peanuts |
| `dua-gop.jpg` | Dưa góp cà rốt củ cải 越式醃蘿蔔 | Vietnamese pickled carrot and daikon strips |
| `cai-chua-dai.jpg` | Bắp cải muối chua kiểu Đài 台式泡菜 | Taiwanese pickled cabbage with thin carrot strips, pale and crisp, no chili paste |

Muốn thay ảnh món khác cũng làm y vậy. Mã món là trường `id` trong `data.js`, `the-gioi.js`, `chau-a.js` và `viet-dai.js`.
