"use client";

import { useState } from "react";
import { useData, api } from "@/components/store";
import { useToast, Modal, Field, Input, Select, Btn } from "@/components/ui";
import { ron, num } from "@/lib/format";
import type { ShoppingList } from "@/lib/types";

export default function Shopping() {
  const { lists, items, budgets, refresh } = useData();
  const toast = useToast();
  const [newList, setNewList] = useState("");
  const [pay, setPay] = useState<ShoppingList | null>(null);
  const [budgetId, setBudgetId] = useState("");
  const [itemForm, setItemForm] = useState<{ listId: number | null; name: string; price: string; quantity: string }>({ listId: null, name: "", price: "", quantity: "1" });

  const addList = async () => {
    if (!newList.trim()) return;
    await api("/api/shopping", { kind: "list", name: newList });
    setNewList(""); toast("Listă creată"); await refresh();
  };
  const delList = async (id: number) => {
    await fetch(`/api/shopping?kind=list&id=${id}`, { method: "DELETE" });
    toast("Listă ștearsă"); await refresh();
  };
  const addItem = async () => {
    if (!itemForm.listId || !itemForm.name.trim()) return;
    await api("/api/shopping", { kind: "item", listId: itemForm.listId, name: itemForm.name, price: itemForm.price || "0", quantity: Number(itemForm.quantity) || 1 });
    setItemForm({ ...itemForm, name: "", price: "", quantity: "1" });
    await refresh();
  };
  const delItem = async (id: number) => {
    await fetch(`/api/shopping?id=${id}`, { method: "DELETE" });
    await refresh();
  };
  const toggleItem = async (id: number, checked: boolean) => {
    await api("/api/shopping", { kind: "item", id, checked: !checked }, "PATCH");
    await refresh();
  };
  const editPrice = async (id: number, price: string) => {
    await api("/api/shopping", { kind: "item", id, price }, "PATCH");
    await refresh();
  };

  const doPay = async () => {
    if (!pay || !budgetId) return toast("Alege plicul", "err");
    const r = await api("/api/pay/shopping", { listId: pay.id, budgetId: Number(budgetId) });
    const data = await r.json();
    if (!r.ok) return toast(data.error || "Eroare", "err");
    toast(`${ron(data.total)} plătiți din plic`); setPay(null); setBudgetId(""); await refresh();
  };

  const total = (listId: number) =>
    items.filter((i) => i.listId === listId).reduce((s, i) => s + num(i.price) * (i.quantity ?? 1), 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">🛒 Cumpărături</h2>
        <p className="text-sm text-slate-400">Listă produse, calcul automat, apoi plătești din plic.</p>
      </div>

      <div className="card p-4 flex gap-2">
        <Input value={newList} onChange={(e) => setNewList(e.target.value)} placeholder="Nume listă (ex: Mega Image)" onKeyDown={(e) => e.key === "Enter" && addList()} />
        <Btn onClick={addList}>+ Listă</Btn>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {lists.map((l, idx) => {
          const its = items.filter((i) => i.listId === l.id);
          return (
            <div key={l.id} className="card p-5 anim-pop" style={{ animationDelay: `${idx * 50}ms` }}>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold flex items-center gap-2">🛒 {l.name}</h3>
                <button onClick={() => delList(l.id)} className="btn text-rose-400 text-sm">🗑️</button>
              </div>
              <div className="space-y-1.5 mb-3 max-h-60 overflow-y-auto">
                {its.map((it) => (
                  <div key={it.id} className="flex items-center gap-2 anim-slide">
                    <button onClick={() => toggleItem(it.id, it.checked ?? false)} className={`btn w-5 h-5 rounded border ${it.checked ? "bg-emerald-500 border-emerald-500" : "border-slate-500"}`}>
                      {it.checked && <span className="text-white text-xs">✓</span>}
                    </button>
                    <span className={`flex-1 text-sm ${it.checked ? "line-through text-slate-500" : ""}`}>
                      {it.name} <span className="text-slate-500 text-xs">×{it.quantity}</span>
                    </span>
                    <input
                      type="number"
                      defaultValue={it.price}
                      onBlur={(e) => editPrice(it.id, e.target.value)}
                      className="glass-input w-20 rounded px-2 py-1 text-xs text-right"
                    />
                    <span className="text-xs text-slate-400 w-4">lei</span>
                    <button onClick={() => delItem(it.id)} className="btn text-rose-400 text-xs">✕</button>
                  </div>
                ))}
                {its.length === 0 && <p className="text-xs text-slate-500">Niciun produs.</p>}
              </div>
              <div className="flex gap-2 mb-3">
                <Input placeholder="Produs" value={itemForm.listId === l.id ? itemForm.name : ""} onChange={(e) => setItemForm({ listId: l.id, name: e.target.value, price: itemForm.listId === l.id ? itemForm.price : "", quantity: itemForm.listId === l.id ? itemForm.quantity : "1" })} className="!py-1.5 text-xs" />
                <input type="number" placeholder="Preț" value={itemForm.listId === l.id ? itemForm.price : ""} onChange={(e) => setItemForm({ ...itemForm, listId: l.id, price: e.target.value })} className="glass-input w-20 rounded px-2 text-xs" />
                <input type="number" placeholder="Buc" value={itemForm.listId === l.id ? itemForm.quantity : "1"} onChange={(e) => setItemForm({ ...itemForm, listId: l.id, quantity: e.target.value })} className="glass-input w-14 rounded px-2 text-xs" />
                <Btn onClick={addItem} className="!px-3 !py-1.5">+</Btn>
              </div>
              <div className="flex items-center justify-between border-t border-slate-700/50 pt-3">
                <span className="font-bold text-lg gradient-text">{ron(total(l.id))}</span>
                <Btn variant="ok" onClick={() => setPay(l)} disabled={total(l.id) <= 0}>✓ Plătește din plic</Btn>
              </div>
            </div>
          );
        })}
        {lists.length === 0 && <p className="text-slate-500 col-span-full text-center py-10">Nicio listă încă.</p>}
      </div>

      <Modal open={!!pay} onClose={() => setPay(null)} title={`Plătește „${pay?.name}”`}>
        <p className="text-xs text-slate-400 mb-3">Total {ron(pay ? total(pay.id) : 0)} va deveni cheltuială din plicul ales.</p>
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
