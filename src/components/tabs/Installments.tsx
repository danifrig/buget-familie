"use client";

import { useState } from "react";
import { useData, api } from "@/components/store";
import { useToast, Modal, Field, Input, Select, Btn, Progress } from "@/components/ui";
import { ron, num, fmtDate, isThisMonth } from "@/lib/format";
import type { Installment } from "@/lib/types";

export default function Installments() {
  const { installments, budgets, refresh } = useData();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Installment | null>(null);
  const [pay, setPay] = useState<Installment | null>(null);
  const [budgetId, setBudgetId] = useState("");
  const [form, setForm] = useState({ name: "", totalAmount: "", monthlyAmount: "", dueDay: "1" });

  const reset = () => setForm({ name: "", totalAmount: "", monthlyAmount: "", dueDay: "1" });

  const save = async () => {
    if (!form.name.trim()) return toast("Adaugă nume", "err");
    if (edit) {
      await api("/api/installments", {
        id: edit.id,
        name: form.name,
        totalAmount: form.totalAmount,
        monthlyAmount: form.monthlyAmount,
        dueDay: Number(form.dueDay),
      }, "PATCH");
      toast("Rată actualizată");
    } else {
      await api("/api/installments", {
        name: form.name,
        totalAmount: form.totalAmount || "0",
        remainingAmount: form.totalAmount || "0",
        monthlyAmount: form.monthlyAmount || "0",
        dueDay: Number(form.dueDay),
      });
      toast("Rată adăugată");
    }
    setOpen(false);
    setEdit(null);
    reset();
    await refresh();
  };

  const del = async (i: Installment) => {
    await fetch(`/api/installments?id=${i.id}`, { method: "DELETE" });
    toast("Rată ștearsă");
    await refresh();
  };

  const doPay = async () => {
    if (!pay || !budgetId) return toast("Alege plicul", "err");
    const r = await api("/api/pay/installment", { id: pay.id, budgetId: Number(budgetId) });
    if (!r.ok) return toast("Fonduri insuficiente", "err");
    toast("Rată plătită din plic");
    setPay(null);
    setBudgetId("");
    await refresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">🏦 Rate & credite</h2>
          <p className="text-sm text-slate-400">Cât mai ai de plătit și scadența.</p>
        </div>
        <Btn onClick={() => { reset(); setOpen(true); }}>+ Rată nouă</Btn>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {installments.map((i, idx) => {
          const paid = num(i.totalAmount) - num(i.remainingAmount);
          const pct = num(i.totalAmount) > 0 ? (paid / num(i.totalAmount)) * 100 : 0;
          const done = num(i.remainingAmount) <= 0;
          const paidThisMonth = isThisMonth(i.lastPaidAt);
          return (
            <div key={i.id} className="card p-5 anim-pop" style={{ animationDelay: `${idx * 50}ms` }}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-bold flex flex-wrap items-center gap-1.5">🏦 {i.name}
                    {done ? (
                      <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">Achitată</span>
                    ) : paidThisMonth ? (
                      <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">✓ Plătită luna asta</span>
                    ) : null}
                  </div>
                  <div className="text-xs text-slate-400">scadență: ziua {i.dueDay} a lunii</div>
                  {paidThisMonth ? (
                    <div className="text-xs text-emerald-400 mt-0.5">Plătit pe {fmtDate(i.lastPaidAt)}</div>
                  ) : !done ? (
                    <div className="text-xs text-amber-400 mt-0.5">⚠ Neplătită luna asta</div>
                  ) : null}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEdit(i); setForm({ name: i.name, totalAmount: i.totalAmount, monthlyAmount: i.monthlyAmount, dueDay: String(i.dueDay ?? 1) }); setOpen(true); }} className="btn text-sm">✏️</button>
                  <button onClick={() => del(i)} className="btn text-rose-400 text-sm">🗑️</button>
                </div>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Rămas de plată</span>
                <span className="font-bold text-amber-300">{ron(i.remainingAmount)}</span>
              </div>
              <Progress value={pct} color="#f59e0b" />
              <div className="flex justify-between text-xs text-slate-400 mt-2">
                <span>Rată lunară: {ron(i.monthlyAmount)}</span>
                <span>din {ron(i.totalAmount)}</span>
              </div>
              <Btn variant="ok" className="w-full mt-3" disabled={done} onClick={() => setPay(i)}>
                ✓ Plătește rata din plic
              </Btn>
            </div>
          );
        })}
        {installments.length === 0 && <p className="text-slate-500 col-span-full text-center py-10">Nicio rată încă.</p>}
      </div>

      <Modal open={open} onClose={() => { setOpen(false); setEdit(null); }} title={edit ? "Editează rata" : "Rată nouă"}>
        <Field label="Nume"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="ex: Credit telefon" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Total credit (RON)"><Input type="number" value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: e.target.value })} /></Field>
          <Field label="Rată lunară (RON)"><Input type="number" value={form.monthlyAmount} onChange={(e) => setForm({ ...form, monthlyAmount: e.target.value })} /></Field>
        </div>
        <Field label="Ziua scadentă (1-31)"><Input type="number" value={form.dueDay} onChange={(e) => setForm({ ...form, dueDay: e.target.value })} /></Field>
        <Btn onClick={save} className="w-full">{edit ? "Salvează" : "Adaugă"}</Btn>
      </Modal>

      <Modal open={!!pay} onClose={() => setPay(null)} title={`Plătește „${pay?.name}”`}>
        <p className="text-xs text-slate-400 mb-3">Se va scoate {ron(pay?.monthlyAmount ?? 0)} din plicul ales, ca cheltuială.</p>
        <Field label="Din plicul">
          <Select value={budgetId} onChange={(e) => setBudgetId(e.target.value)}>
            <option value="">Alege...</option>
            {budgets.map((b) => <option key={b.id} value={b.id}>{b.icon} {b.name} ({ron(b.balance)})</option>)}
          </Select>
        </Field>
        <Btn variant="ok" onClick={doPay} className="w-full">Plătește</Btn>
      </Modal>
    </div>
  );
}
