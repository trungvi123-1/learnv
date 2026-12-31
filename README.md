<div align="center">

<img src="logo/learnv-icon.svg" width="88" alt="">

# LearnV

**Cả góc học tập trong một tệp duy nhất.**<br>
Thẻ ghi nhớ, bài kiểm tra, lịch học, điểm số và một gia sư AI biết bạn đang yếu chỗ nào.

[![Bộ cài Windows](https://github.com/trungvi123-1/learnv/actions/workflows/windows.yml/badge.svg?branch=main)](https://github.com/trungvi123-1/learnv/actions/workflows/windows.yml)
![Phiên bản 9](https://img.shields.io/badge/phi%C3%AAn_b%E1%BA%A3n-9-4b259f)
![Dùng không cần mạng](https://img.shields.io/badge/kh%C3%B4ng_c%E1%BA%A7n-m%E1%BA%A1ng-4b259f)
![Năm ngôn ngữ](https://img.shields.io/badge/ng%C3%B4n_ng%E1%BB%AF-Vi%E1%BB%87t_%C2%B7_Anh_%C2%B7_Trung_%C2%B7_Nh%E1%BA%ADt_%C2%B7_H%C3%A0n-4b259f)

[Tính năng](#tính-năng) · [Cài đặt](#cài-đặt) · [Bắt đầu nhanh](#bắt-đầu-nhanh) · [Gia sư AI](#gia-sư-ai) · [Dữ liệu](#dữ-liệu-và-riêng-tư) · [Phát triển](#phát-triển) · [Hướng dẫn đầy đủ](docs/huong-dan.md) · [English](README.en.md)

</div>

![Trang Hôm nay: việc trong ngày, đếm ngược tới kì thi và thời gian tập trung](docs/hom-nay.png)

LearnV giúp học sinh, sinh viên học bài, ôn thi và theo dõi điểm ở cùng một chỗ. Toàn bộ app nằm trong một tệp HTML: mở bằng Chrome hoặc Edge là dùng được, không cần tài khoản và không cần mạng. Gia sư AI là phần tuỳ chọn, chạy bằng API key của chính bạn.

## Tính năng

| Phần | Bạn làm được gì |
| --- | --- |
| **Thẻ ghi nhớ** | Sáu cách học: Lật thẻ, Học, Kiểm tra, Ghép thẻ, Bắn mực và Ôn giãn cách. Có cả thẻ sơ đồ để gắn tên lên hình |
| **Bài kiểm tra** | Tự chọn số câu, thời gian và dạng câu. Hết giờ tự nộp, có biểu đồ tiến bộ qua từng lần |
| **Thư mục và nhãn môn** | Cây thư mục nhiều tầng, kéo thả, dán nhãn màu theo môn |
| **Gia sư AI** | Hỏi bài, giao bài theo chỗ yếu, chấm bài, tạo thẻ từ ảnh hoặc PDF, xếp lịch học |
| **Quản lý việc học** | Lịch học, việc cần làm, đồng hồ tập trung, ghi chú, sổ lỗi sai, điểm số và thống kê |
| **Công thức** | Toán với `$\frac{1}{2}$`, hoá học với `$\ce{H2O}$` |
| **Riêng tư** | Dữ liệu nằm trên máy bạn. App chỉ ra mạng khi bạn dùng AI |

<table>
<tr>
<td width="50%"><img src="docs/the-ghi-nho.png" alt="Danh sách bộ thẻ với thư mục và nhãn môn"></td>
<td width="50%"><img src="docs/tao-kiem-tra.png" alt="Cửa sổ tạo bài kiểm tra"></td>
</tr>
<tr>
<td align="center">Thẻ ghi nhớ</td>
<td align="center">Tạo bài kiểm tra</td>
</tr>
</table>

## Cài đặt

### Mở bằng trình duyệt (khuyên dùng)

1. Mở [`learnv.html`](learnv.html), bấm nút **Download raw file**.
2. Cất vào một thư mục cố định, ví dụ `Documents`.
3. Mở bằng **Chrome** hoặc **Edge**.

### Cài thành app Windows

Dành cho Windows 10 và 11 bản 64-bit. Bước đầu cần đăng nhập GitHub.

1. Vào [Actions › Bộ cài Windows](https://github.com/trungvi123-1/learnv/actions/workflows/windows.yml), mở lần chạy mới nhất có dấu tích xanh.
2. Kéo xuống mục **Artifacts**, tải **LearnV-Setup** rồi giải nén.
3. Chạy `LearnV-Setup-9.exe`. Không cần quyền quản trị.

> [!NOTE]
> Bộ cài chưa có chữ ký số nên Windows có thể hiện cảnh báo "không rõ nhà phát hành". Chỉ chạy tệp bạn tự tải từ kho này.

## Bắt đầu nhanh

1. Ở màn hình đầu, điền tên, lớp, mục tiêu và chọn môn, rồi bấm **Mở vở**. Muốn xem trước thì bấm **Xem thử với dữ liệu mẫu**.
2. Vào **Thẻ ghi nhớ › Tạo bộ thẻ**, gõ tên bộ và vài thẻ đầu tiên.
3. Bấm **Xong, về bộ thẻ**, rồi chọn **Học**.

[Hướng dẫn đầy đủ](docs/huong-dan.md) có mọi cách tạo thẻ, các chế độ học, phím tắt và câu hỏi thường gặp.

## Gia sư AI

LearnV không bán và không kèm AI. Bạn dùng key của mình và trả tiền thẳng cho nhà cung cấp theo lượng dùng. Các phần khác không cần key.

1. Vào **Cài đặt › Kết nối AI**, chọn nhà cung cấp.
2. Bấm **Lấy API key** để mở trang tạo key, rồi chép key về.
3. Dán key và bấm **Lưu và kiểm tra**.

| Nhà cung cấp | Đọc ảnh | Đọc PDF |
| --- | :---: | :---: |
| Claude (Anthropic) | có | có |
| Gemini (Google) | có | có |
| ChatGPT (OpenAI) | có | không |
| Khác: OpenRouter, Groq, DeepSeek, Ollama… | tuỳ model | không |

Trang **AI hiểu tôi** cho xem nguyên văn hồ sơ được gửi đi, và cho sửa hoặc xoá từng điều. AI có thể sai, nên đối chiếu lại những đáp án quan trọng.

> [!IMPORTANT]
> Đừng gửi key cho ai, đừng dán key trên máy dùng chung, và nên đặt giới hạn chi tiêu trong tài khoản API.

## Dữ liệu và riêng tư

- Dữ liệu nằm trên máy bạn và **không tự đồng bộ** giữa các máy, các trình duyệt, hay giữa trình duyệt và app Windows.
- Xoá dữ liệu duyệt web là mất dữ liệu của bản trình duyệt. Đừng dùng tab ẩn danh.
- **Cài đặt › Tải bản sao lưu** lưu mọi thứ thành một tệp, nên làm mỗi tuần. Tệp này không chứa API key.
- Đổi máy thì mở bản sao lưu ở **Cài đặt › Khôi phục từ tệp**.

## Phát triển

Cần Node.js 22. Đóng gói Windows cần thêm [NSIS](https://nsis.sourceforge.io).

```sh
npm ci
npm run build                     # ghép src/ thành learnv.html
npx playwright install chromium   # tải trình duyệt cho bài thử, làm một lần
npm test                          # chạy toàn bộ bài thử
npm run desktop                   # tạo bộ cài Windows trong dist/
```

| Nơi | Bên trong có gì |
| --- | --- |
| [`src`](src) | Mã chính, đánh số theo thứ tự ghép |
| [`src/lang`](src/lang) | Bản dịch Anh, Trung, Nhật, Hàn |
| [`desktop`](desktop) | Vỏ app Windows (Electron) và kịch bản cài đặt |
| [`tests`](tests) | Bài thử tự động |
| [`build.mjs`](build.mjs), [`i18n.mjs`](i18n.mjs) | Ghép mọi thứ thành một tệp, và tách chữ giao diện khỏi mã |

**Sửa chữ trên giao diện:** viết thẳng tiếng Việt trong mã, rồi thêm bản dịch vào bốn tệp ở `src/lang`. Thiếu câu nào, lệnh build sẽ dừng và chỉ ra câu đó.

**Tự động hoá:** mỗi lần đẩy lên nhánh `main`, GitHub đóng gói bộ cài trên Windows, cài thử rồi mở app kiểm tra.

## Giấy phép

Giữ mọi quyền. Hãy hỏi chủ kho trước khi sao chép hoặc phát hành lại.

LearnV dùng [KaTeX](https://katex.org), [marked](https://marked.js.org), [DOMPurify](https://github.com/cure53/DOMPurify), [Lucide](https://lucide.dev), [Electron](https://www.electronjs.org) cùng phông Be Vietnam Pro và Patrick Hand. Mỗi thứ giữ giấy phép riêng, xem trong [`licenses`](licenses).
