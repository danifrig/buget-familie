"use client";

import { useState } from "react";
import { useData, api } from "@/components/store";
import { useToast, Modal, Field, Input, Select, Btn } from "@/components/ui";
import { ron } from "@/lib/format";
import Goals from "@/components/tabs/Goals";
import type { RecurringIncome } from "@/lib/types";

const QUICK = [
  { label: "Salariu", amount: 0, icon: "💼", custom: true },
  { label: "Bonus", amount: 0, icon: "🎁", custom: true },
  { label: "Freelance", amount: 0, icon: "💻", custom: true },
  { label: "Cadou bani", amount: 0, icon: "💝", custom: true },
];

export default function Person({ owner }: { owner: "dani" | "diana" }) {
  const { accounts, recurring, refresh } = useData();
  const toast = useToast();
  const cfg = owner === "dani"
    ? { name: "Dani", color: "#6366f1", emoji: "👨" }
    : { name: "Diana", color: "#ec4899", emoji: "👩" };

  const myAccounts = accounts.filter((a) => a.owner === owner);
  const myRecurring = recurring.filter((r) => r.owner === owner);

  const [income, setIncome] = useState({ open: false, label: "", icon: "💵", amount: "", accountType: "card" });
  const [recOpen, setRecOpen] = useState(false);
  const [recEdit, setRecEdit] = useState<RecurringIncome | null>(null);
  const [recForm, setRecForm] = useState({ name: "", amount: "", accountType: "card", payDay: "1" });

  const openIncome = (label: string, icon: string) => {
    setIncome({ open: true, label, icon, amount: "", accountType: "card" });
  };

  const submitIncome = async () => {
    const amt = Number(income.amount);
    if (!amt) return toast("Introdu o sumă", "err");
    await api("/api/actions/income", {
      owner,
      accountType: income.accountType,
      amount: amt,
      description: `Venit ${cfg.name}: ${income.label}`,
      icon: income.icon,
    });
    toast(`+${ron(amt)} → ${cfg.name} ${income.accountType}`);
    setIncome({ ...income, open: false, amount: "" });
    await refresh();
  };

  const saveRec = async () => {
    if (!recForm.name.trim()) return toast("Adaugă nume", "err");
    if (recEdit) {
      await api("/api/recurring-incomes", { id: recEdit.id, owner, ...recForm, payDay: Number(recForm.payDay) }, "PATCH");
      toast("Venit actualizat");
    } else {
      await api("/api/recurring-incomes", { owner, ...recForm, payDay: Number(recForm.payDay) });
      toast("Venit stabil adăugat");
    }
    setRecOpen(false); setRecEdit(null); setRecForm({ name: "", amount: "", accountType: "card", payDay: "1" });
    await refresh();
  };

  const delRec = async (r: RecurringIncome) => {
    await fetch(`/api/recurring-incomes?id=${r.id}`, { method: "DELETE" });
    toast("Șters"); await refresh();
  };

  const collectRec = async (r: RecurringIncome) => {
    await api("/api/actions/income", {
      owner,
      accountType: r.accountType,
      amount: Number(r.amount),
      description: `Venit ${cfg.name}: ${r.name}`,
      icon: "💼",
    });
    toast(`+${ron(r.amount)} încasat (${r.name})`); await refresh();
  };

  return (
    <div className="space-y-6">
      <div className="card p-6 anim-fade" style={{ background: `linear-gradient(135deg, ${cfg.color}22, transparent)` }}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 grid place-items-center rounded-2xl text-4xl" style={{ background: `${cfg.color}33` }}>{cfg.emoji}</div>
          <div>
            <h2 className="text-2xl font-bold">Zona {cfg.name}</h2>
            <div className="flex gap-3 mt-1 text-sm">
              {myAccounts.length === 0 && <span className="text-slate-400">Niciun cont încă</span>}
              {myAccounts.map((a) => (
                <span key={a.id} className="text-slate-300">
                  {a.type === "cash" ? "💵" : "💳"} {ron(a.balance)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Venituri rapide */}
      <div>
        <h3 className="font-bold mb-3 flex items-center gap-2">⚡ Venituri rapide</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK.map((q, i) => (
            <button
              key={q.label}
              onClick={() => openIncome(q.label, q.icon)}
              className="btn card p-4 text-center anim-pop"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="text-3xl mb-1">{q.icon}</div>
              <div className="text-sm font-semibold">{q.label}</div>
              <div className="text-xs text-slate-400">adaugă sumă</div>
            </button>
          ))}
          <button onClick={() => openIncome("Alt venit", "💵")} className="btn card p-4 text-center border-dashed anim-pop" style={{ animationDelay: "200ms" }}>
            <div className="text-3xl mb-1">➕</div>
            <div className="text-sm font-semibold">Sumă custom</div>
            <div className="text-xs text-slate-400">orice venit</div>
          </button>
        </div>
      </div>

      {/* Venituri stabile */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold flex items-center gap-2">📅 Venituri stabile</h3>
          <Btn onClick={() => { setRecForm({ name: "", amount: "", accountType: "card", payDay: "1" }); setRecOpen(true); }}>+ Adaugă</Btn>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {myRecurring.map((r, i) => (
            <div key={r.id} className="card p-4 anim-pop" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-bold flex items-center gap-2">💼 {r.name}</div>
                  <div className="text-xs text-slate-400">ziua {r.payDay} · {r.accountType}</div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setRecEdit(r); setRecForm({ name: r.name, amount: r.amount, accountType: r.accountType ?? "card", payDay: String(r.payDay ?? 1) }); setRecOpen(true); }} className="btn text-sm">✏️</button>
                  <button onClick={() => delRec(r)} className="btn text-rose-400 text-sm">🗑️</button>
                </div>
              </div>
              <div className="text-xl font-bold text-emerald-300 my-2">{ron(r.amount)}</div>
              <Btn variant="ok" className="w-full !text-xs" onClick={() => collectRec(r)}>✓ Încasează acum</Btn>
            </div>
          ))}
          {myRecurring.length === 0 && <p className="text-slate-500 col-span-full text-center py-6 text-sm">Niciun venit stabil. Ex: salariul care intră pe data de 5.</p>}
        </div>
      </div>

      {/* Dorintele persoanei */}
      <div className="border-t border-slate-700/40 pt-4">
        <Goals filterOwner={owner} />
      </div>

      {/* Modal venit */}
      <Modal open={income.open} onClose={() => setIncome({ ...income, open: false })} title={`${income.icon} ${income.label} — ${cfg.name}`}>
        <Field label="Sumă (RON)">
          <Input type="number" autoFocus value={income.amount} onChange={(e) => setIncome({ ...income, amount: e.target.value })} placeholder="ex: 2600" />
        </Field>
        <Field label="Intră în contul">
          <Select value={income.accountType} onChange={(e) => setIncome({ ...income, accountType: e.target.value })}>
            <option value="card">💳 Card</option>
            <option value="cash">💵 Cash</option>
          </Select>
        </Field>
        <Btn variant="ok" onClick={submitIncome} className="w-full">Adaugă venit</Btn>
      </Modal>

      {/* Modal venit recurent */}
      <Modal open={recOpen} onClose={() => { setRecOpen(false); setRecEdit(null); }} title={recEdit ? "Editează venit stabil" : "Venit stabil nou"}>
        <Field label="Nume"><Input value={recForm.name} onChange={(e) => setRecForm({ ...recForm, name: e.target.value })} placeholder="ex: Salariu firmă" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Sumă (RON)"><Input type="number" value={recForm.amount} onChange={(e) => setRecForm({ ...recForm, amount: e.target.value })} /></Field>
          <Field label="Ziua intrării"><Input type="number" value={recForm.payDay} onChange={(e) => setRecForm({ ...recForm, payDay: e.target.value })} /></Field>
        </div>
        <Field label="În contul">
          <Select value={recForm.accountType} onChange={(e) => setRecForm({ ...recForm, accountType: e.target.value })}>
            <option value="card">💳 Card</option>
            <option value="cash">💵 Cash</option>
          </Select>
        </Field>
        <Btn onClick={saveRec} className="w-full">{recEdit ? "Salvează" : "Adaugă"}</Btn>
      </Modal>
    </div>
  );
}
