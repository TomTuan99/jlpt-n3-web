import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import type { MistakeCategory, MistakeEntry, MistakesData } from '../types';
import { getTodayIso } from '../lib/api';

interface MistakesViewProps {
  mistakes: MistakesData;
  onAddMistake: (entry: MistakeEntry) => void;
  onToggleResolve: (id: string) => void;
  onDeleteMistake: (id: string) => void;
}

const CAT_META: Record<MistakeCategory, { label: string; cls: string }> = {
  kanji: { label: 'Kanji', cls: 'bg-[#EDF2F8] text-[#1E3A5F]' },
  vocab: { label: 'Từ vựng', cls: 'bg-[#EEF6F2] text-[#236B4C]' },
  'sentence-structure': { label: 'Cấu trúc câu dài', cls: 'bg-[#FBF5E8] text-[#9A670A]' },
  grammar: { label: 'Ngữ pháp', cls: 'bg-[#F2EFFA] text-[#5C3FA3]' },
  'reading-trap': { label: 'Bẫy Đọc hiểu', cls: 'bg-[#FDF0EE] text-[#B83B2A]' },
};

export const MistakesView: React.FC<MistakesViewProps> = ({
  mistakes,
  onAddMistake,
  onToggleResolve,
  onDeleteMistake,
}) => {
  const [filterCat, setFilterCat] = useState<'all' | MistakeCategory>('all');
  const [filterStatus, setFilterStatus] = useState<'open' | 'resolved' | 'all'>('open');
  const [showForm, setShowForm] = useState(false);

  const [category, setCategory] = useState<MistakeCategory>('sentence-structure');
  const [source, setSource] = useState('');
  const [itemText, setItemText] = useState('');
  const [myMistake, setMyMistake] = useState('');
  const [correctUnderstanding, setCorrectUnderstanding] = useState('');
  const [lessonLearned, setLessonLearned] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemText.trim() || !myMistake.trim()) return;
    onAddMistake({
      id: `m-${Date.now()}`,
      date: getTodayIso(),
      category,
      source: source.trim() || 'Tự học hàng ngày',
      itemText: itemText.trim(),
      myMistake: myMistake.trim(),
      correctUnderstanding: correctUnderstanding.trim() || '(Chờ AI phân tích thêm)',
      lessonLearned: lessonLearned.trim() || 'Ôn lại trong buổi học ngày mai.',
      resolved: false,
    });
    setSource('');
    setItemText('');
    setMyMistake('');
    setCorrectUnderstanding('');
    setLessonLearned('');
    setShowForm(false);
  };

  const filtered = mistakes.entries.filter((m) => {
    if (filterCat !== 'all' && m.category !== filterCat) return false;
    if (filterStatus === 'open' && m.resolved) return false;
    if (filterStatus === 'resolved' && !m.resolved) return false;
    return true;
  });

  const openCount = mistakes.entries.filter((m) => !m.resolved).length;
  const resolvedCount = mistakes.entries.filter((m) => m.resolved).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#E7E2D8] p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#1C1F26] flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#C94A38]" />
            Sổ Lỗi Sai (Mistake Notebook)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Mỗi sáng AI sẽ đọc tất cả mục <strong>Chưa xử lý ({openCount})</strong> ở đây để thiết kế bài ôn vá đúng lỗ hổng của bạn.
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 bg-[#1E3A5F] hover:bg-[#152B47] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showForm ? 'Đóng biểu mẫu' : 'Ghi lỗi sai mới'}
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-[#1E3A5F]/30 p-5 md:p-6 space-y-4 shadow-sm"
        >
          <h2 className="font-bold text-base text-[#1E3A5F]">Thêm lỗi sai mới vào mã nguồn</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phân loại</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MistakeCategory)}
                className="w-full rounded-lg border border-[#DDD7CB] px-3 py-2 text-sm bg-white"
              >
                {(Object.keys(CAT_META) as MistakeCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {CAT_META[k].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nguồn (bài đọc / flashcard / đề...)
              </label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Ví dụ: Bài đọc Email đổi lịch họp"
                className="w-full rounded-lg border border-[#DDD7CB] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Câu / Kanji / Ngữ pháp bị vướng *
            </label>
            <input
              type="text"
              required
              value={itemText}
              onChange={(e) => setItemText(e.target.value)}
              placeholder="Dán câu tiếng Nhật hoặc chữ Kanji bạn bị khựng..."
              className="w-full rounded-lg border border-[#DDD7CB] px-3 py-2 text-sm font-jp"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Lỗi mình đã mắc phải *
              </label>
              <textarea
                rows={2}
                required
                value={myMistake}
                onChange={(e) => setMyMistake(e.target.value)}
                placeholder="Ví dụ: Đọc nhầm 変更 thành hủy bỏ, hoặc chọn sai chủ ngữ..."
                className="w-full rounded-lg border border-[#DDD7CB] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Cách hiểu đúng
              </label>
              <textarea
                rows={2}
                value={correctUnderstanding}
                onChange={(e) => setCorrectUnderstanding(e.target.value)}
                placeholder="Để trống nếu muốn sáng mai AI giải thích kỹ thêm..."
                className="w-full rounded-lg border border-[#DDD7CB] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Bài học rút ra / Quy tắc nhớ nhanh
            </label>
            <input
              type="text"
              value={lessonLearned}
              onChange={(e) => setLessonLearned(e.target.value)}
              placeholder="Ví dụ: Gặp 変更 = đổi, 中止 = hủy, không bao giờ nhầm nữa!"
              className="w-full rounded-lg border border-[#DDD7CB] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#DDD7CB] text-slate-600 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#2E7D5B] text-white hover:bg-[#24664A] cursor-pointer"
            >
              Lưu vào Sổ lỗi sai
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterCat('all')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
              filterCat === 'all' ? 'bg-[#1E3A5F] text-white' : 'bg-white border border-[#E7E2D8] text-slate-600'
            }`}
          >
            Tất cả loại
          </button>
          {(Object.keys(CAT_META) as MistakeCategory[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                filterCat === cat
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-white border border-[#E7E2D8] text-slate-600'
              }`}
            >
              {CAT_META[cat].label}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          {(
            [
              { id: 'open', label: `Chưa xử lý (${openCount})` },
              { id: 'resolved', label: `Đã vá (${resolvedCount})` },
              { id: 'all', label: 'Tất cả' },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              onClick={() => setFilterStatus(s.id)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                filterStatus === s.id
                  ? 'bg-slate-800 text-white'
                  : 'bg-white border border-[#E7E2D8] text-slate-600'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mistake Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E7E2D8] p-8 text-center text-sm text-slate-500">
            Không có mục lỗi sai nào trong bộ lọc này.
          </div>
        ) : (
          filtered.map((m) => (
            <div
              key={m.id}
              className={`bg-white rounded-2xl border p-5 space-y-3 ${
                m.resolved ? 'border-[#C4E2D3] opacity-75' : 'border-[#E7E2D8]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded ${CAT_META[m.category].cls}`}>
                    {CAT_META[m.category].label}
                  </span>
                  <span className="text-xs text-slate-500">
                    {m.date} · {m.source}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleResolve(m.id)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-lg border transition cursor-pointer ${
                      m.resolved
                        ? 'bg-white text-slate-600 border-[#DDD7CB]'
                        : 'bg-[#EEF6F2] text-[#236B4C] border-[#C4E2D3] hover:bg-[#2E7D5B] hover:text-white'
                    }`}
                  >
                    {m.resolved ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        Mở lại
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đánh dấu đã khắc phục
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => onDeleteMistake(m.id)}
                    className="p-1.5 text-slate-400 hover:text-[#C94A38] transition cursor-pointer"
                    title="Xóa mục này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="font-jp font-semibold text-base text-[#1C1F26] bg-[#FAF8F4] px-3.5 py-2.5 rounded-xl border border-[#EFECE5]">
                {m.itemText}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-[#FDF0EE]/70 border border-[#F3CBC5] rounded-xl p-3 text-[#8F2B1D]">
                  <strong className="block mb-1">Lỗi mắc phải:</strong>
                  {m.myMistake}
                </div>
                <div className="bg-[#EEF6F2]/70 border border-[#C4E2D3] rounded-xl p-3 text-[#1D4E38]">
                  <strong className="block mb-1">Cách hiểu đúng:</strong>
                  {m.correctUnderstanding}
                </div>
              </div>

              <div className="text-xs bg-[#FBF5E8] border border-[#EDD8A8] rounded-xl px-3.5 py-2 text-[#7A5107]">
                <strong>Quy tắc ghi nhớ:</strong> {m.lessonLearned}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
