import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  Sparkles,
  Target,
  AlertTriangle,
  Check,
} from 'lucide-react';
import type {
  DailyPlanData,
  DailyTask,
  MistakesData,
  ProfileData,
  ProgressData,
  RoadmapData,
  StudyContentData,
  ReadingContentData,
  StudyLogEntry,
} from '../types';
import { daysBetween, getTodayIso } from '../lib/api';

interface DashboardViewProps {
  profile: ProfileData;
  roadmap: RoadmapData;
  dailyPlan: DailyPlanData;
  progress: ProgressData;
  mistakes: MistakesData;
  studyContent: StudyContentData;
  readingContent: ReadingContentData;
  onToggleTask: (taskId: string) => void;
  onNavigate: (tab: 'dashboard' | 'reading' | 'study' | 'mistakes' | 'roadmap', targetId?: string) => void;
  onSaveDailyLog: (entry: StudyLogEntry) => void;
}

const CATEGORY_META: Record<DailyTask['category'], { label: string; badge: string }> = {
  reading: { label: 'Đọc hiểu', badge: 'bg-[#FDF0EE] text-[#B83B2A] border-[#F3CBC5]' },
  kanji: { label: 'Kanji', badge: 'bg-[#EDF2F8] text-[#1E3A5F] border-[#CAD8EA]' },
  vocab: { label: 'Từ vựng & Liên từ', badge: 'bg-[#EEF6F2] text-[#236B4C] border-[#C4E2D3]' },
  grammar: { label: 'Ngữ pháp', badge: 'bg-[#FBF5E8] text-[#9A670A] border-[#EDD8A8]' },
  listening: { label: 'Nghe hiểu', badge: 'bg-[#F2EFFA] text-[#5C3FA3] border-[#D8CEF2]' },
  review: { label: 'Ôn tập / Sổ lỗi', badge: 'bg-[#F3F1EC] text-[#4B5563] border-[#DDD7CB]' },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  roadmap,
  dailyPlan,
  progress,
  mistakes,
  studyContent,
  readingContent,
  onToggleTask,
  onNavigate,
  onSaveDailyLog,
}) => {
  const today = getTodayIso();
  const daysLeft = daysBetween(today, profile.examDate);
  const completedTasks = dailyPlan.tasks.filter((t) => t.completed).length;
  const totalTasks = dailyPlan.tasks.length;
  const completedMinutes = dailyPlan.tasks
    .filter((t) => t.completed)
    .reduce((acc, t) => acc + t.minutes, 0);
  const taskPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalStudyItems =
    studyContent.kanji.length + studyContent.vocab.length + studyContent.grammar.length;
  const masteredItems = Object.values(progress.srs).filter((r) => r.level >= 3).length;
  const weakItems = Object.values(progress.srs).filter((r) => r.weak || r.level === 1).length;
  const readingDone = Object.values(progress.readingResults).filter((r) => r.completed).length;
  const openMistakes = mistakes.entries.filter((m) => !m.resolved).length;

  const existingTodayLog = progress.studyLogs.find((l) => l.date === dailyPlan.date);
  const [logMinutes, setLogMinutes] = useState<number>(
    existingTodayLog?.minutes ?? (completedMinutes || dailyPlan.totalTargetMinutes)
  );
  const [logMood, setLogMood] = useState<'great' | 'good' | 'tough'>(
    existingTodayLog?.mood ?? 'good'
  );
  const [logNote, setLogNote] = useState<string>(existingTodayLog?.note ?? '');
  const [logSavedBanner, setLogSavedBanner] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    const readingEntries = Object.values(progress.readingResults);
    const readingCorrect = readingEntries.reduce((s, r) => s + r.bestScore, 0);
    const readingTotal = readingEntries.reduce((s, r) => s + r.totalQuestions, 0);
    const itemsReviewed = Object.values(progress.srs).filter(
      (r) => r.lastReviewed === dailyPlan.date
    ).length;

    onSaveDailyLog({
      date: dailyPlan.date,
      minutes: Number(logMinutes) || 0,
      tasksCompleted: completedTasks,
      totalTasks,
      readingCorrect,
      readingTotal,
      itemsReviewed,
      mood: logMood,
      note: logNote.trim(),
    });
    setLogSavedBanner(true);
    setTimeout(() => setLogSavedBanner(false), 3000);
  };

  const handleCopyAiPrompt = () => {
    const prompt = `Hãy đọc toàn bộ tiến độ hiện tại của tôi trong C:\\Users\\VIT02\\Documents\\Personal Storage\\1_Projects\\OnDevProject\\jlpt-n3-web\\data\\ và Google Sheet JLPT N3 (${profile.googleSheet.spreadsheetId}) theo đúng hướng dẫn trong AI_STUDY_GUIDE.md. Sau đó:\n1. Nhận xét tiến độ & các mục yếu / Sổ lỗi sai của tôi.\n2. Cập nhật kế hoạch học ngày hôm nay (data/daily-plan.json) và thêm bài luyện Đọc hiểu / Kanji / Từ vựng / Ngữ pháp mới nếu cần.\n3. Đồng bộ lại toàn bộ lên Google Sheet và cập nhật lộ trình.`;
    navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  const currentPhase = roadmap.phases.find((p) => p.id === roadmap.currentPhaseId);

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <div className="rounded-2xl bg-[#1E3A5F] text-white p-6 md:p-7 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-64 opacity-10 pointer-events-none select-none flex items-center justify-end pr-6">
          <span className="font-jp-serif text-[120px] font-bold leading-none">読解</span>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>
                Tuần {dailyPlan.weekNumber}/27 · {dailyPlan.date}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              {dailyPlan.aiHeadline}
            </h1>
            <p className="text-sm md:text-[15px] text-slate-200 leading-relaxed">
              {dailyPlan.aiCoachNote}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {dailyPlan.focusTags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-white/12 border border-white/20 px-2.5 py-1 rounded-md text-slate-100"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Exam Countdown Card */}
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4 min-w-[230px] shrink-0">
            <div className="flex items-center justify-between text-xs text-slate-200 mb-1">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                JLPT N3 · 04/07/2027
              </span>
              <span className="font-semibold text-amber-300">{profile.targetScore}</span>
            </div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-4xl font-extrabold tracking-tight">{daysLeft}</span>
              <span className="text-sm text-slate-200">ngày còn lại</span>
            </div>
            <div className="text-xs text-slate-200/90 mt-2 pt-2 border-t border-white/15 flex items-center justify-between gap-2">
              <a
                href={profile.googleSheet.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-amber-200 hover:text-white transition font-medium"
              >
                Mở Google Sheet
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={handleCopyAiPrompt}
                className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer"
                title="Copy câu lệnh để gửi AI mỗi ngày"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    Đã copy
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Prompt AI
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E7E2D8] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Tiến độ hôm nay</span>
            <Target className="w-4 h-4 text-[#1E3A5F]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#1C1F26]">
              {completedTasks}/{totalTasks}
            </span>
            <span className="text-xs text-slate-500">nhiệm vụ ({taskPercent}%)</span>
          </div>
          <div className="mt-2.5 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2E7D5B] rounded-full transition-all duration-300"
              style={{ width: `${taskPercent}%` }}
            />
          </div>
        </div>

        <div
          onClick={() => onNavigate('reading')}
          className="bg-white rounded-xl border border-[#E7E2D8] p-4 hover:border-[#C94A38]/60 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Đọc hiểu đã luyện</span>
            <BookOpen className="w-4 h-4 text-[#C94A38]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#1C1F26]">
              {readingDone}/{readingContent.passages.length}
            </span>
            <span className="text-xs text-slate-500">bài hoàn thành</span>
          </div>
          <p className="mt-2 text-xs text-[#C94A38] font-medium">
            Ưu tiên số 1 · Tách khung S–V →
          </p>
        </div>

        <div
          onClick={() => onNavigate('study')}
          className="bg-white rounded-xl border border-[#E7E2D8] p-4 hover:border-[#1E3A5F]/60 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Kho SRS N3</span>
            <Flame className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#1C1F26]">
              {masteredItems}/{totalStudyItems}
            </span>
            <span className="text-xs text-slate-500">mục chắc tay</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {weakItems > 0 ? `${weakItems} mục đánh dấu cần ôn lại` : 'Chưa có mục yếu mới'}
          </p>
        </div>

        <div
          onClick={() => onNavigate('mistakes')}
          className="bg-white rounded-xl border border-[#E7E2D8] p-4 hover:border-amber-500/60 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Sổ lỗi sai đang mở</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#1C1F26]">{openMistakes}</span>
            <span className="text-xs text-slate-500">vấn đề cần vá</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">AI đọc mỗi sáng để chỉnh bài →</p>
        </div>
      </div>

      {/* Main Split: Today Checklist + Daily Log / Phase Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Checklist (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E7E2D8] p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EFECE5]">
            <div>
              <h2 className="text-lg font-bold text-[#1C1F26]">Kế hoạch học hôm nay</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Mục tiêu: {dailyPlan.totalTargetMinutes} phút · Đã hoàn thành ~{completedMinutes} phút · Mọi tích chọn tự lưu thẳng vào mã nguồn
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EDF2F8] text-[#1E3A5F]">
              {dailyPlan.dayType === 'weekday' ? 'Ngày thường' : 'Cuối tuần'}
            </span>
          </div>

          <div className="divide-y divide-[#F1EEE8] mt-2">
            {dailyPlan.tasks.map((task) => {
              const meta = CATEGORY_META[task.category];
              return (
                <div
                  key={task.id}
                  className={`py-4 flex items-start gap-3.5 transition ${
                    task.completed ? 'opacity-65' : ''
                  }`}
                >
                  <button
                    onClick={() => onToggleTask(task.id)}
                    className="mt-0.5 shrink-0 text-[#1E3A5F] hover:scale-105 transition cursor-pointer"
                    aria-label="Đánh dấu hoàn thành"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-[#2E7D5B]" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-300 hover:text-[#1E3A5F]" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="w-3.5 h-3.5" />
                        {task.minutes} phút
                      </span>
                    </div>
                    <h3
                      className={`font-semibold text-[15px] ${
                        task.completed ? 'line-through text-slate-500' : 'text-[#1C1F26]'
                      }`}
                    >
                      {task.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {task.description}
                    </p>
                  </div>

                  {task.targetTab && task.targetTab !== 'dashboard' && (
                    <button
                      onClick={() => onNavigate(task.targetTab!, task.targetId)}
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] bg-[#EDF2F8] hover:bg-[#1E3A5F] hover:text-white px-3 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      Vào học
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Daily Check-in Log + Current Phase Card */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#E7E2D8] p-5">
            <h2 className="text-base font-bold text-[#1C1F26]">Chốt Nhật ký học hôm nay</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lưu cảm nhận & thời gian thực học để sáng mai AI đọc và điều chỉnh lộ trình.
            </p>

            <form onSubmit={handleSaveLog} className="space-y-3.5 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Thời gian học thực tế (phút)
                </label>
                <input
                  type="number"
                  min={0}
                  max={480}
                  value={logMinutes}
                  onChange={(e) => setLogMinutes(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#DDD7CB] px-3 py-2 text-sm focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Cảm giác hôm nay
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'great', label: 'Rất mượt' },
                      { id: 'good', label: 'Ổn áp' },
                      { id: 'tough', label: 'Hơi đuối' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLogMood(opt.id)}
                      className={`py-1.5 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                        logMood === opt.id
                          ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                          : 'bg-[#FAF8F4] text-slate-600 border-[#E7E2D8] hover:border-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Ghi chú gửi AI cho ngày mai
                </label>
                <textarea
                  rows={3}
                  value={logNote}
                  onChange={(e) => setLogNote(e.target.value)}
                  placeholder="Ví dụ: Hôm nay đọc bài Email hiểu 90%, nhưng vẫn hay quên chữ 変更 và hay khựng chỗ mệnh đề bổ nghĩa dài..."
                  className="w-full rounded-lg border border-[#DDD7CB] px-3 py-2 text-sm focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#2E7D5B] hover:bg-[#24664A] text-white font-semibold text-sm py-2.5 rounded-lg transition cursor-pointer"
              >
                Lưu Nhật ký vào mã nguồn
              </button>

              {logSavedBanner && (
                <p className="text-xs text-[#2E7D5B] font-medium text-center">
                  ✓ Đã ghi vào data/progress.json thành công!
                </p>
              )}
            </form>
          </div>

          {currentPhase && (
            <div className="bg-white rounded-2xl border border-[#E7E2D8] p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1E3A5F]">
                  {currentPhase.code} · {currentPhase.weeksRange}
                </span>
                <button
                  onClick={() => onNavigate('roadmap')}
                  className="text-xs font-semibold text-[#C94A38] hover:underline cursor-pointer"
                >
                  Xem đủ 27 tuần →
                </button>
              </div>
              <h3 className="font-bold text-[15px] text-[#1C1F26] mt-1">{currentPhase.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                {currentPhase.focus}
              </p>
              <div className="mt-3 pt-3 border-t border-[#F1EEE8] space-y-1.5 text-xs text-slate-600">
                <div>
                  <strong className="text-[#1C1F26]">Đọc hiểu:</strong> {currentPhase.weeklyTargets.reading}
                </div>
                <div>
                  <strong className="text-[#1C1F26]">Kanji:</strong> {currentPhase.weeklyTargets.kanji}
                </div>
                <div>
                  <strong className="text-[#1C1F26]">Nghe (duy trì):</strong> {currentPhase.weeklyTargets.listening}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
