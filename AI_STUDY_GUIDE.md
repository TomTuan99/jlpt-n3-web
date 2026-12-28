# JLPT N3 Daily AI Coach & Sync Protocol

File này là bản đồ để AI (Antigravity) đọc tiến độ mỗi ngày, đồng bộ 2 chiều với Google Sheets, và sinh kế hoạch ôn tập + bài luyện Đọc hiểu mới trực tiếp vào mã nguồn.

## 1. Thông tin cốt lõi
- **Workspace mã nguồn**: `C:\Users\VIT02\Documents\Personal Storage\1_Projects\OnDevProject\jlpt-n3-web`
- **Google Drive Folder (`JLPT`)**: `1WifeMdwvP2Zdi328ZfyF0d6BQxjtIrt6` (`https://drive.google.com/drive/folders/1WifeMdwvP2Zdi328ZfyF0d6BQxjtIrt6`)
- **Bản sao lưu mã nguồn trên Drive (`jlpt-n3-web-source.zip`)**:
  - ID: `1C5TSag94gTTsmwmrh1JgNXDHfg5CmrTZ`
  - Cập nhật bản mới đè tại chỗ (giữ nguyên link & lịch sử phiên bản): `gdrive mutate update 1C5TSag94gTTsmwmrh1JgNXDHfg5CmrTZ <path-to-zip>`
- **Google Spreadsheet (`JLPT N3 Study Tracker (2026-2027)`)**:
  - ID: `1X3TeT9dqCSsB1iRKgNAfSe8qBn4HH8Kyv1Ps9E1o6x0`
  - URL: `https://docs.google.com/spreadsheets/d/1X3TeT9dqCSsB1iRKgNAfSe8qBn4HH8Kyv1Ps9E1o6x0/edit`
- **Kỳ thi mục tiêu**: JLPT N3 — `2027-07-04` (Mục tiêu đậu chắc `120+/180`)
- **Trình độ xuất phát**: N4 (Nghe mạnh — Đọc hiểu rất yếu do thiếu Kanji/Từ vựng và rối cấu trúc câu dài)
- **Quỹ thời gian**: 60–90 phút/ngày thường, 120–180 phút/cuối tuần.

## 2. Cấu trúc dữ liệu trong mã nguồn (`C:\Users\VIT02\Documents\Personal Storage\1_Projects\OnDevProject\jlpt-n3-web\data\`)
Mọi thao tác trên web (`npm run dev`) được ghi trực tiếp vào các file JSON sau:
- `data/profile.json`: Hồ sơ học viên, ngày thi, liên kết Google Sheet, `lastSyncedAt`.
- `data/roadmap.json`: Lộ trình 4 giai đoạn / 27 tuần.
- `data/daily-plan.json`: Kế hoạch học của ngày hiện tại (AI cập nhật mỗi ngày).
- `data/progress.json`: Trạng thái SRS từng Kanji/Từ vựng/Ngữ pháp, kết quả làm bài Đọc hiểu, và lịch sử `studyLogs`.
- `data/mistakes.json`: Sổ lỗi sai (Mistake Log) học viên ghi lại hoặc lưu từ bài sai.
- `data/content-reading.json`: Ngân hàng bài luyện Đọc hiểu (có Furigana tokens, phân tích cấu trúc câu S/V/M/C, từ vựng và câu hỏi).
- `data/content-study.json`: Ngân hàng Kanji, Từ vựng (đặc biệt Liên từ / từ đọc hiểu), Ngữ pháp N3.

## 3. Quy trình AI chạy mỗi ngày (Daily Check-in)
Khi người dùng nhắn *"Đọc tiến độ và lên kế hoạch học hôm nay"* (hoặc tương tự):

1. **Đọc dữ liệu local**:
   - Đọc `data/daily-plan.json`, `data/progress.json`, `data/mistakes.json`, `data/roadmap.json`, `data/profile.json`.
2. **Đọc Google Sheet** (kiểm tra xem người dùng có ghi chú thêm trên Sheet không):
   - `gsheets readonly read-all 1X3TeT9dqCSsB1iRKgNAfSe8qBn4HH8Kyv1Ps9E1o6x0`
3. **Phân tích tiến độ**:
   - Kiểm tra các nhiệm vụ ngày hôm qua đã hoàn thành hay còn tồn đọng.
   - Rà soát các mục `weak: true` hoặc `level <= 1` trong `data/progress.json` và các lỗi chưa xử lý (`resolved: false`) trong `data/mistakes.json`.
   - Đánh giá độ chính xác và tốc độ Đọc hiểu.
4. **Cập nhật mã nguồn cho ngày hôm nay**:
   - Nếu cần bài đọc hiểu mới hoặc nhóm Kanji/Từ vựng/Ngữ pháp mới: append vào `data/content-reading.json` và `data/content-study.json`.
   - Ghi mới `data/daily-plan.json` cho ngày hôm nay (60–90 phút ngày thường / 120–180 phút cuối tuần, luôn có ít nhất 1 bài luyện cấu trúc câu/Đọc hiểu + ôn mục yếu SRS + xử lý lỗi sai).
   - Cập nhật `data/roadmap.json` (tuần hiện tại, trạng thái `done`/`current`, ghi chú điều chỉnh tiến độ).
   - Cập nhật `googleSheet.lastSyncedAt` trong `data/profile.json`.
5. **Đồng bộ lên Google Sheet (`1X3TeT9dqCSsB1iRKgNAfSe8qBn4HH8Kyv1Ps9E1o6x0`)**:
   - Cập nhật các tab `Overview`, `Roadmap`, `Daily_Plan`, `Study_Log`, `Mistake_Log`, `Skills_Mastery` bằng `gsheets mutate batch` (sử dụng script `scripts/build-sheet-sync.mjs` để tạo JSON batch chuẩn rồi chạy `gsheets mutate batch`).
6. **Báo cáo ngắn gọn cho người dùng**:
   - Tóm tắt tiến độ hôm qua, điểm yếu cần đánh mạnh hôm nay, danh sách nhiệm vụ ngày hôm nay và xác nhận đã cập nhật cả Web lẫn Google Sheet.
