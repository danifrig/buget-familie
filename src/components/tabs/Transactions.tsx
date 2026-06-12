"use client";

import { useState } from "react";
import { useData } from "@/components/store";
import { ron, fmtDate } from "@/lib/format";

const FILTERS = [
  { v: "all", label: "Toate" },
  { v: "income", label: "Venituri" },
  { v: "expense", label: "Cheltuieli" },
  { v: "allocation", label: "Alocări" },
  { v: "transfer", label: "Transferuri" },
];

export default function Transactions() {
  const { transactions } = useData();
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");

  const list = transactions.filter((t) => {
    if (filter !== "all" && t.type !== filter) return false;
    if (q && !t.description.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const color = (type: string) =>
    type === "income" ? "text-emerald-400" : type === "expense" ? "text-rose-400" : "text-indigo-300";
  const sign = (type: string) => (type === "income" ? "+" : type === "expense" ? "−" : "");

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">🧾 Tranzacții</h2>
        <p className="text-sm text-slate-400">Jurnalul complet: venituri, cheltuieli, alocări și transferuri.</p>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        {FILTERS.map((f) => (
          <button
            key={f.v}
            onClick={() => setFilter(f.v)}
            className={`btn px-3 py-1.5 rounded-full text-xs font-semibold ${
              filter === f.v ? "bg-indigo-500 text-white" : "bg-slate-700/50 text-slate-300"
            }`}
          >
            {f.label}
          </button>
        ))}
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Caută..."
          className="glass-input rounded-full px-4 py-1.5 text-xs ml-auto"
        />
      </div>

      <div className="card divide-y divide-slate-700/40">
        {list.length === 0 && <p className="text-slate-500 text-center py-10">Nicio tranzacție.</p>}
        {list.map((t, i) => (
          <div
            key={t.id}
            className="flex items-center justify-between px-4 py-3 hover:bg-slate-800/30 anim-slide"
            style={{ animationDelay: `${Math.min(i * 25, 400)}ms` }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 grid place-items-center rounded-xl bg-slate-700/40 text-lg shrink-0">{t.icon}</span>
              <div className="min-w-0">
                <div className="font-medium truncate">{t.description}</div>
                <div className="text-xs text-slate-400">
                  {fmtDate(t.createdAt)} · <span className="capitalize">{t.category ?? t.type}</span>
                  {t.owner && ` · ${t.owner} ${t.accountType ?? ""}`}
                </div>
              </div>
            </div>
            <div className={`font-bold whitespace-nowrap ${color(t.type)}`}>
              {sign(t.type)}{ron(t.amount)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
