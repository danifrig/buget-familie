"use client";

import { useState } from "react";
import { useData, api } from "@/components/store";
import { useToast, Modal, Field, Input, Select, Btn, Progress } from "@/components/ui";
import { ron, num } from "@/lib/format";
import type { Goal } from "@/lib/types";

const ICONS = ["🎯", "🏖️", "🚗", "🏠", "💍", "📱", "💻", "🎸", "👶", "🎓", "🛋️", "🎮"];

export default function Goals({ filterOwner }: { filterOwner?: string }) {
  const { goals, budgets, refresh } = useData();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Goal | null>(null);
  const [contrib, setContrib] = useState<Goal | null>(null);
  const [form, setForm] = useState({ name: "", owner: filterOwner ?? "comun", target: "", icon: "🎯" });
  const [cForm, setCForm] = useState({ source: "account", owner: "dani", accountType: "card", budgetId: "", amount: "" });

  const list = filterOwner ? goals.filter((g) => g.owner === filterOwner) : goals;

  const reset = () => setForm({ name: "", owner: filterOwner ?? "comun", target: "", icon: "🎯" });

  const save = async () => {
    if (!form.name.trim()) return toast("Adaugă nume", "err");
    if (edit) {
      await api("/api/goals", { id: edit.id, ...form }, "PATCH");
      toast("Obiectiv actualizat");
    } else {
      await api("/api/goals", form);
      toast("Obiectiv creat");
    }
    setOpen(false); setEdit(null); reset(); await refresh();
  };

  const del = async (g: Goal) => {
    await fetch(`/api/goals?id=${g.id}`, { method: "DELETE" });
    toast("Obiectiv șters"); await refresh();
  };

  const doContrib = async () => {
    const amt = Number(cForm.amount);
    if (!contrib || !amt) return;
    if (cForm.source === "budget" && !cForm.budgetId) return toast("Alege plicul", "err");
    const r = await api("/api/goals/contribute", { id: contrib.id, ...cForm, amount: amt });
    if (!r.ok) return toast("Eroare transfer", "err");
    toast(`${ron(amt)} adăugați la „${contrib.name}”`);
    setContrib(null); setCForm({ source: "account", owner: "dani", accountType: "card", budgetId: "", amount: "" });
    await refresh();
  };

  const complete = async (g: Goal) => {
    const r = await api("/api/goals/complete", { id: g.id });
    if (!r.ok) return toast("Obiectiv neatins încă", "err");
    toast(`🎉 „${g.name}” îndeplinit!`); await refresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">🎯 {filterOwner ? "Dorințe" : "Dorințe & obiective"}</h2>
          <p className="text-sm text-slate-400">Pune bani deoparte. Când bara e plină, marchezi îndeplinit.</p>
        </div>
        <Btn onClick={() => { reset(); setOpen(true); }}>+ Obiectiv</Btn>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((g, i) => {
          const pct = num(g.target) > 0 ? (num(g.saved) / num(g.target)) * 100 : 0;
          const full = num(g.saved) >= num(g.target) && num(g.target) > 0;
          return (
            <div key={g.id} className={`card p-5 anim-pop ${g.completed ? "opacity-60" : full ? "ring-1 ring-emerald-400/50" : ""}`} style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 grid place-items-center rounded-xl text-2xl bg-pink-500/15">{g.icon}</span>
                  <div>
                    <div className="font-bold">{g.name}</div>
                    <div className="text-xs text-slate-400 capitalize">{g.owner}</div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEdit(g); setForm({ name: g.name, owner: g.owner ?? "comun", target: g.target, icon: g.icon ?? "🎯" }); setOpen(true); }} className="btn text-sm">✏️</button>
                  <button onClick={() => del(g)} className="btn text-rose-400 text-sm">🗑️</button>
                </div>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-bold text-pink-300">{ron(g.saved)}</span>
                <span className="text-slate-400">din {ron(g.target)}</span>
              </div>
              <Progress value={pct} color="#ec4899" />
              <div className="text-xs text-slate-400 mt-1">{pct.toFixed(0)}% strâns</div>
              {g.completed ? (
                <div className="mt-3 text-center text-emerald-300 font-semibold text-sm">🎉 Îndeplinit!</div>
              ) : (
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <Btn variant="primary" className="!text-xs" onClick={() => setContrib(g)}>💰 Transferă</Btn>
                  <Btn variant="ok" className="!text-xs" disabled={!full} onClick={() => complete(g)}>✓ Îndeplinit</Btn>
                </div>
              )}
            </div>
          );
        })}
        {list.length === 0 && <p className="text-slate-500 col-span-full text-center py-10">Niciun obiectiv încă.</p>}
      </div>

      <Modal open={open} onClose={() => { setOpen(false); setEdit(null); }} title={edit ? "Editează obiectiv" : "Obiectiv nou"}>
        <Field label="Nume"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="ex: Vacanță Grecia" /></Field>
        <Field label="Iconiță">
          <div className="flex flex-wrap gap-2">
            {ICONS.map((ic) => <button key={ic} onClick={() => setForm({ ...form, icon: ic })} className={`btn w-9 h-9 rounded-lg text-lg ${form.icon === ic ? "bg-pink-500/40 ring-2 ring-pink-400" : "bg-slate-700/50"}`}>{ic}</button>)}
          </div>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Țintă (RON)"><Input type="number" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} /></Field>
          <Field label="Al cui">
            <Select value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })}>
              <option value="comun">Comun</option>
              <option value="dani">Dani</option>
              <option value="diana">Diana</option>
            </Select>
          </Field>
        </div>
        <Btn onClick={save} className="w-full">{edit ? "Salvează" : "Creează"}</Btn>
      </Modal>

      <Modal open={!!contrib} onClose={() => setContrib(null)} title={`Transferă la „${contrib?.name}”`}>
        <Field label="Sursa fondurilor">
          <Select value={cForm.source} onChange={(e) => setCForm({ ...cForm, source: e.target.value })}>
            <option value="account">Dintr-un cont (cash/card)</option>
            <option value="budget">Dintr-un plic</option>
          </Select>
        </Field>
        {cForm.source === "account" ? (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Persoană">
              <Select value={cForm.owner} onChange={(e) => setCForm({ ...cForm, owner: e.target.value })}>
                <option value="dani">Dani</option>
                <option value="diana">Diana</option>
              </Select>
            </Field>
            <Field label="Cont">
              <Select value={cForm.accountType} onChange={(e) => setCForm({ ...cForm, accountType: e.target.value })}>
                <option value="card">Card</option>
                <option value="cash">Cash</option>
              </Select>
            </Field>
          </div>
        ) : (
          <Field label="Din plicul">
            <Select value={cForm.budgetId} onChange={(e) => setCForm({ ...cForm, budgetId: e.target.value })}>
              <option value="">Alege...</option>
              {budgets.map((b) => <option key={b.id} value={b.id}>{b.icon} {b.name} ({ron(b.balance)})</option>)}
            </Select>
          </Field>
        )}
        <Field label="Sumă (RON)"><Input type="number" value={cForm.amount} onChange={(e) => setCForm({ ...cForm, amount: e.target.value })} /></Field>
        <Btn onClick={doContrib} className="w-full">Transferă în obiectiv</Btn>
      </Modal>
    </div>
  );
}
