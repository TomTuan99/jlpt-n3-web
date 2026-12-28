import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Languages,
  Layers,
  Pause,
  Play,
  PlusCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  MistakeEntry,
  ProgressData,
  ReadingContentData,
  ReadingPassage,
  StructureRole,
} from '../types';
import { getTodayIso } from '../lib/api';

interface ReadingLabViewProps {
  readingContent: ReadingContentData;
  progress: ProgressData;
  initialPassageId?: string;
  onSaveReadingResult: (
    passageId: string,
    score: number,
    total: number,
    timeSec: number
  ) => void;
  onAddMistake: (entry: MistakeEntry) => void;
}

const LEVEL_BADGE: Record<ReadingPassage['level'], { label: string; cls: string }> = {
  sentence: { label: 'Câu dài (S–V)', cls: 'bg-[#EDF2F8] text-[#1E3A5F]' },
  short: { label: 'Đoạn ngắn (短文)', cls: 'bg-[#EEF6F2] text-[#236B4C]' },
  medium: { label: 'Trung văn (中文)', cls: 'bg-[#FBF5E8] text-[#9A670A]' },
  long: { label: 'Trường văn (長文)', cls: 'bg-[#FDF0EE] text-[#B83B2A]' },
  info: { label: 'Tìm thông tin', cls: 'bg-[#F2EFFA] text-[#5C3FA3]' },
};

const ROLE_STYLE: Record<StructureRole, { label: string; badge: string; box: string }> = {
  subject: {
    label: 'Chủ ngữ (S)',
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    box: 'bg-blue-50/90 border-b-2 border-blue-500 text-blue-950',
  },
  predicate: {
    label: 'Vị ngữ (V)',
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    box: 'bg-rose-50/90 border-b-2 border-rose-500 text-rose-950',
  },
  modifier: {
    label: 'Bổ nghĩa (M)',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    box: 'bg-amber-50/90 border-b-2 border-amber-500 text-amber-950',
  },
  connector: {
    label: 'Liên từ (C)',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    box: 'bg-emerald-50/90 border-b-2 border-emerald-500 text-emerald-950',
  },
  object: {
    label: 'Tân ngữ (O)',
    badge: 'bg-purple-100 text-purple-800 border-purple-200',
    box: 'bg-purple-50/90 border-b-2 border-purple-500 text-purple-950',
  },
  other: {
    label: 'Bối cảnh / Trạng ngữ',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    box: 'bg-slate-100/80 border-b-2 border-slate-400 text-slate-800',
  },
};

export const ReadingLabView: React.FC<ReadingLabViewProps> = ({
  readingContent,
  progress,
  initialPassageId,
  onSaveReadingResult,
  onAddMistake,
}) => {
  const passages = readingContent.passages;
  const [selectedId, setSelectedId] = useState<string>(
    initialPassageId && passages.some((p) => p.id === initialPassageId)
      ? initialPassageId
      : passages[0]?.id ?? ''
  );

  useEffect(() => {
    if (initialPassageId && passages.some((p) => p.id === initialPassageId)) {
      setSelectedId(initialPassageId);
    }
  }, [initialPassageId, passages]);

  const passage = passages.find((p) => p.id === selectedId) ?? passages[0];

  const [showFurigana, setShowFurigana] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showGlossary, setShowGlossary] = useState(true);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loggedQuestionIds, setLoggedQuestionIds] = useState<Record<string, boolean>>({});

  // Stopwatch
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setSeconds(0);
    setRunning(false);
    setShowBreakdown(false);
    setShowTranslation(false);
    setLoggedQuestionIds({});
  }, [selectedId]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  if (!passage) {
    return <div className="p-6 bg-white rounded-xl">Chưa có bài đọc nào.</div>;
  }

  const formatTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleSubmit = () => {
    setRunning(false);
    setSubmitted(true);
    const correct = passage.questions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    onSaveReadingResult(passage.id, correct, passage.questions.length, seconds);
  };

  const handleLogMistake = (qIndex: number) => {
    const q = passage.questions[qIndex];
    const pickedIdx = answers[q.id];
    const pickedText =
      pickedIdx !== undefined ? q.options[pickedIdx]?.jp : 'Chưa chọn';
    const correctText = q.options[q.correctIndex]?.jp ?? '';

    onAddMistake({
      id: `m-rd-${Date.now()}`,
      date: getTodayIso(),
      category: 'reading-trap',
      source: `Đọc hiểu: ${passage.titleVi}`,
      itemText: q.questionJp,
      myMistake: `Đã chọn: ${pickedText}`,
      correctUnderstanding: `Đáp án đúng: ${correctText} — ${q.explanationVi}`,
      lessonLearned: q.trapNote || 'Đọc kỹ lại khung S–V và liên từ trước khi chọn đáp án.',
      resolved: false,
    });
    setLoggedQuestionIds((prev) => ({ ...prev, [q.id]: true }));
  };

  const correctCount = passage.questions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Left: Passage list */}
      <div className="xl:col-span-3 space-y-3">
        <div className="bg-white rounded-2xl border border-[#E7E2D8] p-4">
          <h2 className="font-bold text-sm text-[#1C1F26] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#C94A38]" />
            Danh sách bài đọc ({passages.length})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Lần 1 thử đọc <strong>tắt Furigana</strong>, sau đó bật <strong>Soi cấu trúc S–V–M–C</strong> để chữa.
          </p>

          <div className="mt-3 space-y-2">
            {passages.map((p) => {
              const res = progress.readingResults[p.id];
              const badge = LEVEL_BADGE[p.level];
              const active = p.id === passage.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                    active
                      ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                      : 'bg-[#FAF8F4] hover:bg-white border-[#E7E2D8] text-[#1C1F26]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        active ? 'bg-white/20 text-white' : badge.cls
                      }`}
                    >
                      {badge.label}
                    </span>
                    {res?.completed && (
                      <span
                        className={`text-[11px] font-semibold ${
                          active ? 'text-emerald-300' : 'text-[#2E7D5B]'
                        }`}
                      >
                        ✓ {res.bestScore}/{res.totalQuestions}
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-xs leading-snug line-clamp-2">
                    {p.titleVi}
                  </div>
                  <div
                    className={`text-[11px] mt-1 ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    Tuần {p.week} · ~{p.estimatedMinutes} phút
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Color Legend for S-V-M-C */}
        <div className="bg-white rounded-2xl border border-[#E7E2D8] p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            Chú giải màu Soi cấu trúc
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(['subject', 'predicate', 'modifier', 'connector', 'object', 'other'] as StructureRole[]).map(
              (role) => (
                <span
                  key={role}
                  className={`text-[11px] font-medium px-2 py-0.5 rounded border ${ROLE_STYLE[role].badge}`}
                >
                  {ROLE_STYLE[role].label}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* Main Reading Workspace */}
      <div className="xl:col-span-9 space-y-5">
        {/* Header & Interactive Controls */}
        <div className="bg-white rounded-2xl border border-[#E7E2D8] p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded ${LEVEL_BADGE[passage.level].cls}`}>
                  {LEVEL_BADGE[passage.level].label}
                </span>
                <span className="text-xs text-slate-500">Chủ đề: {passage.topic}</span>
                <span className="text-xs text-slate-500">· Mục tiêu ~{passage.estimatedMinutes} phút</span>
              </div>
              <h1 className="font-jp text-xl font-bold text-[#1C1F26]">{passage.title}</h1>
              <p className="text-sm text-slate-600 mt-0.5">{passage.titleVi}</p>
            </div>

            {/* Stopwatch */}
            <div className="flex items-center gap-2 bg-[#FAF8F4] border border-[#E7E2D8] rounded-xl px-3 py-2">
              <Clock className="w-4 h-4 text-[#1E3A5F]" />
              <span className="font-mono font-bold text-base text-[#1C1F26] w-14 text-center">
                {formatTime(seconds)}
              </span>
              <button
                onClick={() => setRunning((r) => !r)}
                className="p-1.5 rounded-lg bg-[#1E3A5F] text-white hover:bg-[#152B47] transition cursor-pointer"
                title={running ? 'Tạm dừng' : 'Bắt đầu bấm giờ'}
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => {
                  setRunning(false);
                  setSeconds(0);
                }}
                className="p-1.5 rounded-lg bg-white border border-[#DDD7CB] text-slate-600 hover:text-[#1C1F26] transition cursor-pointer"
                title="Đặt lại đồng hồ"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Reading Strategy Box */}
          <div className="mt-4 bg-[#FBF5E8] border border-[#EDD8A8] rounded-xl p-3.5 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#9A670A] shrink-0 mt-0.5" />
            <div className="text-xs md:text-sm text-[#6B4806] leading-relaxed">
              <strong>Chiến thuật bài này:</strong> {passage.readingStrategy}
            </div>
          </div>

          {/* Control Toggles */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => setShowFurigana((v) => !v)}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition cursor-pointer ${
                showFurigana
                  ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                  : 'bg-white text-slate-700 border-[#DDD7CB] hover:border-[#1E3A5F]'
              }`}
            >
              {showFurigana ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              Furigana: {showFurigana ? 'ĐANG BẬT' : 'ĐANG TẮT'}
            </button>

            <button
              onClick={() => setShowBreakdown((v) => !v)}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition cursor-pointer ${
                showBreakdown
                  ? 'bg-[#C94A38] text-white border-[#C94A38]'
                  : 'bg-white text-slate-700 border-[#DDD7CB] hover:border-[#C94A38]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Soi cấu trúc S–V–M–C: {showBreakdown ? 'BẬT' : 'TẮT'}
            </button>

            <button
              onClick={() => setShowTranslation((v) => !v)}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition cursor-pointer ${
                showTranslation
                  ? 'bg-[#2E7D5B] text-white border-[#2E7D5B]'
                  : 'bg-white text-slate-700 border-[#DDD7CB] hover:border-[#2E7D5B]'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              Dịch tiếng Việt: {showTranslation ? 'BẬT' : 'TẮT'}
            </button>

            <button
              onClick={() => setShowGlossary((v) => !v)}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition cursor-pointer ${
                showGlossary
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-700 border-[#DDD7CB]'
              }`}
            >
              Từ vựng nhanh ({passage.glossary.length})
            </button>
          </div>

          {/* Passage Content */}
          <div className="mt-6 space-y-5 bg-[#FCFBF8] border border-[#ECE7DC] rounded-xl p-5 md:p-7">
            {passage.paragraphs.map((para, pIdx) => (
              <div key={para.id} className="space-y-4">
                {passage.paragraphs.length > 1 && (
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Đoạn {pIdx + 1}
                  </div>
                )}

                {!showBreakdown ? (
                  <p className="font-jp text-lg md:text-[19px] leading-[2.35] text-[#1C1F26] tracking-wide">
                    {para.sentences.map((sent, sIdx) => (
                      <span key={sIdx} className="mr-1">
                        {sent.tokens.map((tok, tIdx) =>
                          tok.r && showFurigana ? (
                            <ruby key={tIdx}>
                              {tok.t}
                              <rt>{tok.r}</rt>
                            </ruby>
                          ) : (
                            <span key={tIdx}>{tok.t}</span>
                          )
                        )}
                      </span>
                    ))}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {para.sentences.map((sent, sIdx) => (
                      <div
                        key={sIdx}
                        className="bg-white rounded-xl border border-[#E7E2D8] p-4 space-y-2.5"
                      >
                        <div className="font-jp text-base md:text-lg leading-[2.2] flex flex-wrap gap-1.5 items-baseline">
                          {sent.breakdown.map((chunk, cIdx) => (
                            <span
                              key={cIdx}
                              className={`px-1.5 py-0.5 rounded ${ROLE_STYLE[chunk.role].box}`}
                            >
                              {chunk.text}
                            </span>
                          ))}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1">
                          {sent.breakdown.map((chunk, cIdx) => (
                            <div
                              key={cIdx}
                              className="text-xs flex items-start gap-2 bg-[#FAF8F4] rounded-lg px-2.5 py-1.5"
                            >
                              <span
                                className={`shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded border ${ROLE_STYLE[chunk.role].badge}`}
                              >
                                {ROLE_STYLE[chunk.role].label}
                              </span>
                              <span className="text-slate-600">
                                <span className="font-jp font-semibold text-slate-800 mr-1">
                                  {chunk.text}
                                </span>
                                {chunk.note && `→ ${chunk.note}`}
                              </span>
                            </div>
                          ))}
                        </div>
                        {showTranslation && (
                          <p className="text-sm text-[#2E7D5B] bg-[#EEF6F2] px-3 py-2 rounded-lg">
                            <strong>Dịch:</strong> {sent.vi}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {!showBreakdown && showTranslation && (
                  <div className="bg-[#EEF6F2] border border-[#C4E2D3] rounded-xl p-4 space-y-1.5 text-sm text-[#1E4D38]">
                    {para.sentences.map((sent, sIdx) => (
                      <p key={sIdx}>{sent.vi}</p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Inline Glossary */}
          {showGlossary && (
            <div className="mt-5 bg-[#FAF8F4] border border-[#E7E2D8] rounded-xl p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Từ vựng hỗ trợ trong bài (không cần chuyển tab tra từ điển)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {passage.glossary.map((g, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-lg border border-[#E7E2D8] px-3 py-2 flex flex-col"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-jp font-bold text-sm text-[#1E3A5F]">{g.word}</span>
                      <span className="font-jp text-xs text-slate-500">{g.reading}</span>
                    </div>
                    <span className="text-xs text-slate-700 mt-0.5">{g.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Questions Card */}
        <div className="bg-white rounded-2xl border border-[#E7E2D8] p-5 md:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#1C1F26]">
              Câu hỏi đọc hiểu ({passage.questions.length} câu)
            </h2>
            {submitted && (
              <span className="text-sm font-bold px-3 py-1 rounded-full bg-[#EEF6F2] text-[#236B4C]">
                Kết quả: {correctCount}/{passage.questions.length} câu đúng · {formatTime(seconds)}
              </span>
            )}
          </div>

          {passage.questions.map((q, qIdx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#E7E2D8] p-4 md:p-5 space-y-3"
              >
                <div>
                  <div className="text-xs font-bold text-[#1E3A5F] uppercase mb-1">
                    Câu {qIdx + 1}
                  </div>
                  <p className="font-jp font-semibold text-base text-[#1C1F26]">
                    {q.questionJp}
                  </p>
                  {showTranslation && (
                    <p className="text-xs text-slate-500 mt-0.5">{q.questionVi}</p>
                  )}
                </div>

                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const selected = chosen === oIdx;
                    let cls =
                      'border-[#E7E2D8] bg-[#FAF8F4] hover:border-[#1E3A5F] text-[#1C1F26]';
                    if (submitted) {
                      if (oIdx === q.correctIndex) {
                        cls = 'border-[#2E7D5B] bg-[#EEF6F2] text-[#1C4D37] font-semibold';
                      } else if (selected && oIdx !== q.correctIndex) {
                        cls = 'border-[#C94A38] bg-[#FDF0EE] text-[#9A2E1F]';
                      }
                    } else if (selected) {
                      cls = 'border-[#1E3A5F] bg-[#EDF2F8] text-[#1E3A5F] font-semibold';
                    }

                    return (
                      <button
                        key={oIdx}
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`w-full text-left px-4 py-3 rounded-xl border transition flex items-start gap-3 ${
                          submitted ? 'cursor-default' : 'cursor-pointer'
                        } ${cls}`}
                      >
                        <span className="font-bold text-xs mt-0.5 shrink-0">
                          {oIdx + 1}.
                        </span>
                        <div className="flex-1">
                          <div className="font-jp text-sm md:text-[15px]">{opt.jp}</div>
                          {(submitted || showTranslation) && (
                            <div className="text-xs opacity-80 mt-0.5">{opt.vi}</div>
                          )}
                        </div>
                        {submitted && oIdx === q.correctIndex && (
                          <CheckCircle2 className="w-5 h-5 text-[#2E7D5B] shrink-0" />
                        )}
                        {submitted && selected && oIdx !== q.correctIndex && (
                          <XCircle className="w-5 h-5 text-[#C94A38] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="mt-3 pt-3 border-t border-[#EFECE5] space-y-2.5">
                    <div
                      className={`text-sm p-3 rounded-lg ${
                        isCorrect
                          ? 'bg-[#EEF6F2] text-[#1D4E38]'
                          : 'bg-[#FDF0EE] text-[#8F2B1D]'
                      }`}
                    >
                      <strong>Giải thích:</strong> {q.explanationVi}
                    </div>
                    {q.trapNote && (
                      <div className="text-xs p-3 rounded-lg bg-[#FBF5E8] text-[#7A5107] flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          <strong>Bẫy JLPT N3:</strong> {q.trapNote}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleLogMistake(qIdx)}
                        disabled={loggedQuestionIds[q.id]}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                          loggedQuestionIds[q.id]
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-default'
                            : 'bg-white text-[#C94A38] border-[#F3CBC5] hover:bg-[#FDF0EE]'
                        }`}
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        {loggedQuestionIds[q.id]
                          ? 'Đã lưu vào Sổ lỗi sai'
                          : 'Lưu câu này vào Sổ lỗi sai'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {!submitted ? (
              <button
                onClick={handleSubmit}
                disabled={Object.keys(answers).length < passage.questions.length}
                className="bg-[#1E3A5F] hover:bg-[#152B47] disabled:bg-slate-300 text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition cursor-pointer disabled:cursor-not-allowed"
              >
                Chấm điểm & Lưu tiến độ
              </button>
            ) : (
              <button
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                  setSeconds(0);
                }}
                className="bg-[#FAF8F4] hover:bg-[#EFECE5] text-[#1C1F26] border border-[#DDD7CB] font-semibold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                Làm lại bài này
              </button>
            )}
            <span className="text-xs text-slate-500">
              Sau khi chấm điểm, bật <strong>Soi cấu trúc S–V–M–C</strong> để xem phân tích từng câu.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
