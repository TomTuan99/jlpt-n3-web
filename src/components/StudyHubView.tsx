import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  RotateCw,
  Star,
  Sparkles,
} from 'lucide-react';
import type { ProgressData, SrsRecord, StudyContentData } from '../types';

interface StudyHubViewProps {
  studyContent: StudyContentData;
  progress: ProgressData;
  initialSubTab?: string;
  onRateSrs: (itemId: string, level: number) => void;
  onToggleWeak: (itemId: string) => void;
}

const SRS_BADGE: Record<number, { label: string; cls: string }> = {
  0: { label: 'Mới', cls: 'bg-slate-100 text-slate-600' },
  1: { label: 'Khó / Cần lặp', cls: 'bg-[#FDF0EE] text-[#B83B2A]' },
  2: { label: 'Nhớ sơ', cls: 'bg-[#FBF5E8] text-[#9A670A]' },
  3: { label: 'Tốt', cls: 'bg-[#EDF2F8] text-[#1E3A5F]' },
  4: { label: 'Thuộc lòng', cls: 'bg-[#EEF6F2] text-[#236B4C]' },
};

export const StudyHubView: React.FC<StudyHubViewProps> = ({
  studyContent,
  progress,
  initialSubTab,
  onRateSrs,
  onToggleWeak,
}) => {
  const [subTab, setSubTab] = useState<'kanji' | 'vocab' | 'grammar' | 'quiz'>(
    initialSubTab === 'vocab' || initialSubTab === 'grammar' || initialSubTab === 'quiz'
      ? initialSubTab
      : 'kanji'
  );
  const [filterMode, setFilterMode] = useState<'all' | 'weak' | 'connector'>('all');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  // Quick Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  useEffect(() => {
    if (
      initialSubTab === 'kanji' ||
      initialSubTab === 'vocab' ||
      initialSubTab === 'grammar' ||
      initialSubTab === 'quiz'
    ) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const getSrs = (id: string): SrsRecord =>
    progress.srs[id] ?? { level: 0, nextReview: '', reviews: 0, weak: false };

  const filteredKanji = studyContent.kanji.filter((k) => {
    if (filterMode === 'weak') {
      const s = getSrs(k.id);
      return s.weak || s.level === 1;
    }
    return true;
  });

  const filteredVocab = studyContent.vocab.filter((v) => {
    if (filterMode === 'weak') {
      const s = getSrs(v.id);
      return s.weak || s.level === 1;
    }
    if (filterMode === 'connector') {
      return v.tag === 'connector';
    }
    return true;
  });

  const filteredGrammar = studyContent.grammar.filter((g) => {
    if (filterMode === 'weak') {
      const s = getSrs(g.id);
      return s.weak || s.level === 1;
    }
    return true;
  });

  // Build deterministic quick quiz from vocab + kanji
  const quizPool = studyContent.vocab.slice(0, 10);
  const currentQuizItem = quizPool[quizIndex % Math.max(1, quizPool.length)];
  const quizOptions = React.useMemo(() => {
    if (!currentQuizItem) return [];
    const distractors = studyContent.vocab
      .filter((v) => v.id !== currentQuizItem.id)
      .slice((quizIndex * 3) % Math.max(1, studyContent.vocab.length - 3), ((quizIndex * 3) % Math.max(1, studyContent.vocab.length - 3)) + 3);
    const list = [currentQuizItem, ...distractors];
    // Deterministic rotate based on quizIndex
    const shift = quizIndex % list.length;
    return [...list.slice(shift), ...list.slice(0, shift)];
  }, [currentQuizItem, quizIndex, studyContent.vocab]);

  const renderSrsButtons = (id: string) => {
    const s = getSrs(id);
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F1EEE8]">
        <div className="flex gap-1.5">
          {(
            [
              { lv: 1, label: 'Chưa nhớ', cls: 'hover:bg-[#FDF0EE] hover:text-[#B83B2A]' },
              { lv: 2, label: 'Nhớ sơ', cls: 'hover:bg-[#FBF5E8] hover:text-[#9A670A]' },
              { lv: 3, label: 'Tốt', cls: 'hover:bg-[#EDF2F8] hover:text-[#1E3A5F]' },
              { lv: 4, label: 'Thuộc', cls: 'hover:bg-[#EEF6F2] hover:text-[#236B4C]' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.lv}
              onClick={() => onRateSrs(id, btn.lv)}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border transition cursor-pointer ${
                s.level === btn.lv
                  ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                  : `bg-white text-slate-600 border-[#E7E2D8] ${btn.cls}`
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => onToggleWeak(id)}
          className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md transition cursor-pointer ${
            s.weak
              ? 'text-amber-700 bg-amber-50 border border-amber-200'
              : 'text-slate-400 hover:text-amber-600'
          }`}
          title="Đánh dấu mục yếu để AI ưu tiên lặp lại"
        >
          <Star className={`w-3.5 h-3.5 ${s.weak ? 'fill-amber-500 text-amber-500' : ''}`} />
          {s.weak ? 'Mục yếu' : 'Đánh dấu'}
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation + Filter */}
      <div className="bg-white rounded-2xl border border-[#E7E2D8] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'kanji', label: `Kanji Đọc hiểu (${studyContent.kanji.length})` },
              { id: 'vocab', label: `Từ vựng & Liên từ (${studyContent.vocab.length})` },
              { id: 'grammar', label: `Ngữ pháp Đọc hiểu (${studyContent.grammar.length})` },
              { id: 'quiz', label: 'Quiz kiểm tra nhanh' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setSubTab(tab.id);
                if (tab.id !== 'vocab' && filterMode === 'connector') {
                  setFilterMode('all');
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs md:text-sm font-semibold transition cursor-pointer ${
                subTab === tab.id
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[#FAF8F4] text-slate-600 hover:bg-[#EFECE5]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {subTab !== 'quiz' && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setFilterMode('all')}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                filterMode === 'all' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Tất cả
            </button>
            {subTab === 'vocab' && (
              <button
                onClick={() => setFilterMode('connector')}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                  filterMode === 'connector'
                    ? 'bg-[#2E7D5B] text-white'
                    : 'bg-[#EEF6F2] text-[#236B4C]'
                }`}
              >
                Chỉ Liên từ
              </button>
            )}
            <button
              onClick={() => setFilterMode('weak')}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                filterMode === 'weak'
                  ? 'bg-[#C94A38] text-white'
                  : 'bg-[#FDF0EE] text-[#B83B2A]'
              }`}
            >
              Mục yếu / Khó
            </button>
          </div>
        )}
      </div>

      {/* KANJI TAB */}
      {subTab === 'kanji' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredKanji.map((k) => {
            const s = getSrs(k.id);
            const badge = SRS_BADGE[s.level] ?? SRS_BADGE[0];
            return (
              <div
                key={k.id}
                className="bg-white rounded-2xl border border-[#E7E2D8] p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="w-16 h-16 rounded-2xl bg-[#FAF8F4] border border-[#E7E2D8] flex items-center justify-center font-jp-serif text-4xl font-bold text-[#1E3A5F]">
                        {k.char}
                      </div>
                      <div>
                        <div className="text-xs font-bold tracking-wider text-[#C94A38]">
                          {k.hanViet}
                        </div>
                        <div className="font-bold text-base text-[#1C1F26]">{k.meaningVi}</div>
                        <div className="font-jp text-xs text-slate-500 mt-0.5">
                          On: {k.onyomi} · Kun: {k.kunyomi}
                        </div>
                      </div>
                    </div>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="text-[11px] font-bold uppercase text-slate-400">
                      Từ ghép hay gặp trong Đọc hiểu
                    </div>
                    {k.compounds.map((c, idx) => (
                      <div
                        key={idx}
                        className="flex items-baseline justify-between text-xs bg-[#FAF8F4] rounded-lg px-2.5 py-1.5"
                      >
                        <span>
                          <strong className="font-jp text-sm text-[#1C1F26] mr-1.5">
                            {c.word}
                          </strong>
                          <span className="font-jp text-slate-500">({c.reading})</span>
                        </span>
                        <span className="text-slate-700 font-medium">{c.meaning}</span>
                      </div>
                    ))}
                  </div>

                  <p className="mt-3 text-xs text-slate-600 bg-[#FBF5E8]/70 border border-[#EDD8A8]/70 rounded-lg px-3 py-2">
                    💡 {k.readingTip}
                  </p>
                </div>

                {renderSrsButtons(k.id)}
              </div>
            );
          })}
        </div>
      )}

      {/* VOCAB TAB (Flip Flashcards) */}
      {subTab === 'vocab' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVocab.map((v) => {
            const s = getSrs(v.id);
            const badge = SRS_BADGE[s.level] ?? SRS_BADGE[0];
            const flipped = !!flippedIds[v.id];
            return (
              <div
                key={v.id}
                className="bg-white rounded-2xl border border-[#E7E2D8] p-5 flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        v.tag === 'connector'
                          ? 'bg-[#EEF6F2] text-[#236B4C]'
                          : 'bg-[#EDF2F8] text-[#1E3A5F]'
                      }`}
                    >
                      {v.tag === 'connector' ? 'Liên từ đọc hiểu' : v.pos}
                    </span>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>

                  <div
                    onClick={() =>
                      setFlippedIds((prev) => ({ ...prev, [v.id]: !prev[v.id] }))
                    }
                    className="rounded-xl bg-[#FAF8F4] border border-[#E7E2D8] p-4 cursor-pointer hover:border-[#1E3A5F]/60 transition min-h-[130px] flex flex-col justify-center"
                  >
                    {!flipped ? (
                      <div className="text-center space-y-1.5">
                        <div className="font-jp text-2xl font-bold text-[#1E3A5F]">{v.word}</div>
                        <div className="font-jp text-xs text-slate-500">{v.reading}</div>
                        <div className="inline-flex items-center gap-1 text-[11px] text-slate-400 pt-2">
                          <RotateCw className="w-3 h-3" />
                          Bấm để lật nghĩa & ví dụ
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="font-bold text-sm text-[#1C1F26]">{v.meaningVi}</div>
                        <div className="pt-2 border-t border-[#E7E2D8] space-y-1">
                          <div className="font-jp text-xs text-[#1E3A5F] leading-relaxed">
                            {v.exampleJp}
                          </div>
                          <div className="text-xs text-slate-600">{v.exampleVi}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {renderSrsButtons(v.id)}
              </div>
            );
          })}
        </div>
      )}

      {/* GRAMMAR TAB */}
      {subTab === 'grammar' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredGrammar.map((g) => {
            const s = getSrs(g.id);
            const badge = SRS_BADGE[s.level] ?? SRS_BADGE[0];
            return (
              <div
                key={g.id}
                className="bg-white rounded-2xl border border-[#E7E2D8] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-jp text-xl font-bold text-[#1E3A5F]">{g.pattern}</h3>
                      <p className="font-semibold text-sm text-[#1C1F26] mt-0.5">{g.meaningVi}</p>
                    </div>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded shrink-0 ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>

                  <div className="text-xs bg-[#FAF8F4] border border-[#E7E2D8] rounded-lg px-3 py-2 font-jp text-slate-700">
                    <strong>Cấu trúc:</strong> {g.formation}
                  </div>

                  <div className="text-xs bg-[#FDF0EE] border border-[#F3CBC5] rounded-lg px-3 py-2 text-[#8F2B1D] flex items-start gap-2">
                    <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Vai trò trong Đọc hiểu:</strong> {g.readingRole}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{g.nuanceVi}</p>

                  <div className="space-y-2">
                    {g.examples.map((ex, idx) => (
                      <div key={idx} className="bg-[#FAF8F4] rounded-lg px-3 py-2">
                        <div className="font-jp text-sm text-[#1C1F26]">{ex.jp}</div>
                        <div className="text-xs text-slate-600 mt-0.5">{ex.vi}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {renderSrsButtons(g.id)}
              </div>
            );
          })}
        </div>
      )}

      {/* QUICK QUIZ TAB */}
      {subTab === 'quiz' && currentQuizItem && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-[#E7E2D8] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-[#1E3A5F]">
              <HelpCircle className="w-4 h-4" />
              Quiz phản xạ Từ vựng & Liên từ N3
            </div>
            <span className="text-xs font-semibold bg-[#EEF6F2] text-[#236B4C] px-3 py-1 rounded-full">
              Câu {(quizIndex % quizPool.length) + 1}/{quizPool.length} · Điểm: {quizScore}
            </span>
          </div>

          <div className="bg-[#FAF8F4] border border-[#E7E2D8] rounded-xl p-6 text-center">
            <div className="text-xs text-slate-500 mb-1">Chọn nghĩa đúng của từ / liên từ sau:</div>
            <div className="font-jp text-3xl font-bold text-[#1E3A5F]">
              {currentQuizItem.word}
            </div>
            <div className="font-jp text-sm text-slate-500 mt-1">{currentQuizItem.reading}</div>
          </div>

          <div className="space-y-2.5">
            {quizOptions.map((opt, idx) => {
              const isRight = opt.id === currentQuizItem.id;
              let cls = 'bg-white border-[#E7E2D8] hover:border-[#1E3A5F]';
              if (quizPicked !== null) {
                if (isRight) cls = 'bg-[#EEF6F2] border-[#2E7D5B] text-[#1D4E38] font-semibold';
                else if (quizPicked === idx) cls = 'bg-[#FDF0EE] border-[#C94A38] text-[#8F2B1D]';
              }
              return (
                <button
                  key={opt.id}
                  disabled={quizPicked !== null}
                  onClick={() => {
                    setQuizPicked(idx);
                    if (isRight) {
                      setQuizScore((s) => s + 1);
                      onRateSrs(currentQuizItem.id, 3);
                    } else {
                      onRateSrs(currentQuizItem.id, 1);
                    }
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition flex items-center justify-between cursor-pointer ${cls}`}
                >
                  <span>{opt.meaningVi}</span>
                  {quizPicked !== null && isRight && (
                    <CheckCircle2 className="w-4 h-4 text-[#2E7D5B]" />
                  )}
                </button>
              );
            })}
          </div>

          {quizPicked !== null && (
            <div className="pt-2 flex items-center justify-between">
              <div className="text-xs text-slate-600 font-jp">
                Ví dụ: {currentQuizItem.exampleJp}
              </div>
              <button
                onClick={() => {
                  setQuizPicked(null);
                  setQuizIndex((i) => i + 1);
                }}
                className="bg-[#1E3A5F] text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-[#152B47] transition cursor-pointer shrink-0 ml-3"
              >
                Câu tiếp theo →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
