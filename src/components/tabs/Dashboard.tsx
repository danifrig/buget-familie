"use client";

import { useData } from "@/components/store";
import { ron, num, fmtDate } from "@/lib/format";
import { Progress } from "@/components/ui";

function Stat({
  label,
  value,
  icon,
  sub,
  accent,
  delay,
}: {
  label: string;
  value: string;
  icon: string;
  sub?: string;
  accent: string;
  delay: number;
}) {
  return (
    <div
      className="card p-4 anim-fade"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span
          className="w-9 h-9 grid place-items-center rounded-xl text-lg"
          style={{ background: `${accent}22` }}
        >
          {icon}
        </span>
      </div>
      <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  );
}

export default function Dashboard({ go }: { go: (t: string) => void }) {
  const { summary, budgets, bills, installments } = useData();
  if (!summary) return null;

  const priorityBudgets = [...budgets]
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
    .slice(0, 4);

  const upcoming = bills
    .filter((b) => !b.paid && b.dueDate)
    .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1))
    .slice(0, 3);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Salut, <span className="gradient-text">Dani & Diana</span> 👋
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Iată cum stați financiar luna aceasta.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat
          label="Disponibil în conturi"
          value={ron(summary.totalCash)}
          icon="🏦"
          accent="#22c55e"
          sub="cash + card"
          delay={0}
        />
        <Stat
          label="În plicuri (bugete)"
          value={ron(summary.totalBudgets)}
          icon="✉️"
          accent="#6366f1"
          sub="bani rezervați"
          delay={60}
        />
        <Stat
          label="Venituri luna asta"
          value={ron(summary.income)}
          icon="📈"
          accent="#06b6d4"
          delay={120}
        />
        <Stat
          label="Cheltuieli luna asta"
          value={ron(summary.expense)}
          icon="📉"
          accent="#f43f5e"
          delay={180}
        />
      </div>

      {/* Cat ne permitem pe zi */}
      <div className="card p-5 anim-fade tab-active" style={{ animationDelay: "200ms" }}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <div className="text-xs text-slate-400 font-medium">
              Cât vă permiteți pe zi
            </div>
            <div className="text-3xl font-bold gradient-text mt-1">
              {ron(summary.safeDaily)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              pentru următoarele {summary.daysLeft} zile · după rate, abonamente
              și facturi neplătite ({ron(summary.fixedRemaining)})
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">Sold net lună</div>
            <div
              className={`text-xl font-bold ${
                summary.net >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {summary.net >= 0 ? "+" : ""}
              {ron(summary.net)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Conturi */}
        <div className="card p-5 anim-fade" style={{ animationDelay: "260ms" }}>
          <h3 className="font-bold mb-3 flex items-center gap-2">💳 Conturi</h3>
          <div className="space-y-2">
            {summary.accounts.length === 0 && (
              <p className="text-sm text-slate-500">
                Niciun cont încă — adaugă venituri din zona Dani sau Diana.
              </p>
            )}
            {summary.accounts.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-lg bg-slate-800/40 px-3 py-2.5"
              >
                <span className="text-sm flex items-center gap-2">
                  <span>{a.type === "cash" ? "💵" : "💳"}</span>
                  <span className="capitalize font-medium">{a.owner}</span>
                  <span className="text-slate-500 text-xs uppercase">
                    {a.type}
                  </span>
                </span>
                <span className="font-bold text-emerald-300">
                  {ron(a.balance)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bugete prioritare */}
        <div className="card p-5 anim-fade" style={{ animationDelay: "320ms" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold flex items-center gap-2">⭐ Plicuri prioritare</h3>
            <button
              onClick={() => go("budgets")}
              className="btn text-xs text-indigo-300"
            >
              Vezi toate →
            </button>
          </div>
          <div className="space-y-3">
            {priorityBudgets.length === 0 && (
              <p className="text-sm text-slate-500">Niciun buget încă.</p>
            )}
            {priorityBudgets.map((b) => {
              const pct = num(b.target) > 0 ? (num(b.balance) / num(b.target)) * 100 : 0;
              return (
                <div key={b.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="flex items-center gap-1.5">
                      <span>{b.icon}</span>
                      {b.name}
                    </span>
                    <span className="font-semibold">{ron(b.balance)}</span>
                  </div>
                  <Progress value={pct} color={b.color ?? "#818cf8"} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Scadente */}
        <div className="card p-5 anim-fade" style={{ animationDelay: "360ms" }}>
          <h3 className="font-bold mb-3 flex items-center gap-2">⏰ Urmează la plată</h3>
          <div className="space-y-2">
            {upcoming.length === 0 && installments.length === 0 && (
              <p className="text-sm text-slate-500">Nimic scadent. 🎉</p>
            )}
            {upcoming.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-lg bg-amber-500/10 border border-amber-400/20 px-3 py-2.5"
              >
                <span className="text-sm flex items-center gap-2">
                  {b.icon} {b.name}
                </span>
                <span className="text-xs text-amber-300">
                  {ron(b.amount)} · {fmtDate(b.dueDate)}
                </span>
              </div>
            ))}
            {installments
              .filter((i) => num(i.remainingAmount) > 0)
              .slice(0, 2)
              .map((i) => (
                <div
                  key={i.id}
                  className="flex items-center justify-between rounded-lg bg-slate-800/40 px-3 py-2.5"
                >
                  <span className="text-sm flex items-center gap-2">🏦 {i.name}</span>
                  <span className="text-xs text-slate-300">
                    {ron(i.monthlyAmount)}/lună · ziua {i.dueDay}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* Tranzactii recente */}
        <div className="card p-5 anim-fade" style={{ animationDelay: "400ms" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold flex items-center gap-2">🧾 Tranzacții recente</h3>
            <button
              onClick={() => go("transactions")}
              className="btn text-xs text-indigo-300"
            >
              Vezi toate →
            </button>
          </div>
          <div className="space-y-1.5">
            {summary.recent.length === 0 && (
              <p className="text-sm text-slate-500">Nicio tranzacție încă.</p>
            )}
            {summary.recent.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-lg hover:bg-slate-800/40 px-2 py-2 anim-slide"
              >
                <span className="text-sm flex items-center gap-2 truncate">
                  <span>{t.icon}</span>
                  <span className="truncate">{t.description}</span>
                </span>
                <span
                  className={`text-sm font-semibold whitespace-nowrap ${
                    t.type === "income"
                      ? "text-emerald-400"
                      : t.type === "expense"
                      ? "text-rose-400"
                      : "text-slate-300"
                  }`}
                >
                  {t.type === "income" ? "+" : t.type === "expense" ? "−" : ""}
                  {ron(t.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
