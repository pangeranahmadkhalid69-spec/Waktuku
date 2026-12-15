"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import * as store from "@/lib/store";
import { Entry, addDays, clock, dayStart, hm, hms, overlap } from "@/lib/util";

const DAY = 86400000;

export default function Timeline({ entries, now, reload }: { entries: Entry[]; now: number; reload: () => Promise<void> | void }) {
  const from = dayStart(new Date(now));
  const to = addDays(from, 1);
  const today = entries.filter((e) => overlap(e, from, to, now) > 0);
  const total = today.reduce((s, e) => s + overlap(e, from, to, now), 0);

  const del = async (id: number) => {
    store.deleteEntry(id);
    await reload();
  };

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-[#141922] dark:ring-white/10">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">Hari ini</h2>
        <span className="tnum text-sm text-slate-500 dark:text-slate-400">{hm(total)} tercatat</span>
      </div>

      <div className="relative mt-4 h-4 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
        {today.map((e) => {
          const s = Math.max(+new Date(e.started_at), +from);
          const en = Math.min(e.ended_at ? +new Date(e.ended_at) : now, +to);
          return (
            <motion.div
              key={e.id}
              className="absolute inset-y-0 rounded-full"
              style={{ left: `${((s - +from) / DAY) * 100}%`, background: e.color }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(((en - s) / DAY) * 100, 0.6)}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
              title={`${e.name}: ${hm(en - s)}`}
            />
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-slate-400">
        <span>00</span><span>06</span><span>12</span><span>18</span><span>24</span>
      </div>

      <ul className="mt-5 space-y-2">
        <AnimatePresence initial={false}>
          {today.length === 0 && (
            <motion.li key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500 dark:border-white/15">
              Belum ada aktivitas hari ini. Pilih kategori, lalu tekan tombol mulai.
            </motion.li>
          )}
          {today.map((e) => (
            <motion.li
              key={e.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -48 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 dark:bg-white/5"
            >
              <span className="h-9 w-1.5 rounded-full" style={{ background: e.color }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{e.name}{e.note ? `: ${e.note}` : ""}</p>
                <p className="tnum text-xs text-slate-500 dark:text-slate-400">
                  {clock(e.started_at)} – {e.ended_at ? clock(e.ended_at) : "berjalan"}
                </p>
              </div>
              <span className="tnum text-sm font-semibold">
                {e.ended_at ? hm(+new Date(e.ended_at) - +new Date(e.started_at)) : hms(now - +new Date(e.started_at))}
              </span>
              <motion.button whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.85 }} onClick={() => del(e.id)} className="rounded-lg p-1.5 text-slate-400 hover:text-red-500" aria-label={`Hapus ${e.name}`}>
                <Trash2 size={16} />
              </motion.button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}
