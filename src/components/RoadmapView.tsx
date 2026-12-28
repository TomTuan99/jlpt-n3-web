import React, { useState } from 'react';
import { CheckCircle2, Circle, Compass, PlayCircle } from 'lucide-react';
import type { RoadmapData, RoadmapWeek } from '../types';

interface RoadmapViewProps {
  roadmap: RoadmapData;
  onUpdateWeekStatus: (weekNum: number, status: RoadmapWeek['status']) => void;
}

const PHASE_ACCENT = {
  indigo: 'border-t-[#1E3A5F] bg-[#EDF2F8]/50 text-[#1E3A5F]',
  vermilion: 'border-t-[#C94A38] bg-[#FDF0EE]/50 text-[#B83B2A]',
  matcha: 'border-t-[#2E7D5B] bg-[#EEF6F2]/50 text-[#236B4C]',
  amber: 'border-t-[#B87D14] bg-[#FBF5E8]/50 text-[#9A670A]',
};

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  roadmap,
  onUpdateWeekStatus,
}) => {
  const [selectedPhase, setSelectedPhase] = useState<string>('all');

  const doneWeeks = roadmap.weeks.filter((w) => w.status === 'done').length;
  const filteredWeeks =
    selectedPhase === 'all'
      ? roadmap.weeks
      : roadmap.weeks.filter((w) => w.phaseId === selectedPhase);

  const cycleStatus = (current: RoadmapWeek['status']): RoadmapWeek['status'] => {
    if (current === 'upcoming') return 'current';
    if (current === 'current') return 'done';
    return 'upcoming';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E7E2D8] p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1E3A5F]">
            <Compass className="w-4 h-4" />
            Lộ trình N4 → N3 (27 tuần · 28/12/2026 → 04/07/2027)
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-[#1C1F26] mt-1">
            Chiến lược 4 giai đoạn — Tập trung bứt phá Đọc hiểu
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Phân bổ nguồn lực: 55% Đọc hiểu & Kanji/Từ vựng nền · 30% Ngữ pháp Đọc hiểu · 15% Nghe duy trì.
          </p>
        </div>

        <div className="bg-[#FAF8F4] border border-[#E7E2D8] rounded-xl px-4 py-3 text-right">
          <div className="text-xs text-slate-500">Tiến độ lộ trình</div>
          <div className="text-2xl font-extrabold text-[#1E3A5F]">
            Tuần {roadmap.currentWeek}/27
          </div>
          <div className="text-xs text-[#2E7D5B] font-semibold">
            {doneWeeks} tuần đã hoàn tất
          </div>
        </div>
      </div>

      {/* 4 Phase Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {roadmap.phases.map((phase) => {
          const isCurrent = phase.id === roadmap.currentPhaseId;
          const isSelected = selectedPhase === phase.id;
          return (
            <button
              key={phase.id}
              onClick={() =>
                setSelectedPhase((prev) => (prev === phase.id ? 'all' : phase.id))
              }
              className={`text-left bg-white rounded-2xl border border-[#E7E2D8] border-t-4 p-4 transition cursor-pointer flex flex-col justify-between ${
                PHASE_ACCENT[phase.color].split(' ')[0]
              } ${isSelected ? 'ring-2 ring-[#1E3A5F]' : 'hover:shadow-sm'}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {phase.code}
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1E3A5F] text-white">
                      ĐANG HỌC
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-sm text-[#1C1F26] mt-1">{phase.title}</h3>
                <div className="text-xs text-slate-500 mt-0.5">
                  {phase.weeksRange} · {phase.dateRange}
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{phase.focus}</p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#F1EEE8] text-[11px] text-slate-500">
                Bấm để lọc các tuần thuộc {phase.code.toLowerCase()}
              </div>
            </button>
          );
        })}
      </div>

      {/* 27 Weeks Table */}
      <div className="bg-white rounded-2xl border border-[#E7E2D8] overflow-hidden">
        <div className="p-4 md:p-5 border-b border-[#EFECE5] flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-base text-[#1C1F26]">
            Chi tiết từng tuần ({filteredWeeks.length} tuần)
          </h2>
          {selectedPhase !== 'all' && (
            <button
              onClick={() => setSelectedPhase('all')}
              className="text-xs font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
            >
              Hiển thị đủ 27 tuần
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF8F4] text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-[#E7E2D8]">
                <th className="py-3 px-4 w-24">Tuần</th>
                <th className="py-3 px-4">Chủ đề & Trọng tâm Đọc hiểu</th>
                <th className="py-3 px-4">Kanji / Từ vựng</th>
                <th className="py-3 px-4">Ngữ pháp</th>
                <th className="py-3 px-4 w-36 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EEE8] text-sm">
              {filteredWeeks.map((w) => (
                <tr
                  key={w.week}
                  className={
                    w.status === 'current'
                      ? 'bg-[#EDF2F8]/45'
                      : w.status === 'done'
                      ? 'bg-[#EEF6F2]/35'
                      : 'hover:bg-[#FAF8F4]/70'
                  }
                >
                  <td className="py-3.5 px-4 align-top">
                    <div className="font-bold text-[#1E3A5F]">Tuần {w.week}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {w.startDate.slice(5)} → {w.endDate.slice(5)}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 align-top">
                    <div className="font-semibold text-[#1C1F26]">{w.theme}</div>
                    <div className="text-xs text-[#C94A38] mt-1">
                      <strong>Đọc hiểu:</strong> {w.readingFocus}
                    </div>
                    {w.notes && (
                      <div className="text-xs text-slate-500 italic mt-1">{w.notes}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 align-top text-xs text-slate-600 space-y-1">
                    <div>
                      <strong>Kanji:</strong> {w.kanjiTarget}
                    </div>
                    <div>
                      <strong>Từ vựng:</strong> {w.vocabTarget}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 align-top text-xs text-slate-600">
                    {w.grammarTarget}
                  </td>
                  <td className="py-3.5 px-4 align-top text-center">
                    <button
                      onClick={() => onUpdateWeekStatus(w.week, cycleStatus(w.status))}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition cursor-pointer ${
                        w.status === 'done'
                          ? 'bg-[#EEF6F2] text-[#236B4C] border-[#C4E2D3]'
                          : w.status === 'current'
                          ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                          : 'bg-white text-slate-500 border-[#E7E2D8] hover:border-slate-400'
                      }`}
                      title="Bấm để chuyển trạng thái tuần"
                    >
                      {w.status === 'done' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {w.status === 'current' && <PlayCircle className="w-3.5 h-3.5" />}
                      {w.status === 'upcoming' && <Circle className="w-3.5 h-3.5" />}
                      {w.status === 'done'
                        ? 'Hoàn thành'
                        : w.status === 'current'
                        ? 'Đang học'
                        : 'Sắp tới'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
