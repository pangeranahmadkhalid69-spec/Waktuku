"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { Category, Entry, addDays, dayStart } from "@/lib/util";
import * as store from "@/lib/store";
import Timer from "@/components/Timer";
import Timeline from "@/components/Timeline";
import Stats from "@/components/Stats";

export default function Home() {
  const [cats, setCats] = useState<Category[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [tab, setTab] = useState<"today" | "stats">("today");
  const [dark, setDark] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    setNow(Date.now());
    setDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);

  const load = useCallback(async () => {
    const from = addDays(dayStart(new Date()), -6).toISOString();
    const to = addDays(dayStart(new Date()), 1).toISOString();
    setCats(store.categories());
    setEntries(store.entries(from, to));
  }, []);
  useEffect(() => {
    load();
    window.addEventListener("storage", load); // sinkron antar-tab
    return () => window.removeEventListener("storage", load);
  }, [load]);

  if (!now) return null;
  const running = entries.find((e) => !e.ended_at);

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto max-w-2xl px-4 pb-28 pt-8">
        <header className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Waktuku</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {new Date(now).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}
            </p>
          </div>
          <motion.button
            onClick={() => setDark((d) => !d)}
            whileTap={{ scale: 0.85, rotate: 20 }}
            className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-sm ring-1 ring-slate-200 dark:bg-[#141922] dark:ring-white/10"
            aria-label="Ganti tema"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={dark ? "moon" : "sun"} initial={{ rotate: -80, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 80, opacity: 0 }} transition={{ duration: 0.15 }}>
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </header>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.18 }} className="space-y-5">
            {tab === "today" ? (
              <>
                <Timer cats={cats} running={running} now={now} reload={load} />
                <Timeline entries={entries} now={now} reload={load} />
              </>
            ) : (
              <Stats entries={entries} cats={cats} now={now} />
            )}
          </motion.div>
        </AnimatePresence>

        <nav className="fixed inset-x-0 bottom-5 mx-auto flex w-fit gap-1 rounded-full bg-white/90 p-1.5 shadow-lg ring-1 ring-slate-200 backdrop-blur dark:bg-[#141922]/90 dark:ring-white/10">
          {(["today", "stats"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className="relative rounded-full px-6 py-2 text-sm font-semibold">
              {tab === t && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-brand" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
              <span className={`relative ${tab === t ? "text-white" : "text-slate-500 dark:text-slate-400"}`}>{t === "today" ? "Hari ini" : "Statistik"}</span>
            </button>
          ))}
        </nav>
      </main>
    </MotionConfig>
  );
}
