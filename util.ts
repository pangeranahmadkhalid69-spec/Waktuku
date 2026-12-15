export type Category = { id: number; name: string; color: string };
export type Entry = { id: number; category_id: number; note: string; started_at: string; ended_at: string | null; name: string; color: string };

export const dayStart = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

/** Milidetik sebuah entri yang jatuh di dalam rentang [from, to). */
export function overlap(e: Entry, from: Date, to: Date, now: number) {
  const s = Math.max(+new Date(e.started_at), +from);
  const en = Math.min(e.ended_at ? +new Date(e.ended_at) : now, +to);
  return Math.max(0, en - s);
}

export const hms = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
};
export const hm = (ms: number) => { const m = Math.round(ms / 60000); return `${Math.floor(m / 60)}j ${m % 60}m`; };
export const clock = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
