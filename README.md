# Love Cooking

**A meal planner for home cooks in Taiwan, in Vietnamese, Traditional Chinese and English.**

**[Open the live app](https://sher30-rgb.github.io/bep-dai/)** · [English](#english) · [繁體中文](#繁體中文) · [Tiếng Việt](#tiếng-việt)

| Today's menu | Recipe | Shopping list | Spending |
| :---: | :---: | :---: | :---: |
| <img src="anh-chup/today.jpg" width="170" alt="Dinner menu with a Random button and Japan chosen as the preferred country"> | <img src="anh-chup/recipe.jpg" width="170" alt="Three-cup chicken recipe in Chinese with Vietnamese ingredient names"> | <img src="anh-chup/shopping.jpg" width="170" alt="Three-day shopping list with editable prices in NT dollars"> | <img src="anh-chup/spending.jpg" width="170" alt="Monthly spending with a budget bar"> |

Screenshots use sample data.

## English

Deciding what to cook every day is tiring, and harder when the market labels are in another language. Love Cooking suggests lunch and dinner, turns the menu into one shopping list priced in NT$, and shows ingredient names in two languages.

- **Menus:** 176 dishes from Taiwan, Vietnam, Japan, Korea, Thailand, the Philippines and other cuisines. Choose a preferred country, or tap Random for a new meal.
- **Shopping:** one list for 1, 3 or 7 days. Prices can be edited to match your own market.
- **Spending:** a monthly log with a budget. Ticked groceries can be saved to it.
- **Recipes:** steps, cost and calories per person, and a link to a YouTube search for the dish.
- **Accounts and friends:** sync between devices, and send photos of your cooking to friends you choose.
- **No account needed:** without one, everything stays on your own device.

## 繁體中文

每天想「今天煮什麼」很花心思，看不懂市場上的食材名稱更是麻煩。Love Cooking 幫你安排午餐和晚餐，把菜單整理成一張以新台幣計價的採買清單，並用兩種語言顯示食材名稱。

- **菜單：** 176 道料理，包含台灣、越南、日本、韓國、泰國、菲律賓等。可選擇偏好的國家，或按隨機換一餐。
- **採買：** 一次列出 1、3 或 7 天的食材，價格可以改成你常去的市場的價格。
- **支出：** 每月記帳與預算，買好的食材可以直接記入。
- **食譜：** 步驟、每人費用與熱量，並可連到 YouTube 搜尋該料理的影片。
- **帳號與朋友：** 多台裝置同步，也能把料理照片傳給指定的朋友。
- **不登入也能用：** 資料只留在自己的裝置上。

## Tiếng Việt

Ngày nào cũng phải nghĩ xem nấu gì đã mệt, đi chợ ở nơi ghi tên bằng tiếng Hoa còn khó hơn. Love Cooking gợi ý bữa trưa và bữa tối, gộp thành một danh sách đi chợ tính bằng NT$, và ghi tên nguyên liệu bằng hai thứ tiếng.

- **Thực đơn:** 176 món của Đài Loan, Việt Nam, Nhật, Hàn, Thái, Philippines và nhiều nơi khác. Chọn nước ưu tiên, hoặc bấm Random để đổi bữa.
- **Đi chợ:** một danh sách cho 1, 3 hoặc 7 ngày, sửa giá được theo chợ bạn hay đi.
- **Chi tiêu:** sổ theo tháng, có ngân sách. Món đã mua ghi thẳng vào sổ được.
- **Công thức:** các bước nấu, tiền và calo mỗi người, kèm liên kết tìm video trên YouTube.
- **Tài khoản và bạn bè:** đồng bộ giữa các máy, gửi ảnh món vừa nấu cho bạn bè được chọn.
- **Không cần đăng nhập:** khi đó dữ liệu chỉ nằm trên máy của bạn.

---

## How it is built

- **Front end:** plain HTML, CSS and JavaScript. No framework and no build step.
- **Back end:** [Supabase](https://supabase.com) for sign-in, a Postgres database and private photo storage.
- **Hosting:** GitHub Pages.

### Problems worth a look

- **Choosing a menu.** Each dish gets a score. It drops if the dish was planned recently, repeats an ingredient in the same meal, or is cooked the same way as the meal before. A saved random seed keeps the menu the same after a reload. See `xep` in [app.js](app.js).
- **Two devices editing at once.** Each save says which version it started from. If another device saved first, the database refuses the save, and the app merges the diary, favourites and spending before trying again. See `luu_du_lieu` in [supabase.sql](supabase.sql) and `dongBo` in [app.js](app.js).
- **Keeping data private.** The browser talks to the database directly, so access rules live in the database (row-level security). People can read only their own data, plus their friends' names and the photos shared with them. Photos sit in private storage and open through links that expire.
- **A shopping list without waste.** Amounts are added across all dishes first and rounded once at the end.

### Main files

| File | What it does |
| --- | --- |
| [app.js](app.js) | Menus, shopping list, spending, diary, screens |
| [mang.js](mang.js) | All calls to Supabase |
| [supabase.sql](supabase.sql) | Tables, access rules and database functions |
| [data.js](data.js), [viet-dai.js](viet-dai.js), [chau-a.js](chau-a.js), [the-gioi.js](the-gioi.js), [them-mon.js](them-mon.js) | Ingredients, prices and dishes |
| [tieng-hoa.js](tieng-hoa.js), [tieng-anh.js](tieng-anh.js) | Chinese and English text |

Function names and code comments are in Vietnamese.

## Use of AI

- The code was written with help from Claude, an AI coding assistant.
- The dish pictures were made with Google Gemini. They are illustrations, not photographs, and the app says so on its [image credits page](https://sher30-rgb.github.io/bep-dai/nguon-anh.html).

## Known limits

- Prices and calories are estimates.
- Diet filters read the recipe only. They do not replace checking labels if you have an allergy.
- There are no automated tests and no push notifications yet.
- YouTube links open search results, not one chosen video.

## Run it yourself

Download the code and open `index.html` in a browser. Accounts and photo sharing need your own Supabase project. The full setup guide is in [CAI-DAT.md](CAI-DAT.md) (Vietnamese).

This is a personal project and is not connected to any food delivery app.
