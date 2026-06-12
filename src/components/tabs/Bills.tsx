"use client";

import { useState } from "react";
import { useData, api } from "@/components/store";
import { useToast, Modal, Field, Input, Select, Btn } from "@/components/ui";
import { ron, fmtDate, daysUntil, isThisMonth } from "@/lib/format";
import type { Bill } from "@/lib/types";

const TYPES = [
  { v: "curent", icon: "⚡", unit: "kWh" },
  { v: "apă", icon: "💧", unit: "m³" },
  { v: "gaz", icon: "🔥", unit: "m³" },
  { v: "internet", icon: "🌐", unit: "GB" },
  { v: "telefon", icon: "📱", unit: "min" },
  { v: "întreținere", icon: "🏢", unit: "—" },
];

export default function Bills() {
  const { bills, budgets, refresh } = useData();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Bill | null>(null);
  const [pay, setPay] = useState<Bill | null>(null);
  const [budgetId, setBudgetId] = useState("");
  const [form, setForm] = useState({
    name: "", type: "curent", amount: "", consumption: "", unit: "kWh", issueDate: "", dueDate: "", icon: "⚡",
  });

  const reset = () => setForm({ name: "", type: "curent", amount: "", consumption: "", unit: "kWh", issueDate: "", dueDate: "", icon: "⚡" });

  const save = async () => {
    if (!form.name.trim()) return toast("Adaugă nume", "err");
    if (edit) {
      await api("/api/bills", { id: edit.id, ...form }, "PATCH");
      toast("Factură actualizată");
    } else {
      await api("/api/bills", form);
      toast("Factură adăugată");
    }
    setOpen(false); setEdit(null); reset(); await refresh();
  };

  const del = async (b: Bill) => {
    await fetch(`/api/bills?id=${b.id}`, { method: "DELETE" });
    toast("Factură ștearsă"); await refresh();
  };

  const doPay = async () => {
    if (!pay || !budgetId) return toast("Alege plicul", "err");
    const r = await api("/api/pay/bill", { id: pay.id, budgetId: Number(budgetId) });
    if (!r.ok) {
      const d = await r.json().catch(() => ({}));
      return toast(d.error || "Fonduri insuficiente", "err");
    }
    toast("Factură plătită"); setPay(null); setBudgetId(""); await refresh();
  };

  const resetBill = async (b: Bill) => {
    await api("/api/bills", { id: b.id, paid: false }, "PATCH");
    toast("Marcata ca neplătită"); await refresh();
  };

  const setType = (v: string) => {
    const t = TYPES.find((x) => x.v === v)!;
    setForm({ ...form, type: v, icon: t.icon, unit: t.unit });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">🧾 Facturi & utilități</h2>
          <p className="text-sm text-slate-400">Evidență consum, preț și avertizare scadență.</p>
        </div>
        <Btn onClick={() => { reset(); setOpen(true); }}>+ Factură</Btn>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {bills.map((b, i) => {
          const dd = daysUntil(b.dueDate);
          const warn = !b.paid && dd !== null && dd <= 5;
          const over = !b.paid && dd !== null && dd < 0;
          const paidThisMonth = b.paid && isThisMonth(b.paidAt);
          return (
            <div key={b.id} className={`card p-5 anim-pop ${over ? "ring-1 ring-rose-500/50" : warn ? "ring-1 ring-amber-500/40" : ""}`} style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 grid place-items-center rounded-xl text-2xl bg-cyan-500/15">{b.icon}</span>
                  <div>
                    <div className="font-bold flex flex-wrap items-center gap-1.5">
                      {b.name}
                      {paidThisMonth && (
                        <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">✓ Plătită luna asta</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 capitalize">{b.type}</div>
                    {b.paid && b.paidAt && (
                      <div className="text-xs text-emerald-400 mt-0.5">Plătit pe {fmtDate(b.paidAt)}</div>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEdit(b); setForm({ name: b.name, type: b.type ?? "curent", amount: b.amount, consumption: b.consumption ?? "", unit: b.unit ?? "", issueDate: b.issueDate ?? "", dueDate: b.dueDate ?? "", icon: b.icon ?? "⚡" }); setOpen(true); }} className="btn text-sm">✏️</button>
                  <button onClick={() => del(b)} className="btn text-rose-400 text-sm">🗑️</button>
                </div>
              </div>
              <div className="text-2xl font-bold text-cyan-300 mb-1">{ron(b.amount)}</div>
              <div className="text-xs text-slate-400">Consum: {b.consumption} {b.unit}</div>
              <div className="flex items-center justify-between mt-2 text-xs">
                <span className="text-slate-400">Scadent: {fmtDate(b.dueDate)}</span>
                {b.paid ? (
                  <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">✓ Plătită</span>
                ) : over ? (
                  <span className="bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full animate-pulse">⚠ Restant</span>
                ) : warn ? (
                  <span className="bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">⏰ {dd} zile</span>
                ) : dd !== null ? (
                  <span className="text-slate-500">{dd} zile</span>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <Btn
                  variant="ok"
                  disabled={!!b.paid}
                  onClick={() => setPay(b)}
                >
                  {b.paid ? "Deja plătită" : "✓ Achită"}
                </Btn>
                {b.paid && (
                  <Btn variant="ghost" className="!text-xs" onClick={() => resetBill(b)}>
                    ↺ Resetează
                  </Btn>
                )}
              </div>
            </div>
          );
        })}
        {bills.length === 0 && <p className="text-slate-500 col-span-full text-center py-10">Nicio factură încă.</p>}
      </div>

      <Modal open={open} onClose={() => { setOpen(false); setEdit(null); }} title={edit ? "Editează factura" : "Factură nouă"}>
        <Field label="Nume"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="ex: Enel iulie" /></Field>
        <Field label="Tip">
          <Select value={form.type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => <option key={t.v} value={t.v}>{t.icon} {t.v}</option>)}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Sumă (RON)"><Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
          <Field label={`Consum (${form.unit})`}><Input type="number" value={form.consumption} onChange={(e) => setForm({ ...form, consumption: e.target.value })} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Data emiterii"><Input type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} /></Field>
          <Field label="Data scadentă"><Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></Field>
        </div>
        <Btn onClick={save} className="w-full">{edit ? "Salvează" : "Adaugă"}</Btn>
      </Modal>

      <Modal open={!!pay} onClose={() => setPay(null)} title={`Achită „${pay?.name}”`}>
        <p className="text-xs text-slate-400 mb-3">Se scoate {ron(pay?.amount ?? 0)} din plicul ales, ca cheltuială.</p>
        <Field label="Din plicul">
          <Select value={budgetId} onChange={(e) => setBudgetId(e.target.value)}>
            <option value="">Alege...</option>
            {budgets.map((b) => <option key={b.id} value={b.id}>{b.icon} {b.name} ({ron(b.balance)})</option>)}
          </Select>
        </Field>
        <Btn variant="ok" onClick={doPay} className="w-full">Achită</Btn>
      </Modal>
    </div>
  );
}
