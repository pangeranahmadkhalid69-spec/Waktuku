"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Category, Entry, addDays, dayStart, hm, overlap } from "@/lib/util";

function CountUp({ to, digits = 1 }: { to: number; digits?: number }) {
  const prev = useRef(0);
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(prev.current, to, { duration: 0.7, ease: "easeOut", onUpdate: setV });
    prev.current = to;
    return () => c.stop();
  }, [to]);
  return <>{v.toFixed(digits)}</>;
}

// Jaga identitas data agar grafik tidak mengulang animasi tiap detik
function useStable<T>(value: T): T {
  const key = JSON.stringify(value);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => value, [key]);
}

const card = "rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-[#141922] dark:ring-white/10";

export default function Stats({ entries, cats, now }: { entries: Entry[]; cats: Category[]; now: number }) {
  const [period, setPeriod] = useState<"day" | "week">("day");
  const today = dayStart(new Date(now));
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const sum = (c: Category, a: Date, b: Date) =>
    entries.filter((e) => e.category_id === c.id).reduce((s, e) => s + overlap(e, a, b, now), 0);

  const range: [Date, Date] = period === "day" ? [today, addDays(today, 1)] : [days[0], addDays(today, 1)];
  const pie = useStable(
    cats.map((c) => ({ name: c.name, color: c.color, value: Math.round(sum(c, ...range) / 60000) })).filter((d) => d.value > 0)
  );
  const week = useStable(
    days.map((d) => {
      const row: Record<string, number | string> = { label: d.toLocaleDateString("id-ID", { weekday: "short" }) };
      cats.forEach((c) => { row[c.name] = Math.round(sum(c, d, addDays(d, 1)) / 60000); });
      return row;
    })
  );

  const totalMin = pie.reduce((s, d) => s + d.value, 0);
  const top = [...pie].sort((a, b) => b.value - a.value)[0];
  const logged = days.filter((d) => cats.some((c) => sum(c, d, addDays(d, 1)) > 0)).length;
  const tip = { borderRadius: 12, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,.15)" };

  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        <div className={card}>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total {period === "day" ? "hari ini" : "7 hari"}</p>
          <p className="tnum mt-1 text-2xl font-extrabold"><CountUp to={Math.round(totalMin) / 60} />j</p>
        </div>
        <div className={card}>
          <p className="text-xs text-slate-500 dark:text-slate-400">Terbanyak</p>
          <p className="mt-1 truncate text-2xl font-extrabold" style={{ color: top?.color }}>{top?.name ?? "-"}</p>
        </div>
        <div className={card}>
          <p className="text-xs text-slate-500 dark:text-slate-400">Hari tercatat</p>
          <p className="tnum mt-1 text-2xl font-extrabold"><CountUp to={logged} digits={0} />/7</p>
        </div>
      </div>

      <div className={card}>
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Proporsi waktu</h2>
          <div className="flex rounded-full bg-slate-100 p-1 text-sm dark:bg-white/5">
            {(["day", "week"] as const).map((p) => (
              <button key={p} onClick={() => setPeriod(p)} className="relative rounded-full px-3 py-1 font-medium">
                {period === p && <motion.span layoutId="period" className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-white/15" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                <span className="relative">{p === "day" ? "Hari" : "Minggu"}</span>
              </button>
            ))}
          </div>
        </div>
        {pie.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-500">Belum ada data. Catat aktivitas pertamamu di tab Hari ini.</p>
        ) : (
          <div className="relative h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pie} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3} cornerRadius={6} stroke="none">
                  {pie.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={(v) => hm(Number(v) * 60000)} contentStyle={tip} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="tnum text-xl font-extrabold">{hm(totalMin * 60000)}</span>
            </div>
          </div>
        )}
      </div>

      <div className={card}>
        <h2 className="font-bold">7 hari terakhir</h2>
        <div className="mt-3 h-52">
          <ResponsiveContainer>
            <BarChart data={week}>
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#94A3B8", fontSize: 12 }} />
              <YAxis hide />
              <Tooltip formatter={(v) => hm(Number(v) * 60000)} contentStyle={tip} cursor={{ fill: "rgba(148,163,184,.12)" }} />
              {cats.map((c) => <Bar key={c.id} dataKey={c.name} stackId="a" fill={c.color} radius={[4, 4, 4, 4]} />)}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
