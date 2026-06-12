"use client";

import { useState } from "react";
import { DataProvider, useData } from "@/components/store";
import { ToastProvider } from "@/components/ui";
import Dashboard from "@/components/tabs/Dashboard";
import Budgets from "@/components/tabs/Budgets";
import Installments from "@/components/tabs/Installments";
import Subscriptions from "@/components/tabs/Subscriptions";
import Bills from "@/components/tabs/Bills";
import Shopping from "@/components/tabs/Shopping";
import Goals from "@/components/tabs/Goals";
import Person from "@/components/tabs/Person";
import Transactions from "@/components/tabs/Transactions";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "budgets", label: "Plicuri", icon: "✉️" },
  { id: "installments", label: "Rate", icon: "🏦" },
  { id: "subscriptions", label: "Abonamente", icon: "📺" },
  { id: "shopping", label: "Cumpărături", icon: "🛒" },
  { id: "bills", label: "Facturi", icon: "🧾" },
  { id: "goals", label: "Dorințe", icon: "🎯" },
  { id: "dani", label: "Dani", icon: "👨" },
  { id: "diana", label: "Diana", icon: "👩" },
  { id: "transactions", label: "Tranzacții", icon: "📜" },
];

function Shell() {
  const [tab, setTab] = useState("dashboard");
  const { loading } = useData();

  return (
    <div className="min-h-screen">
      {/* background blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute top-1/2 -right-32 w-96 h-96 rounded-full bg-pink-600/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-violet-600/15 blur-3xl" />
      </div>

      {/* Topbar */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-slate-950/40 border-b border-slate-800/60">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="text-xl font-bold gradient-text whitespace-nowrap">💜 Bugetul Nostru</div>
          <div className="text-xs text-slate-500 hidden sm:block">Dani &amp; Diana</div>
        </div>
        {/* Tab bar */}
        <nav className="max-w-6xl mx-auto px-2 pb-2 flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`btn whitespace-nowrap px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 ${
                tab === t.id
                  ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/25"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <span>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 pb-24">
        {loading ? (
          <div className="grid place-items-center py-32">
            <div className="text-center anim-pop">
              <div className="text-5xl mb-3 animate-bounce">💰</div>
              <div className="text-slate-400">Se încarcă finanțele...</div>
            </div>
          </div>
        ) : (
          <div key={tab} className="anim-fade">
            {tab === "dashboard" && <Dashboard go={setTab} />}
            {tab === "budgets" && <Budgets />}
            {tab === "installments" && <Installments />}
            {tab === "subscriptions" && <Subscriptions />}
            {tab === "shopping" && <Shopping />}
            {tab === "bills" && <Bills />}
            {tab === "goals" && <Goals />}
            {tab === "dani" && <Person owner="dani" />}
            {tab === "diana" && <Person owner="diana" />}
            {tab === "transactions" && <Transactions />}
          </div>
        )}
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <DataProvider>
        <Shell />
      </DataProvider>
    </ToastProvider>
  );
}
