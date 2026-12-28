import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'data');

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, `${name}.json`), 'utf-8'));
}

const profile = readJson('profile');
const roadmap = readJson('roadmap');
const dailyPlan = readJson('daily-plan');
const progress = readJson('progress');
const mistakes = readJson('mistakes');
const readingContent = readJson('content-reading');
const studyContent = readJson('content-study');

const nowIso = new Date().toISOString();
const totalTasks = dailyPlan.tasks.length;
const doneTasks = dailyPlan.tasks.filter((t) => t.completed).length;
const totalStudyItems =
  studyContent.kanji.length + studyContent.vocab.length + studyContent.grammar.length;
const masteredItems = Object.values(progress.srs).filter((r) => r.level >= 3).length;
const weakItems = Object.values(progress.srs).filter((r) => r.weak || r.level === 1).length;
const readingDone = Object.values(progress.readingResults).filter((r) => r.completed).length;
const openMistakes = mistakes.entries.filter((m) => !m.resolved).length;
const totalMinutesLogged = progress.studyLogs.reduce((s, l) => s + (l.minutes || 0), 0);

const overviewRows = [
  ['Mục thông tin', 'Giá trị hiện tại', 'Ghi chú'],
  ['Mục tiêu kỳ thi', `${profile.targetLevel} (Xuất phát: ${profile.currentLevel})`, `Mục tiêu điểm: ${profile.targetScore}`],
  ['Ngày bắt đầu', profile.startDate, 'Tổng lộ trình 27 tuần (4 giai đoạn)'],
  ['Ngày thi dự kiến', profile.examDate, 'JLPT Tháng 7/2027 (Chủ nhật đầu tháng 7)'],
  ['Quỹ thời gian', `${profile.weekdayMinutes} phút/ngày thường · ${profile.weekendMinutes} phút/cuối tuần`, 'Ưu tiên 55% cho Đọc hiểu & Kanji/Từ vựng nền'],
  ['Điểm mạnh', profile.strengths.join('; '), 'Giữ phản xạ nghe nhẹ hàng tuần'],
  ['Điểm yếu trọng tâm', profile.weaknesses.join('; '), profile.readingBottlenecks.join(' | ')],
  ['Tuần hiện tại', `Tuần ${roadmap.currentWeek}/27`, dailyPlan.phaseTitle],
  ['Tiến độ kế hoạch hôm nay', `${doneTasks}/${totalTasks} nhiệm vụ (${dailyPlan.date})`, dailyPlan.aiHeadline],
  ['Bài Đọc hiểu hoàn thành', `${readingDone}/${readingContent.passages.length} bài`, 'Luyện theo cấp độ: Câu dài → Đoạn ngắn → Trung văn → Trường văn'],
  ['Kho SRS (Kanji/Từ/NP)', `${masteredItems}/${totalStudyItems} mục chắc tay`, `${weakItems} mục đánh dấu yếu cần lặp lại`],
  ['Sổ lỗi sai đang mở', `${openMistakes} mục chưa vá`, 'AI đọc mỗi sáng để sinh bài ôn trúng lỗi'],
  ['Tổng thời gian đã ghi nhận', `${totalMinutesLogged} phút`, `${progress.studyLogs.length} ngày đã chốt nhật ký`],
  ['Lần đồng bộ gần nhất', nowIso, 'Đồng bộ tự động từ mã nguồn C:\\Users\\VIT02\\Documents\\Personal Storage\\1_Projects\\OnDevProject\\jlpt-n3-web\\data\\'],
];

const roadmapRows = [
  ['Tuần', 'Giai đoạn', 'Từ ngày', 'Đến ngày', 'Chủ đề chính', 'Trọng tâm Đọc hiểu', 'Mục tiêu Kanji', 'Mục tiêu Từ vựng', 'Mục tiêu Ngữ pháp', 'Trạng thái', 'Ghi chú'],
  ...roadmap.weeks.map((w) => [
    `Tuần ${w.week}`,
    w.phaseId.toUpperCase(),
    w.startDate,
    w.endDate,
    w.theme,
    w.readingFocus,
    w.kanjiTarget,
    w.vocabTarget,
    w.grammarTarget,
    w.status === 'done' ? 'Hoàn thành' : w.status === 'current' ? 'Đang học' : 'Sắp tới',
    w.notes || '',
  ]),
];

const dailyPlanRows = [
  ['Ngày', 'Tuần', 'Mã nhiệm vụ', 'Kỹ năng', 'Thời lượng (phút)', 'Nhiệm vụ', 'Hướng dẫn chi tiết', 'Trạng thái', 'Hoàn thành lúc'],
  ...dailyPlan.tasks.map((t) => [
    dailyPlan.date,
    `Tuần ${dailyPlan.weekNumber}`,
    t.id,
    t.category,
    String(t.minutes),
    t.title,
    t.description,
    t.completed ? 'Hoàn thành' : 'Chưa xong',
    t.completedAt || '',
  ]),
];

const studyLogRows = [
  ['Ngày', 'Số phút học', 'Nhiệm vụ xong', 'Tổng nhiệm vụ', 'Đọc hiểu đúng', 'Tổng câu đọc', 'Mục SRS đã ôn', 'Cảm giác', 'Ghi chú gửi AI'],
  ...(progress.studyLogs.length > 0
    ? progress.studyLogs.map((l) => [
        l.date,
        String(l.minutes),
        String(l.tasksCompleted),
        String(l.totalTasks),
        String(l.readingCorrect),
        String(l.readingTotal),
        String(l.itemsReviewed),
        l.mood,
        l.note || '',
      ])
    : [[profile.startDate, '0', '0', String(totalTasks), '0', '0', '0', 'good', 'Ngày khởi tạo hệ thống JLPT N3 — Chờ chốt nhật ký Ngày 1']]),
];

const mistakeRows = [
  ['ID', 'Ngày', 'Phân loại', 'Nguồn', 'Câu / Mục vướng', 'Lỗi mắc phải', 'Cách hiểu đúng', 'Quy tắc ghi nhớ', 'Trạng thái'],
  ...mistakes.entries.map((m) => [
    m.id,
    m.date,
    m.category,
    m.source,
    m.itemText,
    m.myMistake,
    m.correctUnderstanding,
    m.lessonLearned,
    m.resolved ? 'Đã khắc phục' : 'Chưa xử lý',
  ]),
];

const skillsRows = [
  ['ID', 'Loại', 'Mục học', 'Cách đọc / Cấu trúc', 'Nghĩa tiếng Việt', 'Tuần', 'Cấp SRS (0-4)', 'Mục yếu?', 'Lần ôn kế tiếp', 'Số lần ôn'],
  ...studyContent.kanji.map((k) => {
    const s = progress.srs[k.id] || { level: 0, weak: false, nextReview: '', reviews: 0 };
    return [k.id, 'Kanji', `${k.char} (${k.hanViet})`, `${k.onyomi} / ${k.kunyomi}`, k.meaningVi, String(k.week), String(s.level), s.weak ? 'YES' : 'NO', s.nextReview || '', String(s.reviews)];
  }),
  ...studyContent.vocab.map((v) => {
    const s = progress.srs[v.id] || { level: 0, weak: false, nextReview: '', reviews: 0 };
    return [v.id, v.tag === 'connector' ? 'Liên từ' : 'Từ vựng', v.word, v.reading, v.meaningVi, String(v.week), String(s.level), s.weak ? 'YES' : 'NO', s.nextReview || '', String(s.reviews)];
  }),
  ...studyContent.grammar.map((g) => {
    const s = progress.srs[g.id] || { level: 0, weak: false, nextReview: '', reviews: 0 };
    return [g.id, 'Ngữ pháp', g.pattern, g.formation, g.meaningVi, String(g.week), String(s.level), s.weak ? 'YES' : 'NO', s.nextReview || '', String(s.reviews)];
  }),
];

const batchOps = [
  { op: 'clear', range: 'Overview!A1:Z100' },
  { op: 'write', range: 'Overview!A1', data: overviewRows },
  { op: 'clear', range: 'Roadmap!A1:Z100' },
  { op: 'write', range: 'Roadmap!A1', data: roadmapRows },
  { op: 'clear', range: 'Daily_Plan!A1:Z100' },
  { op: 'write', range: 'Daily_Plan!A1', data: dailyPlanRows },
  { op: 'clear', range: 'Study_Log!A1:Z200' },
  { op: 'write', range: 'Study_Log!A1', data: studyLogRows },
  { op: 'clear', range: 'Mistake_Log!A1:Z200' },
  { op: 'write', range: 'Mistake_Log!A1', data: mistakeRows },
  { op: 'clear', range: 'Skills_Mastery!A1:Z500' },
  { op: 'write', range: 'Skills_Mastery!A1', data: skillsRows },
];

const outPath = process.argv[2] || path.join(rootDir, 'scripts', 'sheet-sync-batch.json');
fs.writeFileSync(outPath, JSON.stringify(batchOps, null, 2), 'utf-8');
console.log(`Generated batch sync payload -> ${outPath}`);
