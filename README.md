# Portfolio – Nguyễn Minh Trung

Trang portfolio cá nhân: sinh viên Kỹ thuật Điện tử - Viễn thông tại PTIT, tự xây dựng các sản phẩm AI.

- Trang web: https://trung926739-commits.github.io
- Công nghệ: HTML, CSS, JavaScript thuần. Không cần cài thư viện, không có bước build.
- Song ngữ Tiếng Việt / English, có chế độ sáng / tối.

---

## 1. Cấu trúc thư mục

```
index.html          Bộ khung của trang: các phần Hero, Giới thiệu, Kỹ năng...
css/style.css       Giao diện: màu, font, bố cục, khổ điện thoại
js/main.js          Đọc file JSON rồi điền nội dung vào trang
content/            ← NỘI DUNG. Muốn cập nhật thông tin thì chỉ sửa ở đây
  profile.json        Tên, trường, giới thiệu, email, GitHub, LinkedIn, CV
  skills.json         Kỹ năng theo 3 nhóm
  projects.json       Dự án
  products.json       Sản phẩm tôi tự làm (mục ngay dưới đầu trang chủ)
  roadmap.json        Lộ trình 4 năm
  achievements.json   Thành tích, chứng chỉ, thực tập
```

**Nguyên tắc:** nội dung tách khỏi giao diện. Cập nhật thông tin thì sửa file trong `content/`, không cần đụng vào `index.html`, `style.css` hay `main.js`.

---

## 2. Chạy thử trên máy

Mở thẳng file `index.html` sẽ báo lỗi, vì trình duyệt chặn đọc file JSON từ ổ đĩa. Hãy chạy một server nhỏ:

```powershell
cd đường\dẫn\tới\thư-mục-portfolio
python -m http.server 8000
```

Rồi mở http://localhost:8000. Sửa file xong thì tải lại trang (F5) để xem. Bấm `Ctrl + C` trong cửa sổ PowerShell để tắt server.

---

## 3. Quy tắc chung khi sửa JSON

- Mỗi đoạn chữ có hai bản: `{ "vi": "Tiếng Việt", "en": "English" }`. Nhớ sửa cả hai.
- Trạng thái chỉ dùng 1 trong 3 giá trị:

  | Giá trị | Kỹ năng hiển thị | Dự án, lộ trình hiển thị |
  |---|---|---|
  | `"done"` | Đã học | Đã hoàn thành |
  | `"doing"` | Đang học | Đang làm |
  | `"planned"` | Dự định | Dự định |

- Chưa có thông tin thì để chuỗi rỗng `""`. Trang sẽ tự hiện "Chưa cập nhật" hoặc "Chưa có link".
- **Lỗi hay gặp:** thiếu dấu phẩy giữa hai mục, thừa dấu phẩy sau mục cuối cùng, hoặc dùng dấu nháy cong “ ” thay cho nháy thẳng `"`. Khi JSON sai, trang sẽ hiện ô báo lỗi màu đỏ. Dán nội dung file vào https://jsonlint.com để tìm dòng sai.
- **Trung thực:** chỉ ghi những gì đã có thật. Nhà tuyển dụng đánh giá cao dự án thật và lộ trình rõ ràng hơn danh sách kỹ năng dài.

---

## 4. Các việc cập nhật thường gặp

### Đổi trạng thái một kỹ năng

Trong `content/skills.json`, tìm kỹ năng rồi đổi `status`. Ví dụ khi bắt đầu học Git:

```json
{ "name": { "vi": "Git và GitHub", "en": "Git and GitHub" }, "status": "doing" }
```

### Thêm một kỹ năng mới

Thêm một dòng vào `items` của nhóm phù hợp. Nhớ dấu phẩy ở cuối dòng phía trên:

```json
{ "name": { "vi": "Pandas", "en": "Pandas" }, "status": "doing" }
```

### Thêm một dự án mới

Trong `content/projects.json`, thêm một khối vào mảng `projects`, cách khối trước bằng dấu phẩy:

```json
{
  "title": { "vi": "Tên dự án", "en": "Project name" },
  "status": "doing",
  "visual": "",
  "summary": { "vi": "Một câu tóm tắt, hiện ngay trên thẻ", "en": "One-line summary shown on the card" },
  "facts": [
    { "k": { "vi": "Dữ liệu", "en": "Data" }, "v": { "vi": "Ngắn gọn", "en": "Short" } },
    { "k": { "vi": "Mô hình", "en": "Models" }, "v": { "vi": "Ngắn gọn", "en": "Short" } }
  ],
  "problem": { "vi": "Dự án giải quyết bài toán gì?", "en": "What problem does it solve?" },
  "data": { "vi": "Dùng dữ liệu nào, lấy ở đâu?", "en": "Which data, from where?" },
  "method": { "vi": "Làm bằng cách nào, đánh giá ra sao?", "en": "How was it done and evaluated?" },
  "stack": ["Python", "Pandas"],
  "result": { "vi": "Kết quả có số liệu cụ thể", "en": "Result with concrete figures" },
  "github": "https://github.com/trung926739-commits/ten-repo",
  "demo": ""
}
```

- `summary` và `facts` hiện ngay trên thẻ, nên viết **thật ngắn**. `problem`, `data`, `method`, `result` nằm trong mục "Chi tiết kỹ thuật" thu gọn, có thể viết dài.
- `visual`: để `"forecast"` thì vẽ biểu đồ dự báo lưu lượng, để `""` thì vẽ hình lưới ô mạng mặc định.
- Chưa có kết quả thì để `"result": ""`. Khi có số liệu, viết cụ thể, ví dụ "MAE giảm 18% so với mô hình mốc".

### Lộ trình (biểu đồ Gantt)

Mục này đang ẩn. Muốn hiện lại, đổi `"hien"` thành `true` trong `content/roadmap.json`.

Mỗi mốc trong file đó có:

- `from`, `to`: năm học bắt đầu và kết thúc, từ 1 đến 4. Ví dụ `"from": 2, "to": 3` vẽ thanh trải từ năm 2 đến hết năm 3.
- `title`: tên ngắn hiện trên biểu đồ. `goal` và `proof` hiện khi bấm vào mốc.
- Xong một mốc thì đổi `"status"` thành `"done"`: thanh chuyển sang màu đen đặc.

Vạch đỏ "Hôm nay" tự tính theo ngày hiện tại, coi khoá học bắt đầu từ tháng 9 năm `years.start` trong `profile.json`.

### Bài toán quan tâm và icon

Trong `profile.json`, mỗi mục của `interests` có `icon` là một trong: `forecast`, `alert`, `energy`, `assistant`. Trong `skills.json`, mỗi nhóm có `icon` là một trong: `ai`, `telecom`, `deploy`.

### Thêm thành tích, chứng chỉ, thực tập

Trong `content/achievements.json`, thêm vào mảng `items`:

```json
{
  "title": { "vi": "Chứng chỉ Python cơ bản", "en": "Python basics certificate" },
  "type": "certificate",
  "date": "2027-05",
  "desc": { "vi": "Mô tả ngắn", "en": "Short description" },
  "link": "https://link-xac-minh-chung-chi"
}
```

`type` là một trong: `competition` (cuộc thi), `certificate` (chứng chỉ), `internship` (thực tập), `activity` (hoạt động). `date` viết dạng `năm-tháng` để trang tự xếp mục mới nhất lên đầu.

### Thêm LinkedIn hoặc CV

Trong `content/profile.json`:

```json
"linkedin": "https://www.linkedin.com/in/ten-cua-ban",
"cv": "cv.pdf"
```

Với CV, đặt file `cv.pdf` vào cùng thư mục với `index.html`. Nút "Tải CV" sẽ tự xuất hiện.

---

## 5. Đưa thay đổi lên mạng

Sau khi sửa và chạy thử trên máy thấy ổn:

```powershell
git add .
git commit -m "Thêm dự án ABC"
git push
```

Khoảng 1–2 phút sau, trang trên GitHub Pages sẽ cập nhật. Nếu vẫn thấy bản cũ, bấm `Ctrl + Shift + R` để trình duyệt tải lại hẳn, hoặc mở bằng cửa sổ ẩn danh.

### Khi sửa `style.css` hoặc `main.js`: tăng số phiên bản

Trình duyệt giữ lại file CSS và JS khoảng 10 phút để trang tải nhanh, nên người xem có thể vẫn thấy giao diện cũ. Để tránh việc này, trong `index.html` có hai chỗ ghi `?v=2`:

```html
<link rel="stylesheet" href="css/style.css?v=2">
<script src="js/main.js?v=2"></script>
```

Mỗi lần sửa `style.css` hoặc `main.js`, hãy tăng số ở **cả hai chỗ** lên `?v=3`, `?v=4`... Trình duyệt thấy địa chỉ mới nên sẽ tải file mới.

Chỉ sửa file JSON trong `content/` thì **không cần** tăng số, vì `main.js` luôn hỏi lại máy chủ khi đọc JSON.

---

## 6. Lần đầu đưa lên GitHub Pages

Chỉ làm một lần:

1. Đăng nhập GitHub, bấm **New repository**.
2. Đặt tên repository **đúng chính xác** là `trung926739-commits.github.io`. Chọn **Public**. **Không** tick "Add a README", vì thư mục này đã có sẵn README.
3. Trong PowerShell, tại thư mục portfolio, chạy:

   ```powershell
   git remote add origin https://github.com/trung926739-commits/trung926739-commits.github.io.git
   git push -u origin main
   ```

   Lần đầu push, Windows sẽ mở cửa sổ đăng nhập GitHub. Bạn tự đăng nhập trong cửa sổ đó.
4. Trên GitHub, vào **Settings → Pages**. Ở mục **Build and deployment**, chọn Source là **Deploy from a branch**, Branch là **main**, thư mục **/ (root)**, rồi bấm **Save**.
5. Đợi 1–2 phút, mở https://trung926739-commits.github.io

Vì tên repository có dạng `tên-tài-khoản.github.io`, trang sẽ nằm ngay ở địa chỉ gốc, không có đuôi phía sau.

## Cập nhật 12/2026: giao diện Circuit T và tên miền riêng

- **Giao diện**: khối "GIAO DIỆN CIRCUIT T" ở cuối `css/style.css` ghi đè tông đen – đỏ cũ. Xoá khối đó là quay lại bản cũ.
- **Ảnh**: `img/avatar.jpg` (ảnh đại diện ở đầu trang), `img/logo.png` (logo trên menu), `img/og.jpg` (ảnh hiện ra khi chia sẻ link lên Facebook/Zalo), `img/favicon.png`.
  Đổi ảnh thì giữ nguyên tên file.
- **Dự án** (`content/projects.json`):
  - `visual`: `forecast`, `handbook`, `app`, `game`, `web`, hoặc `""` (lưới mặc định).
  - `image`: đường dẫn ảnh thật, ví dụ `"img/bia-camnang.jpg"`, sẽ thay hình vẽ.
  - `links`: các nút riêng, ví dụ `[{"label":{"vi":"Tải PDF","en":"Download PDF"},"url":"camnang/"}]`. Thêm `"tai": true` thì nút tải file về máy thay vì mở tab mới.
Nút `tai` tự ẩn trên iPhone, và `label_iphone` là chữ thay thế của nút trên iPhone.
  - `cai`: cách cài cho `android` và `iphone`, hiện dưới các nút. Điện thoại chỉ thấy cách của máy mình, máy tính thấy cả hai.
  - Không có `problem` thì phần "Chi tiết kỹ thuật" tự ẩn.
- **Liên hệ** (`content/profile.json`): điền `facebook` để hiện link trang Facebook.
- **Cẩm nang** `trungbuilds.id.vn/camnang`: xem mục "Cẩm nang 1000 prompt" bên dưới.
- **Tên miền**: file `CNAME` chứa `trungbuilds.id.vn`. DNS ở Tenten:
  - 4 bản ghi A cho `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
  - CNAME cho `www` → `trung926739-commits.github.io`

## Cẩm nang 1000 prompt (`/camnang/`)

- **Sửa nội dung** ở `tools/camnang/src/01.txt` đến `20.txt`, mỗi file là một chương 50 prompt. Mỗi prompt gồm 3 dòng:
  tên (`Tiếng Việt | English`), bản tiếng Việt, bản tiếng Anh. Phần người dùng tự điền đặt trong `[ngoặc vuông]`.
- **Dựng lại** sau khi sửa: `python tools/camnang/build.py`. Lệnh này kiểm tra lỗi, rồi ghi `camnang/prompts.json` (dữ liệu trang web)
  và `camnang/cam-nang-1000-prompt-ai.pdf` (in bằng Chrome hoặc Edge). Đừng sửa tay hai file đó.
- Chỉ kiểm tra lỗi, không dựng: `python tools/camnang/build.py --check`.
- Kiểm tra chép chữ trong PDF có đúng từng ký tự không: `python tools/camnang/verify.py` (cần gói `pypdfium2`).
- Giao diện PDF: `tools/camnang/book.html`. Giao diện trang web: `camnang/index.html`, `css/camnang.css`, `js/camnang.js`.
- Nút chép trong PDF mở `trungbuilds.id.vn/camnang/?p=<số>&l=vi|en`, nên đừng đổi thứ tự prompt sau khi đã phát hành.

## Trang Skill miễn phí (`/skills/`)

- Dữ liệu: `content/free-skills.json`. Mỗi skill có `cat` (chủ đề), `title`, `desc` (mô tả tiếng Việt), `repo`, `author`,
  `vendor` (`anthropic` | `openai` | `google` | `community`), `stars`, `license`, `url` (link thư mục skill trên GitHub).
- `stars` là số sao GitHub của **repo** chứa skill, lấy từ `https://api.github.com/repos/<repo>` (trường `stargazers_count`).
  Khi cập nhật số sao, sửa luôn trường `updated` để trang hiện đúng ngày.
- Thứ tự mặc định ("Gợi ý") là thứ tự trong file JSON.
- Nền chuyển động dùng chung: `js/bg.js`. Màu sửa ở `:root` trong `css/style.css`. Giao diện nền trắng thử ngày 1/1/2027 đã bỏ, còn trong lịch sử git (commit 0d71451).

## Claristep (`/claristep/`)

Trang hỏi bài: khách chụp, dán hoặc gõ một câu, AI giải từng bước. Hai chế độ: Nhanh 1 lượt, Chuyên sâu 2 lượt. Trên Chrome và Edge máy tính có nút nổi quét cả màn hình. Trang tĩnh, không cần build.

- **File**: trang `claristep/index.html`, điều khoản `claristep/dieu-khoan/index.html`, màu và kiểu chữ `css/claristep.css`, ảnh `img/claristep/`, mã `js/cs-*.js` (bắt đầu đọc từ `js/cs-trang.js`).
- **Máy chủ** giải bài và giữ số lượt không nằm trong repo này. Địa chỉ của nó ghi ở `js/cs-may-chu.js` và ở dòng `Content-Security-Policy` trong `claristep/index.html`. Đổi địa chỉ thì sửa cả hai chỗ.
- **Giá, gói nạp, số lượt dùng thử** nằm ở máy chủ, trang tự lấy về. Đừng ghi giá vào repo này.
- **Tiện ích Chrome và Edge**: khi đã có trên Chrome Web Store, dán link vào `LINK_TIEN_ICH` trong `js/cs-may-chu.js`. Nút cài và hướng dẫn dùng tiện ích tự hiện ra.
- **Ứng dụng Android**: khi đã có nơi tải, dán link vào `LINK_ANDROID` trong cùng file đó. Nút tải tự hiện ra.
- Tiện ích và ứng dụng Android dùng chung các file `js/cs-*.js`, `css/claristep.css` và các hộp thoại trong `claristep/index.html`. Sửa những chỗ đó thì đóng gói lại cả hai.
- **Đăng nhập Google** đi qua máy chủ, trang không tải mã nào của Google. Khi máy chủ chưa mở đăng nhập thì trang tự quay về cách dùng mã.
- Thêm file `js/cs-*.js` mới thì thêm một dòng `modulepreload` trong `claristep/index.html` để trang tải nhanh.
- **Không đổi tên các khoá `cs-...` trong localStorage.** Mã giữ số lượt khách đã mua nằm ở đó, đổi tên là khách mất mã.

## AI Templates (`/ai-templates/`)

Thư viện agent, skill, command, MCP, hook, setting, loop, mod, plugin, sandbox, template cho Claude Code, kèm trang Tài liệu tiếng Việt và trang Việc làm. Dữ liệu lấy từ kho [davila7/claude-code-templates](https://github.com/davila7/claude-code-templates) (MIT).

Cập nhật dữ liệu:

```bash
git clone --depth 1 https://github.com/davila7/claude-code-templates /tmp/cct
python3 tools/build_ai_templates.py /tmp/cct
```

## Ủng hộ một ly cà phê và lượt xem

- `content/ai-tools.json`: danh sách công cụ của trang `/cong-cu-ai/`. Có link giới thiệu riêng thì dán vào `gioi_thieu` của công cụ đó, trang tự ghi rõ đó là link giới thiệu. Sửa số liệu thì đổi luôn ngày `kiem_tra`.
- `content/ung-ho.json`: nơi nhận tiền ủng hộ. Điền tài khoản ngân hàng thì trang `/ung-ho/` hiện mã QR, điền tên PayPal.Me thì hiện nút PayPal. Để trống cả hai là tắt.
- `js/vietqr.js`: tạo mã QR chuyển khoản ngay trên máy khách.
- `js/dem.js`: đếm lượt xem trang và lượt bấm tải ứng dụng, không dùng cookie. Số liệu nằm ở trang quản trị của máy chủ Claristep.
- `tai/`: file APK của ứng dụng Android. Đổi bản thì sửa `LINK_ANDROID` trong `js/cs-may-chu.js`.
- `js/ung-ho-nut.js` và `css/ung-ho-thanh.css`: thanh "Ủng hộ mình một ly cà phê" ghim góc dưới bên phải mọi trang.
