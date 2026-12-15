// Penyimpanan di browser (localStorage) sebagai pengganti API + database.
import { Category, Entry } from "./util";

const CK = "waktuku:categories";
const EK = "waktuku:entries";
const SEED: [string, string][] = [["Kuliah", "#2457F5"], ["Belajar", "#7C3AED"], ["Coding", "#0EA5A4"], ["Olahraga", "#F59E0B"], ["Istirahat", "#EC4899"], ["Lainnya", "#64748B"]];

type Raw = { id: number; category_id: number; note: string; started_at: string; ended_at: string | null };

function read<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* penyimpanan penuh/diblokir */ }
}

export function categories(): Category[] {
  let c = read<Category[]>(CK, []);
  if (!c.length) { c = SEED.map(([name, color], i) => ({ id: i + 1, name, color })); write(CK, c); }
  return c;
}

export function addCategory(name: string, color: string): { ok: true; category: Category } | { ok: false; error: string } {
  const all = categories();
  const clean = name.trim();
  if (!clean) return { ok: false, error: "Nama kategori wajib diisi" };
  if (all.some((c) => c.name.toLowerCase() === clean.toLowerCase())) return { ok: false, error: "Kategori itu sudah ada" };
  const category = { id: Math.max(0, ...all.map((c) => c.id)) + 1, name: clean, color };
  write(CK, [...all, category]);
  return { ok: true, category };
}

/** Entri yang beririsan dengan [from, to), terbaru dulu, sudah digabung dengan nama & warna kategori. */
export function entries(from: string, to: string): Entry[] {
  const cats = categories();
  return read<Raw[]>(EK, [])
    .filter((e) => e.started_at < to && (!e.ended_at || e.ended_at > from))
    .sort((a, b) => b.started_at.localeCompare(a.started_at))
    .flatMap((e) => { const c = cats.find((c) => c.id === e.category_id); return c ? [{ ...e, name: c.name, color: c.color }] : []; });
}

export function startEntry(categoryId: number, note: string) {
  const now = new Date().toISOString();
  const all = read<Raw[]>(EK, []).map((e) => (e.ended_at ? e : { ...e, ended_at: now })); // hanya satu timer aktif
  all.push({ id: Math.max(0, ...all.map((e) => e.id)) + 1, category_id: categoryId, note, started_at: now, ended_at: null });
  write(EK, all);
}

export function stopEntry(id: number) {
  const now = new Date().toISOString();
  write(EK, read<Raw[]>(EK, []).map((e) => (e.id === id && !e.ended_at ? { ...e, ended_at: now } : e)));
}

export function deleteEntry(id: number) {
  write(EK, read<Raw[]>(EK, []).filter((e) => e.id !== id));
}
