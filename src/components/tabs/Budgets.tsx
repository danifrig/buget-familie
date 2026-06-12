"use client";

import { useState } from "react";
import { useData, api } from "@/components/store";
import { useToast, Modal, Field, Input, Select, Btn, Progress } from "@/components/ui";
import { ron, num } from "@/lib/format";
import type { Budget } from "@/lib/types";

const ICONS = ["💰", "🍔", "👕", "🏠", "🚗", "💊", "🎮", "✈️", "🎁", "📚", "🐾", "💄"];

export default function Budgets() {
  const { budgets, accounts, refresh } = useData();
  const toast = useToast();
  const [edit, setEdit] = useState<Budget | null>(null);
  const [creating, setCreating] = useState(false);
  const [spend, setSpend] = useState<Budget | null>(null);
  const [transfer, setTransfer] = useState<Budget | null>(null);
  const [alloc, setAlloc] = useState<Budget | null>(null);

  const [form, setForm] = useState({ name: "", icon: "💰", color: "#6366f1", target: "", priority: "0" });
  const [spendForm, setSpendForm] = useState({ amount: "", desc: "" });
  const [transForm, setTransForm] = useState({ to: "", amount: "" });
  const [allocForm, setAllocForm] = useState({ owner: "dani", type: "card", amount: "" });

  const openCreate = () => {
    setForm({ name: "", icon: "💰", color: "#6366f1", target: "", priority: "0" });
    setCreating(true);
  };
  const openEdit = (b: Budget) => {
    setForm({
      name: b.name,
      icon: b.icon ?? "💰",
      color: b.color ?? "#6366f1",
      target: b.target,
      priority: String(b.priority ?? 0),
    });
    setEdit(b);
  };

  const save = async () => {
    if (!form.name.trim()) return toast("Adaugă un nume", "err");
    const payload = {
      name: form.name,
      icon: form.icon,
      color: form.color,
      target: form.target || "0",
      priority: Number(form.priority) || 0,
    };
    if (edit) {
      await api("/api/budgets", { id: edit.id, ...payload }, "PATCH");
      toast("Buget actualizat");
    } else {
      await api("/api/budgets", payload);
      toast("Buget creat");
    }
    setEdit(null);
    setCreating(false);
    await refresh();
  };

  const del = async (b: Budget) => {
    await fetch(`/api/budgets?id=${b.id}`, { method: "DELETE" });
    toast("Buget șters");
    await refresh();
  };

  const doSpend = async () => {
    const amt = Number(spendForm.amount);
    if (!spend || !amt) return;
    if (amt > num(spend.balance)) return toast("Fonduri insuficiente în plic", "err");
    const r = await api("/api/actions/spend", {
      budgetId: spend.id,
      amount: amt,
      description: spendForm.desc || `Cheltuială din ${spend.name}`,
      category: spend.name,
      icon: spend.icon,
    });
    if (!r.ok) {
      const d = await r.json().catch(() => ({}));
      return toast(d.error || "Eroare", "err");
    }
    toast(`${ron(amt)} cheltuiți din ${spend.name}`);
    setSpend(null);
    setSpendForm({ amount: "", desc: "" });
    await refresh();
  };

  const doTransfer = async () => {
    const amt = Number(transForm.amount);
    if (!transfer || !amt || !transForm.to) return;
    if (amt > num(transfer.balance)) return toast("Fonduri insuficiente", "err");
    const r = await api("/api/actions/transfer", {
      fromBudgetId: transfer.id,
      toBudgetId: Number(transForm.to),
      amount: amt,
    });
    if (!r.ok) {
      const d = await r.json().catch(() => ({}));
      return toast(d.error || "Eroare", "err");
    }
    toast("Transfer efectuat");
    setTransfer(null);
    setTransForm({ to: "", amount: "" });
    await refresh();
  };

  const accountBalance = (owner: string, type: string) => {
    const a = accounts.find((x) => x.owner === owner && x.type === type);
    return a ? num(a.balance) : 0;
  };

  const doAlloc = async () => {
    const amt = Number(allocForm.amount);
    if (!alloc || !amt) return;
    const avail = accountBalance(allocForm.owner, allocForm.type);
    if (amt > avail) {
      return toast(
        `Nu ai destul în ${allocForm.owner} ${allocForm.type}. Disponibil: ${ron(avail)}`,
        "err"
      );
    }
    const r = await api("/api/actions/allocate", {
      owner: allocForm.owner,
      accountType: allocForm.type,
      budgetId: alloc.id,
      amount: amt,
    });
    if (!r.ok) {
      const data = await r.json().catch(() => ({}));
      return toast(data.error || "Eroare alocare", "err");
    }
    toast(`${ron(amt)} alocați în ${alloc.name}`);
    setAlloc(null);
    setAllocForm({ owner: "dani", type: "card", amount: "" });
    await refresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">✉️ Plicuri de bani</h2>
          <p className="text-sm text-slate-400">
            Rezervă bani pe categorii. Banii ies din venit doar când părăsesc plicul.
          </p>
        </div>
        <Btn onClick={openCreate}>+ Plic nou</Btn>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {budgets.map((b, i) => {
          const pct = num(b.target) > 0 ? (num(b.balance) / num(b.target)) * 100 : 0;
          return (
            <div
              key={b.id}
              className="card p-5 anim-pop"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span
                    className="w-11 h-11 grid place-items-center rounded-xl text-2xl"
                    style={{ background: `${b.color}22` }}
                  >
                    {b.icon}
                  </span>
                  <div>
                    <div className="font-bold">{b.name}</div>
                    <div className="text-xs text-slate-400">
                      țintă {ron(b.target)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(b)} className="btn text-slate-400 hover:text-white text-sm">✏️</button>
                  <button onClick={() => del(b)} className="btn text-rose-400 text-sm">🗑️</button>
                </div>
              </div>
              <div className="text-2xl font-bold mb-2" style={{ color: b.color ?? "#fff" }}>
                {ron(b.balance)}
              </div>
              <Progress value={pct} color={b.color ?? "#818cf8"} />
              <div className="grid grid-cols-3 gap-1.5 mt-4">
                <Btn variant="ok" className="!px-2 !text-xs" onClick={() => setAlloc(b)}>
                  📥 Pune
                </Btn>
                <Btn variant="ghost" className="!px-2 !text-xs" onClick={() => setTransfer(b)}>
                  🔁 Mută
                </Btn>
                <Btn variant="danger" className="!px-2 !text-xs" onClick={() => setSpend(b)}>
                  💸 Scoate
                </Btn>
              </div>
            </div>
          );
        })}
        {budgets.length === 0 && (
          <p className="text-slate-500 col-span-full text-center py-10">
            Niciun plic încă. Apasă „+ Plic nou”.
          </p>
        )}
      </div>

      {/* Create / Edit */}
      <Modal
        open={creating || !!edit}
        onClose={() => {
          setCreating(false);
          setEdit(null);
        }}
        title={edit ? "Editează plicul" : "Plic nou"}
      >
        <Field label="Nume">
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="ex: Haine" />
        </Field>
        <Field label="Iconiță">
          <div className="flex flex-wrap gap-2">
            {ICONS.map((ic) => (
              <button
                key={ic}
                onClick={() => setForm({ ...form, icon: ic })}
                className={`btn w-9 h-9 rounded-lg text-lg ${
                  form.icon === ic ? "bg-indigo-500/40 ring-2 ring-indigo-400" : "bg-slate-700/50"
                }`}
              >
                {ic}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Culoare">
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="w-full h-10 rounded-lg bg-transparent cursor-pointer"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Țintă (RON)">
            <Input type="number" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
          </Field>
          <Field label="Prioritate">
            <Input type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} />
          </Field>
        </div>
        <Btn onClick={save} className="w-full mt-2">{edit ? "Salvează" : "Creează"}</Btn>
      </Modal>

      {/* Alocare */}
      <Modal open={!!alloc} onClose={() => setAlloc(null)} title={`Pune bani în „${alloc?.name}”`}>
        <p className="text-xs text-slate-400 mb-3">
          Mută bani dintr-un cont în acest plic. Nu se contorizează ca cheltuială.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Persoană">
            <Select value={allocForm.owner} onChange={(e) => setAllocForm({ ...allocForm, owner: e.target.value })}>
              <option value="dani">Dani</option>
              <option value="diana">Diana</option>
            </Select>
          </Field>
          <Field label="Cont">
            <Select value={allocForm.type} onChange={(e) => setAllocForm({ ...allocForm, type: e.target.value })}>
              <option value="card">Card</option>
              <option value="cash">Cash</option>
            </Select>
          </Field>
        </div>
        {(() => {
          const avail = accountBalance(allocForm.owner, allocForm.type);
          const amt = Number(allocForm.amount) || 0;
          const over = amt > avail;
          return (
            <>
              <div className={`text-xs mb-2 rounded-lg px-3 py-2 ${
                over ? "bg-rose-500/15 text-rose-300 border border-rose-400/30"
                     : "bg-emerald-500/10 text-emerald-300 border border-emerald-400/20"
              }`}>
                Disponibil în <b className="capitalize">{allocForm.owner}</b> {allocForm.type}: <b>{ron(avail)}</b>
                {over && <div className="mt-1">⚠ Suma depășește disponibilul.</div>}
              </div>
              <Field label="Sumă (RON)">
                <Input
                  type="number"
                  inputMode="decimal"
                  max={avail}
                  value={allocForm.amount}
                  onChange={(e) => setAllocForm({ ...allocForm, amount: e.target.value })}
                />
              </Field>
              <div className="flex flex-wrap gap-2 mb-3">
                {[25, 50, 75, 100].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAllocForm({ ...allocForm, amount: String(Math.floor(avail * p / 100 * 100) / 100) })}
                    className="btn text-xs px-3 py-1.5 rounded-full bg-slate-700/50 text-slate-300"
                    disabled={avail <= 0}
                  >
                    {p}%
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setAllocForm({ ...allocForm, amount: String(avail) })}
                  className="btn text-xs px-3 py-1.5 rounded-full bg-indigo-500/30 text-indigo-200"
                  disabled={avail <= 0}
                >
                  Tot ({ron(avail)})
                </button>
              </div>
              <Btn variant="ok" onClick={doAlloc} className="w-full" disabled={over || amt <= 0 || avail <= 0}>
                {avail <= 0 ? "Cont gol" : over ? "Sumă prea mare" : "Alocă"}
              </Btn>
            </>
          );
        })()}
      </Modal>

      {/* Transfer */}
      <Modal open={!!transfer} onClose={() => setTransfer(null)} title={`Mută din „${transfer?.name}”`}>
        {(() => {
          const avail = num(transfer?.balance ?? 0);
          const amt = Number(transForm.amount) || 0;
          const over = amt > avail;
          return (
            <>
              <div className={`text-xs mb-3 rounded-lg px-3 py-2 ${
                over ? "bg-rose-500/15 text-rose-300 border border-rose-400/30"
                     : "bg-emerald-500/10 text-emerald-300 border border-emerald-400/20"
              }`}>
                Disponibil în „{transfer?.name}”: <b>{ron(avail)}</b>
              </div>
              <Field label="Către plicul">
                <Select value={transForm.to} onChange={(e) => setTransForm({ ...transForm, to: e.target.value })}>
                  <option value="">Alege...</option>
                  {budgets.filter((b) => b.id !== transfer?.id).map((b) => (
                    <option key={b.id} value={b.id}>{b.icon} {b.name}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Sumă (RON)">
                <Input type="number" inputMode="decimal" max={avail} value={transForm.amount} onChange={(e) => setTransForm({ ...transForm, amount: e.target.value })} />
              </Field>
              <Btn onClick={doTransfer} className="w-full" disabled={over || amt <= 0 || avail <= 0 || !transForm.to}>
                {avail <= 0 ? "Plic gol" : over ? "Sumă prea mare" : "Transferă"}
              </Btn>
            </>
          );
        })()}
      </Modal>

      {/* Spend */}
      <Modal open={!!spend} onClose={() => setSpend(null)} title={`Scoate din „${spend?.name}”`}>
        {(() => {
          const avail = num(spend?.balance ?? 0);
          const amt = Number(spendForm.amount) || 0;
          const over = amt > avail;
          return (
            <>
              <div className={`text-xs mb-3 rounded-lg px-3 py-2 ${
                over ? "bg-rose-500/15 text-rose-300 border border-rose-400/30"
                     : "bg-emerald-500/10 text-emerald-300 border border-emerald-400/20"
              }`}>
                Disponibil: <b>{ron(avail)}</b>. Suma devine cheltuială.
              </div>
              <Field label="Sumă (RON)">
                <Input type="number" inputMode="decimal" max={avail} value={spendForm.amount} onChange={(e) => setSpendForm({ ...spendForm, amount: e.target.value })} />
              </Field>
              <Field label="Descriere (opțional)">
                <Input value={spendForm.desc} onChange={(e) => setSpendForm({ ...spendForm, desc: e.target.value })} placeholder="ex: tricou nou" />
              </Field>
              <Btn variant="danger" onClick={doSpend} className="w-full" disabled={over || amt <= 0 || avail <= 0}>
                {avail <= 0 ? "Plic gol" : over ? "Sumă prea mare" : "Cheltuiește"}
              </Btn>
            </>
          );
        })()}
      </Modal>
    </div>
  );
}
