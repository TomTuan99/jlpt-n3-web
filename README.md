# JLPT N3 Mastery Hub (Lộ trình 2026–2027)

Web học tiếng Nhật cá nhân hóa cho mục tiêu **JLPT N3 (04/07/2027 — 120+/180)**, tập trung khắc phục điểm yếu **Đọc hiểu** (Kanji đọc hiểu, từ vựng/liên từ, phân tích cấu trúc câu dài S–V–M–C) và đồng bộ hai chiều với Google Sheets.

## Cách chạy trên máy bất kỳ

1. Cài [Node.js](https://nodejs.org/) (phiên bản 20+ trở lên).
2. Mở terminal trong thư mục `jlpt-n3-web` và cài thư viện (chỉ cần chạy lần đầu):
   ```powershell
   npm install
   ```
3. Khởi động web bằng cách **nhấp đúp** file `start-jlpt-web.bat` hoặc chạy:
   ```powershell
   npm run dev
   ```
4. Mở trình duyệt tại **http://localhost:5173/**.

## Lưu trữ dữ liệu & Đồng bộ AI hàng ngày

- Mọi thao tác trên web tự động ghi thẳng vào thư mục `data/` (`daily-plan.json`, `progress.json`, `mistakes.json`, `roadmap.json`...).
- Xem hướng dẫn chi tiết cho AI hàng ngày tại `AI_STUDY_GUIDE.md`.
- Google Sheet đồng bộ: https://docs.google.com/spreadsheets/d/1X3TeT9dqCSsB1iRKgNAfSe8qBn4HH8Kyv1Ps9E1o6x0/edit
