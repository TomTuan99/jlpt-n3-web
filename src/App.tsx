import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  ExternalLink,
  HardDrive,
  LayoutDashboard,
  Layers,
  RefreshCw,
} from 'lucide-react';
import type {
  AppDataBundle,
  MistakeEntry,
  RoadmapWeek,
  StudyLogEntry,
} from './types';
import { addDaysIso, fetchAllData, getTodayIso, saveDataFile } from './lib/api';
import { DashboardView } from './components/DashboardView';
import { ReadingLabView } from './components/ReadingLabView';
import { StudyHubView } from './components/StudyHubView';
import { RoadmapView } from './components/RoadmapView';
import { MistakesView } from './components/MistakesView';

type TabId = 'dashboard' | 'reading' | 'study' | 'roadmap' | 'mistakes';

export function App() {
  const [data, setData] = useState<AppDataBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [targetId, setTargetId] = useState<string | undefined>(undefined);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const bundle = await fetchAllData();
      setData(bundle);
      setError(null);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const flashSaved = (label: string) => {
    setSaveToast(label);
    window.setTimeout(() => setSaveToast(null), 2200);
  };

  const handleNavigate = (tab: TabId, nextTargetId?: string) => {
    setActiveTab(tab);
    setTargetId(nextTargetId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleTask = async (taskId: string) => {
    if (!data) return;
    const updatedTasks = data['daily-plan'].tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            completed: !t.completed,
            completedAt: !t.completed ? new Date().toISOString() : undefined,
          }
        : t
    );
    const nextPlan = { ...data['daily-plan'], tasks: updatedTasks };
    setData({ ...data, 'daily-plan': nextPlan });
    await saveDataFile('daily-plan', nextPlan);
    flashSaved('Đã lưu data/daily-plan.json');
  };

  const handleSaveDailyLog = async (entry: StudyLogEntry) => {
    if (!data) return;
    const others = data.progress.studyLogs.filter((l) => l.date !== entry.date);
    const nextProgress = {
      ...data.progress,
      studyLogs: [entry, ...others].sort((a, b) => b.date.localeCompare(a.date)),
    };
    setData({ ...data, progress: nextProgress });
    await saveDataFile('progress', nextProgress);
    flashSaved('Đã lưu Nhật ký vào data/progress.json');
  };

  const handleSaveReadingResult = async (
    passageId: string,
    score: number,
    total: number,
    timeSec: number
  ) => {
    if (!data) return;
    const prev = data.progress.readingResults[passageId];
    const nextProgress = {
      ...data.progress,
      readingResults: {
        ...data.progress.readingResults,
        [passageId]: {
          completed: true,
          bestScore: prev ? Math.max(prev.bestScore, score) : score,
          totalQuestions: total,
          attempts: (prev?.attempts ?? 0) + 1,
          lastTimeSec: timeSec,
          lastCompletedAt: new Date().toISOString(),
        },
      },
    };
    setData({ ...data, progress: nextProgress });
    await saveDataFile('progress', nextProgress);
    flashSaved('Đã lưu kết quả Đọc hiểu vào data/progress.json');
  };

  const handleRateSrs = async (itemId: string, level: number) => {
    if (!data) return;
    const today = getTodayIso();
    const intervalMap: Record<number, number> = { 1: 1, 2: 2, 3: 5, 4: 14 };
    const prev = data.progress.srs[itemId];
    const nextRecord = {
      level,
      nextReview: addDaysIso(today, intervalMap[level] ?? 1),
      reviews: (prev?.reviews ?? 0) + 1,
      weak: level === 1 ? true : prev?.weak ?? false,
      lastReviewed: today,
    };
    const nextProgress = {
      ...data.progress,
      srs: { ...data.progress.srs, [itemId]: nextRecord },
    };
    setData({ ...data, progress: nextProgress });
    await saveDataFile('progress', nextProgress);
    flashSaved('Đã lưu tiến độ SRS');
  };

  const handleToggleWeak = async (itemId: string) => {
    if (!data) return;
    const today = getTodayIso();
    const prev = data.progress.srs[itemId] ?? {
      level: 0,
      nextReview: today,
      reviews: 0,
      weak: false,
    };
    const nextProgress = {
      ...data.progress,
      srs: {
        ...data.progress.srs,
        [itemId]: { ...prev, weak: !prev.weak },
      },
    };
    setData({ ...data, progress: nextProgress });
    await saveDataFile('progress', nextProgress);
    flashSaved('Đã cập nhật đánh dấu mục yếu');
  };

  const handleUpdateWeekStatus = async (
    weekNum: number,
    status: RoadmapWeek['status']
  ) => {
    if (!data) return;
    const nextWeeks = data.roadmap.weeks.map((w) =>
      w.week === weekNum ? { ...w, status } : w
    );
    const currentWeekObj = nextWeeks.find((w) => w.status === 'current');
    const nextRoadmap = {
      ...data.roadmap,
      currentWeek: currentWeekObj?.week ?? data.roadmap.currentWeek,
      currentPhaseId: currentWeekObj?.phaseId ?? data.roadmap.currentPhaseId,
      weeks: nextWeeks,
    };
    setData({ ...data, roadmap: nextRoadmap });
    await saveDataFile('roadmap', nextRoadmap);
    flashSaved('Đã lưu data/roadmap.json');
  };

  const handleAddMistake = async (entry: MistakeEntry) => {
    if (!data) return;
    const nextMistakes = {
      entries: [entry, ...data.mistakes.entries],
    };
    setData({ ...data, mistakes: nextMistakes });
    await saveDataFile('mistakes', nextMistakes);
    flashSaved('Đã ghi vào data/mistakes.json');
  };

  const handleToggleResolveMistake = async (id: string) => {
    if (!data) return;
    const nextMistakes = {
      entries: data.mistakes.entries.map((m) =>
        m.id === id
          ? {
              ...m,
              resolved: !m.resolved,
              resolvedAt: !m.resolved ? getTodayIso() : undefined,
            }
          : m
      ),
    };
    setData({ ...data, mistakes: nextMistakes });
    await saveDataFile('mistakes', nextMistakes);
    flashSaved('Đã cập nhật Sổ lỗi sai');
  };

  const handleDeleteMistake = async (id: string) => {
    if (!data) return;
    const nextMistakes = {
      entries: data.mistakes.entries.filter((m) => m.id !== id),
    };
    setData({ ...data, mistakes: nextMistakes });
    await saveDataFile('mistakes', nextMistakes);
    flashSaved('Đã xóa khỏi Sổ lỗi sai');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F5F0] text-[#1E3A5F] font-semibold">
        Đang nạp dữ liệu lộ trình JLPT N3...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F5F0] p-6">
        <div className="bg-white border border-rose-200 rounded-2xl p-6 max-w-md space-y-3">
          <h1 className="font-bold text-rose-700">Lỗi tải dữ liệu local</h1>
          <p className="text-sm text-slate-600">{error}</p>
          <button
            onClick={loadData}
            className="bg-[#1E3A5F] text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  const openMistakesCount = data.mistakes.entries.filter((m) => !m.resolved).length;

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'dashboard', label: 'Hôm nay', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'reading', label: 'Phòng Đọc hiểu', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'study', label: 'Kanji · Từ · NP', icon: <Layers className="w-4 h-4" /> },
    { id: 'roadmap', label: 'Lộ trình 27 tuần', icon: <Compass className="w-4 h-4" /> },
    {
      id: 'mistakes',
      label: 'Sổ lỗi sai',
      icon: <AlertTriangle className="w-4 h-4" />,
      badge: openMistakesCount,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E7E2D8]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1E3A5F] text-white flex items-center justify-center font-jp-serif font-bold text-lg">
              N3
            </div>
            <div>
              <div className="font-bold text-sm md:text-base text-[#1C1F26] leading-tight">
                JLPT N3 Mastery Hub
              </div>
              <div className="text-[11px] text-slate-500 hidden sm:block">
                N4 → N3 · Thi 04/07/2027 · Đọc hiểu là trọng tâm
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#1E3A5F] text-white'
                    : 'text-slate-600 hover:bg-[#FAF8F4] hover:text-[#1C1F26]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      activeTab === item.id
                        ? 'bg-[#C94A38] text-white'
                        : 'bg-[#FDF0EE] text-[#B83B2A]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-[#2E7D5B] bg-[#EEF6F2] px-2.5 py-1 rounded-full"
              title="Mọi thay đổi tự động ghi trực tiếp vào thư mục data/ trong mã nguồn"
            >
              <HardDrive className="w-3.5 h-3.5" />
              Lưu trực tiếp mã nguồn
            </span>
            <button
              onClick={loadData}
              className="p-2 rounded-lg border border-[#E7E2D8] text-slate-600 hover:text-[#1E3A5F] hover:bg-[#FAF8F4] transition cursor-pointer"
              title="Tải lại dữ liệu từ mã nguồn (sau khi AI vừa cập nhật kế hoạch mới)"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <a
              href={data.profile.googleSheet.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-lg border border-[#E7E2D8] text-[#1E3A5F] hover:bg-[#EDF2F8] transition"
            >
              Sheet
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Mobile / Tablet Nav */}
        <div className="lg:hidden border-t border-[#F1EEE8] px-3 py-2 flex gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#1E3A5F] text-white'
                  : 'text-slate-600 bg-[#FAF8F4]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            profile={data.profile}
            roadmap={data.roadmap}
            dailyPlan={data['daily-plan']}
            progress={data.progress}
            mistakes={data.mistakes}
            studyContent={data['content-study']}
            readingContent={data['content-reading']}
            onToggleTask={handleToggleTask}
            onNavigate={handleNavigate}
            onSaveDailyLog={handleSaveDailyLog}
          />
        )}
        {activeTab === 'reading' && (
          <ReadingLabView
            readingContent={data['content-reading']}
            progress={data.progress}
            initialPassageId={targetId}
            onSaveReadingResult={handleSaveReadingResult}
            onAddMistake={handleAddMistake}
          />
        )}
        {activeTab === 'study' && (
          <StudyHubView
            studyContent={data['content-study']}
            progress={data.progress}
            initialSubTab={targetId}
            onRateSrs={handleRateSrs}
            onToggleWeak={handleToggleWeak}
          />
        )}
        {activeTab === 'roadmap' && (
          <RoadmapView
            roadmap={data.roadmap}
            onUpdateWeekStatus={handleUpdateWeekStatus}
          />
        )}
        {activeTab === 'mistakes' && (
          <MistakesView
            mistakes={data.mistakes}
            onAddMistake={handleAddMistake}
            onToggleResolve={handleToggleResolveMistake}
            onDeleteMistake={handleDeleteMistake}
          />
        )}
      </main>

      {/* Auto-save Toast */}
      {saveToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1E3A5F] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-emerald-300" />
          <span>{saveToast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
