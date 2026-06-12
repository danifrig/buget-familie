"use client";

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import type {
  Account,
  Budget,
  Installment,
  Subscription,
  Bill,
  Goal,
  RecurringIncome,
  Transaction,
  ShoppingList,
  ShoppingItem,
} from "@/lib/types";

type Summary = {
  totalCash: number;
  totalBudgets: number;
  income: number;
  expense: number;
  net: number;
  safeDaily: number;
  daysLeft: number;
  unpaidBills: number;
  totalDebt: number;
  fixedRemaining: number;
  accounts: Account[];
  recent: Transaction[];
};

type Data = {
  summary: Summary | null;
  accounts: Account[];
  budgets: Budget[];
  installments: Installment[];
  subscriptions: Subscription[];
  bills: Bill[];
  goals: Goal[];
  recurring: RecurringIncome[];
  transactions: Transaction[];
  lists: ShoppingList[];
  items: ShoppingItem[];
  loading: boolean;
  refresh: () => Promise<void>;
};

const Ctx = createContext<Data | null>(null);
export const useData = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("no store");
  return c;
};

async function j<T>(url: string): Promise<T> {
  const r = await fetch(url, { cache: "no-store" });
  return r.json();
}

export function api(path: string, body: unknown, method = "POST") {
  return fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<Data, "refresh">>({
    summary: null,
    accounts: [],
    budgets: [],
    installments: [],
    subscriptions: [],
    bills: [],
    goals: [],
    recurring: [],
    transactions: [],
    lists: [],
    items: [],
    loading: true,
  });

  const refresh = useCallback(async () => {
    const [
      summary,
      accounts,
      budgets,
      installments,
      subscriptions,
      bills,
      goals,
      recurring,
      transactions,
      shopping,
    ] = await Promise.all([
      j<Summary>("/api/summary"),
      j<Account[]>("/api/accounts"),
      j<Budget[]>("/api/budgets"),
      j<Installment[]>("/api/installments"),
      j<Subscription[]>("/api/subscriptions"),
      j<Bill[]>("/api/bills"),
      j<Goal[]>("/api/goals"),
      j<RecurringIncome[]>("/api/recurring-incomes"),
      j<Transaction[]>("/api/transactions"),
      j<{ lists: ShoppingList[]; items: ShoppingItem[] }>("/api/shopping"),
    ]);
    setState({
      summary,
      accounts,
      budgets,
      installments,
      subscriptions,
      bills,
      goals,
      recurring,
      transactions,
      lists: shopping.lists,
      items: shopping.items,
      loading: false,
    });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <Ctx.Provider value={{ ...state, refresh }}>{children}</Ctx.Provider>;
}
