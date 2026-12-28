import type { AppDataBundle } from '../types';

export type DataFileKey = keyof AppDataBundle;

export async function fetchAllData(): Promise<AppDataBundle> {
  const res = await fetch('/api/data/all');
  if (!res.ok) {
    throw new Error(`Không thể tải dữ liệu local (${res.status})`);
  }
  return res.json();
}

export async function saveDataFile<K extends DataFileKey>(
  key: K,
  payload: AppDataBundle[K]
): Promise<{ ok: boolean; savedAt: string }> {
  const res = await fetch(`/api/data/${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Lỗi lưu ${key}.json: ${text}`);
  }
  return res.json();
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const dt = new Date(`${isoDate}T00:00:00`);
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysBetween(startIso: string, endIso: string): number {
  const a = new Date(`${startIso}T00:00:00`).getTime();
  const b = new Date(`${endIso}T00:00:00`).getTime();
  return Math.max(0, Math.ceil((b - a) / (1000 * 60 * 60 * 24)));
}
