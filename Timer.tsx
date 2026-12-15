"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Plus, Square } from "lucide-react";
import { Category, Entry, hms } from "@/lib/util";
import * as store from "@/lib/store";

const PALETTE = ["#2457F5", "#7C3AED", "#0EA5A4", "#F59E0B", "#EC4899", "#EF4444", "#22C55E", "#64748B"];

type Props = { cats: Category[]; running?: Entry; now: number; reload: () => Promise<void> | void };

export default function Timer({ cats, running, now, reload }: Props) {
  const [sel, setSel] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (sel === null && cats.length) setSel(cats[0].id); }, [cats, sel]);

  const start = async () => {
    if (sel === null) return;
    store.startEntry(sel, note);
    setNote("");
    await reload();
  };
  const stop = async () => {
    if (!running) return;
    store.stopEntry(running.id);
    await reload();
  };
  const toggle = () => (running ? stop() : start());

  // Spasi = start/stop (kecuali saat mengetik)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.code !== "Space" || ["INPUT", "TEXTAREA", "BUTTON"].includes(t.tagName)) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const addCat = async () => {
    if (!name.trim()) return;
    const res = store.addCategory(name, PALETTE[cats.length % PALETTE.length]);
    if (!res.ok) { setError(res.error); return; }
    setName(""); setAdding(false); setError("");
    await reload();
    setSel(res.category.id);
  };

  const color = running?.color ?? cats.find((c) => c.id === sel)?.color ?? "#2457F5";
  const elapsed = running ? hms(now - +new Date(running.started_at)) : "00:00:00";

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 dark:bg-[#141922] dark:ring-white/10">
      <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
        <span className="relative flex h-2.5 w-2.5">
          {running && <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: color }} />}
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: running ? color : "#94A3B8" }} />
        </span>
        {running ? `${running.name}${running.note ? `: ${running.note}` : ""}` : "Belum ada yang berjalan"}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="tnum flex text-5xl font-extrabold tracking-tight sm:text-6xl" aria-label={`Durasi ${elapsed}`}>
          {elapsed.split("").map((ch, i) => (
            <motion.span
              key={`${i}-${ch}`}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.18 }}
              className={ch === ":" ? "px-0.5 opacity-40" : ""}
            >
              {ch}
            </motion.span>
          ))}
        </div>

        <motion.button
          onClick={toggle}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.9 }}
          animate={{ backgroundColor: running ? "#EF4444" : color }}
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full text-white shadow-lg"
          aria-label={running ? "Hentikan timer" : "Mulai timer"}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={running ? "stop" : "play"}
              initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {running ? <Square size={22} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>

      <AnimatePresence initial={false}>
        {!running && (
          <motion.div key="picker" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="-mx-1 overflow-hidden px-1">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && start()}
              placeholder="Sedang mengerjakan apa?"
              className="mt-5 w-full rounded-xl bg-slate-100 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-brand/40 dark:bg-white/5"
            />
            <div className="mt-4 flex flex-wrap items-center gap-2 pb-1">
              {cats.map((c) => (
                <motion.button key={c.id} onClick={() => setSel(c.id)} whileTap={{ scale: 0.93 }} className="relative rounded-full bg-slate-100 px-4 py-1.5 text-sm font-medium dark:bg-white/5">
                  {sel === c.id && (
                    <motion.span layoutId="chip" className="absolute inset-0 rounded-full" style={{ background: c.color }} transition={{ type: "spring", stiffness: 500, damping: 34 }} />
                  )}
                  <span className="relative flex items-center gap-2" style={{ color: sel === c.id ? "#fff" : undefined }}>
                    <span className="h-2 w-2 rounded-full" style={{ background: sel === c.id ? "#fff" : c.color }} />
                    {c.name}
                  </span>
                </motion.button>
              ))}
              {adding ? (
                <motion.input
                  autoFocus
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 140, opacity: 1 }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") addCat(); if (e.key === "Escape") setAdding(false); }}
                  placeholder="Nama kategori"
                  className="rounded-full bg-slate-100 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-brand/40 dark:bg-white/5"
                />
              ) : (
                <motion.button onClick={() => setAdding(true)} whileHover={{ rotate: 90 }} whileTap={{ scale: 0.85 }} className="grid h-8 w-8 place-items-center rounded-full text-slate-400 ring-1 ring-slate-300 dark:ring-white/15" aria-label="Tambah kategori">
                  <Plus size={16} />
                </motion.button>
              )}
            </div>
            {error && <p className="pb-1 text-sm text-red-500">{error}</p>}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-4 text-xs text-slate-400">Tekan Spasi untuk {running ? "menghentikan" : "memulai"} timer.</p>
    </section>
  );
}
