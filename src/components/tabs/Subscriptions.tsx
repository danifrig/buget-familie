"use client";

import { useState } from "react";
import { useData, api } from "@/components/store";
import { useToast, Modal, Field, Input, Select, Btn } from "@/components/ui";
import { ron, fmtDate, isThisMonth } from "@/lib/format";
import type { Subscription } from "@/lib/types";

const ICONS = ["📺", "🎵", "🎮", "☁️", "📰", "💪", "📱", "🍿", "🌐", "📦"];

export default function Subscriptions() {
  const { subscriptions, budgets, refresh } = useData();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Subscription | null>(null);
  const [pay, setPay] = useState<Subscription | null>(null);
  const [budgetId, setBudgetId] = useState("");
  const [form, setForm] = useState({ name: "", amount: "", billingDay: "1", icon: "📺", active: true });

  const reset = () => setForm({ name: "", amount: "", billingDay: "1", icon: "📺", active: true });

  const save = async () => {
    if (!form.name.trim()) return toast("Adaugă nume", "err");
    if (edit) {
      await api("/api/subscriptions", { id: edit.id, ...form, billingDay: Number(form.billingDay) }, "PATCH");
      toast("Abonament actualizat");
    } else {
      await api("/api/subscriptions", { ...form, billingDay: Number(form.billingDay) });
      toast("Abonament adăugat");
    }
    setOpen(false); setEdit(null); reset(); await refresh();
  };

  const del = async (s: Subscription) => {
    await fetch(`/api/subscriptions?id=${s.id}`, { method: "DELETE" });
    toast("Abonament șters"); await refresh();
  };

  const toggle = async (s: Subscription) => {
    await api("/api/subscriptions", { id: s.id, active: !s.active }, "PATCH");
    await refresh();
  };

  const doPay = async () => {
    if (!pay || !budgetId) return toast("Alege plicul", "err");
    const r = await api("/api/pay/subscription", { id: pay.id, budgetId: Number(budgetId) });
    if (!r.ok) return toast("Fonduri insuficiente", "err");
    toast("Abonament plătit"); setPay(null); setBudgetId(""); await refresh();
  };

  const total = subscriptions.filter((s) => s.active).reduce((a, s) => a + parseFloat(s.amount), 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">📺 Abonamente</h2>
          <p className="text-sm text-slate-400">Total lunar activ: <b className="text-violet-300">{ron(total)}</b></p>
        </div>
        <Btn onClick={() => { reset(); setOpen(true); }}>+ Abonament</Btn>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {subscriptions.map((s, i) => {
          const paidThisMonth = isThisMonth(s.lastPaidAt);
          return (
            <div key={s.id} className={`card p-5 anim-pop ${!s.active ? "opacity-50" : ""}`} style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <span className="w-11 h-11 grid place-items-center rounded-xl text-2xl bg-violet-500/15 shrink-0">{s.icon}</span>
                  <div className="min-w-0">
                    <div className="font-bold flex flex-wrap items-center gap-1.5">
                      {s.name}
                      {s.active && paidThisMonth && (
                        <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">✓ Luna asta</span>
                      )}
                      {s.active && !paidThisMonth && (
                        <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">⚠ Neplătit</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">se reînnoiește pe {s.billingDay}</div>
                    {s.lastPaidAt && (
                      <div className="text-xs text-emerald-400 mt-0.5">Plătit pe {fmtDate(s.lastPaidAt)}</div>
                    )}
                  </div>
                </div>
              <div className="flex gap-1">
                <button onClick={() => { setEdit(s); setForm({ name: s.name, amount: s.amount, billingDay: String(s.billingDay ?? 1), icon: s.icon ?? "📺", active: s.active ?? true }); setOpen(true); }} className="btn text-sm">✏️</button>
                <button onClick={() => del(s)} className="btn text-rose-400 text-sm">🗑️</button>
              </div>
            </div>
            <div className="text-2xl font-bold text-violet-300 mb-3">{ron(s.amount)}<span className="text-sm text-slate-500">/lună</span></div>
            <div className="grid grid-cols-2 gap-2">
              <Btn variant="ghost" className="!text-xs" onClick={() => toggle(s)}>{s.active ? "⏸ Pauză" : "▶ Activează"}</Btn>
              <Btn variant="ok" className="!text-xs" onClick={() => setPay(s)}>✓ Plătește</Btn>
            </div>
          </div>
        );
        })}
        {subscriptions.length === 0 && <p className="text-slate-500 col-span-full text-center py-10">Niciun abonament încă.</p>}
      </div>

      <Modal open={open} onClose={() => { setOpen(false); setEdit(null); }} title={edit ? "Editează abonament" : "Abonament nou"}>
        <Field label="Nume"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="ex: Netflix" /></Field>
        <Field label="Iconiță">
          <div className="flex flex-wrap gap-2">
            {ICONS.map((ic) => <button key={ic} onClick={() => setForm({ ...form, icon: ic })} className={`btn w-9 h-9 rounded-lg text-lg ${form.icon === ic ? "bg-violet-500/40 ring-2 ring-violet-400" : "bg-slate-700/50"}`}>{ic}</button>)}
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Cost lunar (RON)"><Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
          <Field label="Ziua reînnoirii"><Input type="number" value={form.billingDay} onChange={(e) => setForm({ ...form, billingDay: e.target.value })} /></Field>
        </div>
        <Btn onClick={save} className="w-full">{edit ? "Salvează" : "Adaugă"}</Btn>
      </Modal>

      <Modal open={!!pay} onClose={() => setPay(null)} title={`Plătește „${pay?.name}”`}>
        <p className="text-xs text-slate-400 mb-3">Se scoate {ron(pay?.amount ?? 0)} din plicul ales.</p>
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
