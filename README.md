# Ôn thi tiếng Nhật (NT)

Web tĩnh gồm nhiều side, deploy trên Vercel:

1. **Từ vựng** – trắc nghiệm đọc dữ liệu từ `Bo_cau_hoi_Tong_hop_Tu_vung.xlsx` (353 câu, 12 chủ đề).
   Mỗi câu có 4 lựa chọn A–D, hiển thị nghĩa từ vựng sau khi trả lời, hỗ trợ trộn câu/đáp án,
   xem lại câu sai và phím tắt.
2. **Thư tín thương mại** (`thu-tin/`) – ôn thi giữa kì ビジネスメールの書き方: trang kiến thức
   12 phần (có furigana bật/tắt), infographic 依頼 tái sử dụng từ file HTML có sẵn, và 43 câu
   trắc nghiệm dùng chung engine `assets/quiz.js`.

3. **Bài tập N4** (`minna/`) – 117 câu trắc nghiệm theo ngữ pháp Minna no Nihongo bài 38–50:
   trợ từ, ngữ pháp, điền từ, đồng nghĩa, đọc hiểu. Lọc bằng `quiz.html?dang=tro-tu` hoặc
   `quiz.html?bai=38`. Dữ liệu: `data/minna_n4_questions.js`.

4. **Nhân văn – tiếng Việt** (`nhan-van-vi/`) – 400 câu "Chinh phục kiến thức Nhật Bản", 4 chủ đề.
   Dữ liệu: `data/nhan_van_vi_questions.js`.
5. **Nhân văn – tiếng Nhật** (`nhan-van-ja/`) – 700 câu クイズ日本事情 (大阪日本語教育センター), 3 cấp độ,
   có giải thích tiếng Việt, furigana và hình (`assets/nhan-van/`). Dữ liệu: `data/nhan_van_ja_questions.js`.

   Cả hai lọc bằng `quiz.html?bo=2&tu=1&den=20`, `?so=50` (ngẫu nhiên), `?ghi-chu=1`. Trường `a` là đáp án theo
   bảng đáp án gốc; `note` là ghi chú; `fix` là đáp án đúng thực tế ở những câu bảng gốc ghi nhầm (chưa dùng để chấm).

## Cấu trúc

- `index.html` – trang giới thiệu, nút bắt đầu, link sang side Thư tín.
- `quiz.html` – giao diện làm bài từ vựng.
- `assets/styles.css`, `assets/quiz.js` – giao diện và logic (quiz.js dùng chung cho cả 2 side,
  cấu hình qua `window.QUIZ_CONFIG`: `assetBase`, `meanLabel`, `emptyMsg`; hỗ trợ 3–6 lựa chọn).
- `assets/thu-tin.css` – theme navy/cam và style trang kiến thức cho side Thư tín.
- `data/questions.js` – dữ liệu câu hỏi từ vựng (sinh tự động từ Excel).
- `data/thu_tin_questions.js` – 43 câu trắc nghiệm Thư tín (Phần 10–11 của tài liệu ôn thi).
- `thu-tin/index.html` – trang hub Thư tín thương mại.
- `thu-tin/kien-thuc.html` – kiến thức 12 phần (ruby/furigana, mục lục dính, in được).
- `thu-tin/quiz.html` – trắc nghiệm Thư tín.
- `thu-tin/infographic-irai.html` – infographic カテゴリー1 依頼 (Tailwind CDN), copy từ
  `NT Thư tín thương mại/` và thêm thanh điều hướng.
- `NT Thư tín thương mại/` – tài liệu gốc (PDF đã gitignore, HTML infographic gốc).
- `scripts/build_quiz.py` – đọc Excel, sinh `data/questions.js`.
- `scripts/verify_quiz.py` – đối chiếu `data/questions.js` với Excel.

## Cách dùng

1. Cài Python 3 và thư viện `openpyxl`:
   ```
   pip install openpyxl
   ```
2. Sinh và kiểm tra dữ liệu:
   ```
   python scripts/build_quiz.py
   python scripts/verify_quiz.py
   ```
3. Mở `index.html` trong trình duyệt (double-click hoặc kéo thả).

## Phím tắt trong bài làm

- `A` `B` `C` `D` – chọn đáp án.
- `←` / `→` – câu trước / sau.
- `Space` – bỏ qua câu hiện tại.
- `R` – hiện đáp án (cũng tính là bỏ qua).

## Cập nhật dữ liệu

Sửa `Bo_cau_hoi_Tong_hop_Tu_vung.xlsx`, sau đó chạy lại hai script ở bước 2.
