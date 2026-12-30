<div align="center">

<img src="logo/learnv-icon.svg" width="96" alt="Logo LearnV">

# LearnV

**Thẻ ghi nhớ, bài kiểm tra, lịch học, điểm số và một gia sư AI biết bạn đang yếu chỗ nào.**

Tiếng Việt · English · 中文 · 日本語 · 한국어

[Cài đặt](#cài-đặt) · [Bắt đầu nhanh](#bắt-đầu-nhanh) · [Hướng dẫn](#hướng-dẫn-sử-dụng) · [Gia sư AI](#gia-sư-ai) · [Sao lưu](#dữ-liệu-và-sao-lưu) · [Hỏi đáp](#câu-hỏi-thường-gặp) · [Phát triển](#dành-cho-người-phát-triển)

</div>

![Trang Hôm nay của LearnV](docs/hom-nay.png)

> **English:** LearnV is an offline-first study app: flashcards, timed tests, schedule, grades and an AI tutor that uses your own API key. Download [`learnv.html`](learnv.html), open it in Chrome or Edge, and pick your language at the top of the first screen.

## Tính năng

| | |
|---|---|
| **Thẻ ghi nhớ** | 6 cách học: Lật thẻ, Học, Kiểm tra, Ghép thẻ, Bắn mực, Ôn giãn cách. Có thêm thẻ sơ đồ để gắn tên lên hình |
| **Bài kiểm tra** | Tự chọn số câu, thời gian và dạng câu. Hết giờ tự nộp, có biểu đồ tiến bộ qua từng lần |
| **Thư mục và nhãn môn** | Cây thư mục nhiều tầng, kéo thả, dán nhãn màu theo môn |
| **Gia sư AI** | Hỏi bài, giao bài theo chỗ yếu, chấm bài, tạo thẻ từ ảnh hoặc PDF, xếp lịch học |
| **Quản lý việc học** | Lịch học, việc cần làm, đồng hồ tập trung, ghi chú, sổ lỗi sai, điểm số, thống kê |
| **Riêng tư** | Dữ liệu nằm trên máy bạn, không cần tài khoản. App chỉ ra mạng khi bạn dùng AI |

## Cài đặt

### Cách 1: Mở bằng trình duyệt (khuyên dùng)

1. Tải file [`learnv.html`](learnv.html): mở file, bấm nút **Download raw file**.
2. Cất vào một thư mục cố định, ví dụ `Documents`.
3. Mở bằng **Chrome** hoặc **Edge**.

### Cách 2: Cài thành app Windows

Dành cho Windows 10 và 11 bản 64-bit.

1. Vào tab **Actions** của kho này, chọn **Bộ cài Windows**, mở lần chạy mới nhất có dấu tích xanh.
2. Kéo xuống mục **Artifacts**, tải **LearnV-Setup** rồi giải nén.
3. Chạy `LearnV-Setup-9.exe`. Không cần quyền quản trị.

Bộ cài chưa có chữ ký số nên Windows có thể hiện cảnh báo "không rõ nhà phát hành". Chỉ chạy file bạn tự tải từ kho này.

## Bắt đầu nhanh

1. Ở màn hình đầu, điền tên, lớp, mục tiêu và chọn môn, rồi bấm **Mở vở**. Muốn xem trước thì bấm **Xem thử với dữ liệu mẫu**.
2. Vào **Thẻ ghi nhớ → Tạo bộ thẻ**, gõ tên bộ và vài thẻ đầu tiên.
3. Bấm **Xong, về bộ thẻ**, rồi chọn **Học**.
4. Nếu muốn dùng gia sư, [thêm API key](#gia-sư-ai). Các phần khác không cần.

## Hướng dẫn sử dụng

### Thẻ ghi nhớ

![Danh sách bộ thẻ với thư mục và nhãn môn](docs/the-ghi-nho.png)

**Tạo thẻ**

| Cách | Làm thế nào |
|---|---|
| Tự gõ | **Tạo bộ thẻ**. Bấm `Tab` ở ô cuối để thêm thẻ mới, app tự lưu khi gõ |
| Dán từ nơi khác | **Nhập thẻ có sẵn**. Mỗi dòng một thẻ, hai mặt cách nhau bằng Tab, dấu `\|`, gạch ngang, hai chấm hoặc phẩy |
| Nhờ AI | **AI tạo thẻ**. Gõ chủ đề, dán bài học hoặc đưa ảnh, PDF |
| Thẻ sơ đồ | Trong **Sửa bộ thẻ**, chọn một hình, bấm vào từng chỗ rồi gõ tên |

Công thức toán viết trong dấu `$...$`, ví dụ `$\frac{1}{2}$`. Phương trình hoá học viết `$\ce{H2O}$`.

**Các cách học**

| Chế độ | Dùng khi |
|---|---|
| Lật thẻ | Xem lướt, tự chia thẻ thành đã biết và đang học |
| Học | Học thuộc: hỏi từ trắc nghiệm tới gõ đáp án |
| Kiểm tra | Thử sức như thi thật |
| Ghép thẻ, Bắn mực | Ôn nhanh dưới dạng trò chơi |
| Ôn giãn cách | Mỗi ngày: app nhắc đúng thẻ sắp quên |
| Sơ đồ | Bấm đúng vị trí trên hình (chỉ hiện ở bộ thẻ sơ đồ) |

**Sắp xếp**

- **Đổi tên:** bấm thẳng vào tên bộ thẻ, gõ tên mới rồi `Enter`.
- **Thư mục:** bấm **+ Thêm** cạnh *Thư mục*, rồi kéo bộ thẻ vào.
- **Nhãn môn:** bấm **+ Thêm** cạnh *Nhãn môn*, hoặc bấm **+ Dán nhãn** trên bộ thẻ. Mỗi bộ mang một nhãn.
- **Lựa chọn khác:** bấm **⋯** hoặc chuột phải vào bộ thẻ để nhân bản, chuyển, xuất ra văn bản, in, xoá.

### Bài kiểm tra

![Cửa sổ tạo bài kiểm tra](docs/tao-kiem-tra.png)

1. Bấm **Tạo bài kiểm tra**, chọn một hoặc nhiều bộ thẻ.
2. Đặt số câu, thời gian và dạng câu: trắc nghiệm, đúng/sai, ghép cặp, gõ đáp án.
3. Bấm **Bắt đầu làm bài**. Lỡ đóng app giữa chừng thì mở lại vẫn làm tiếp được.
4. Nộp xong, xem từng câu và kiểm tra lại riêng các thẻ sai.

### Các phần còn lại

| Trang | Công dụng |
|---|---|
| **Hôm nay** | Việc cần làm trong ngày, đếm ngược tới kì thi |
| **Bài tập** | Bài do AI giao, làm và chấm ngay trong app |
| **Sổ lỗi sai** | Câu làm sai tự vào đây kèm lời giải |
| **Lịch học** | Thời khoá biểu, buổi tự học, ngày thi |
| **Việc cần làm** | Danh sách việc có hạn và mức ưu tiên |
| **Tập trung** | Đồng hồ học và nghỉ, có tiếng ồn nền |
| **Ghi chú** | Ghi bài, rồi nhờ AI tóm tắt hoặc ra đề |
| **Môn học** | Theo dõi độ vững của từng chủ đề |
| **Điểm số** | Tính trung bình, cho biết điểm cuối kì cần đạt |
| **Thống kê** | Thời gian học, chủ đề yếu, độ đều đặn |

![Trang thống kê](docs/thong-ke.png)

### Phím tắt

| Phím | Việc | Ở đâu |
|---|---|---|
| `Ctrl` `K` | Tìm nhanh hoặc hỏi AI | Mọi nơi |
| `Space` | Lật thẻ | Lật thẻ, Ôn giãn cách |
| `←` `→` | Đang học, đã biết | Lật thẻ |
| `S` | Gắn sao | Lật thẻ |
| `1` đến `4` | Chọn đáp án, hoặc chấm mức nhớ | Học, Ôn giãn cách |
| `Enter` | Câu tiếp theo | Học |
| `Ctrl` `B` / `I` / `U` | Đậm, nghiêng, gạch chân | Sửa bộ thẻ |
| `Ctrl` `+` / `-`, `F11` | Phóng to, thu nhỏ, toàn màn hình | App Windows và trình duyệt |

## Gia sư AI

LearnV không bán và không kèm AI. Bạn dùng key của chính mình và trả tiền cho nhà cung cấp theo lượng dùng.

1. Vào **Cài đặt → Kết nối AI**, chọn nhà cung cấp.
2. Bấm **Lấy API key** để mở trang tạo key, rồi chép key về.
3. Dán key và bấm **Lưu và kiểm tra**.

| Nhà cung cấp | Đọc ảnh | Đọc PDF |
|---|:---:|:---:|
| Claude (Anthropic) | có | có |
| Gemini (Google) | có | có |
| ChatGPT (OpenAI) | có | không |
| Khác: OpenRouter, Groq, DeepSeek, Ollama… | tuỳ model | không |

**Giữ key an toàn:** đừng gửi key cho ai, đừng dán trên máy dùng chung, và nên đặt giới hạn chi tiêu trong tài khoản API.

**AI biết gì về bạn?** Mở trang **AI hiểu tôi** để xem nguyên văn hồ sơ được gửi đi, sửa hoặc xoá từng điều. AI có thể sai, nên đối chiếu lại đáp án quan trọng.

## Dữ liệu và sao lưu

- Dữ liệu nằm trên máy bạn, **không tự đồng bộ** giữa các máy, các trình duyệt, hay giữa trình duyệt và app Windows.
- Với bản trình duyệt, xoá *Cookies and other site data* là mất dữ liệu. Đừng dùng tab ẩn danh.
- **Sao lưu:** **Cài đặt → Tải bản sao lưu**, nên làm mỗi tuần.
- **Khôi phục hoặc chuyển máy:** **Cài đặt → Khôi phục từ tệp**, hoặc **Khôi phục từ bản sao lưu** ở màn hình đầu.
- Bản sao lưu không chứa API key.

## Câu hỏi thường gặp

<details><summary><b>Mở lên không thấy dữ liệu cũ?</b></summary><br>

Kiểm tra bạn có mở bằng đúng trình duyệt lần trước và không ở tab ẩn danh. Nếu đã xoá dữ liệu duyệt web thì khôi phục từ bản sao lưu.
</details>

<details><summary><b>AI báo lỗi key hoặc hết hạn mức?</b></summary><br>

Kiểm tra key đã chép đủ, tài khoản API còn tiền, và model đã chọn có trong danh sách sau khi bấm <b>Lưu và kiểm tra</b>.
</details>

<details><summary><b>Dùng được không cần mạng?</b></summary><br>

Được, trừ các chức năng AI.
</details>

<details><summary><b>Làm sao gửi bộ thẻ cho bạn bè?</b></summary><br>

Mở bộ thẻ, bấm <b>⋯ → Xuất ra văn bản</b>, chép rồi gửi. Người nhận bấm <b>Nhập thẻ có sẵn</b> và dán vào. Ảnh trong thẻ không đi kèm.
</details>

<details><summary><b>Cập nhật bản mới có mất dữ liệu không?</b></summary><br>

Không, nếu vẫn dùng trình duyệt cũ hoặc cài đè app Windows. Vẫn nên sao lưu trước.
</details>

## Dành cho người phát triển

**Yêu cầu:** Node.js 22. Đóng gói Windows cần thêm [NSIS](https://nsis.sourceforge.io).

```bash
npm ci
```

| Lệnh | Việc |
|---|---|
| `npm run build` | Ghép `src/` thành `learnv.html` và `web/index.html` (bản mở bằng link trên claude.ai) |
| `npx playwright install chromium` | Tải trình duyệt để chạy bài thử, làm một lần |
| `npm test` | Chạy toàn bộ bài thử |
| `npm run desktop` | Tạo bộ cài Windows trong `dist/` |

```
src/          mã chính, đánh số theo thứ tự ghép
src/lang/     bản dịch Anh, Trung, Nhật, Hàn
desktop/      vỏ app Windows (Electron) và kịch bản cài đặt
tests/        bài thử tự động
logo/  docs/  hình ảnh
i18n.mjs      tách chữ giao diện khỏi mã khi đóng gói
build.mjs     ghép mọi thứ thành một file
```

**Sửa chữ trên giao diện:** viết thẳng tiếng Việt trong mã, rồi thêm bản dịch vào 4 file ở `src/lang/`. Thiếu câu nào, lệnh build sẽ dừng và chỉ ra câu đó.

**Tự động hoá:** mỗi lần đẩy lên nhánh `main`, GitHub đóng gói bộ cài trên Windows, cài thử và mở app kiểm tra.

## Giấy phép

Giữ mọi quyền. Hãy hỏi chủ kho trước khi sao chép hoặc phát hành lại.

LearnV dùng [KaTeX](https://katex.org), [marked](https://marked.js.org), [DOMPurify](https://github.com/cure53/DOMPurify), [Lucide](https://lucide.dev), [Electron](https://www.electronjs.org) và phông Be Vietnam Pro, Patrick Hand. Mỗi thư viện giữ giấy phép riêng của nó.
