# Ôn thi từ vựng tiếng Nhật

Web trắc nghiệm đọc dữ liệu từ `Bo_cau_hoi_Tong_hop_Tu_vung.xlsx` (353 câu, 12 chủ đề).
Mỗi câu có 4 lựa chọn A–D, hiển thị nghĩa từ vựng sau khi trả lời, hỗ trợ trộn câu/đáp án,
xem lại câu sai và phím tắt.

## Cấu trúc

- `index.html` – trang giới thiệu, nút bắt đầu.
- `quiz.html` – giao diện làm bài.
- `assets/styles.css`, `assets/quiz.js` – giao diện và logic.
- `data/questions.js` – dữ liệu câu hỏi (sinh tự động, đã được gitignore).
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
