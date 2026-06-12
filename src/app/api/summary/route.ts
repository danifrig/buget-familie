import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  accounts,
  budgets,
  bills,
  installments,
  subscriptions,
  transactions,
} from "@/db/schema";
import { desc, sql } from "drizzle-orm";
import { num } from "@/lib/format";

export async function GET() {
  const accRows = await db.select().from(accounts);
  const budRows = await db.select().from(budgets);
  const billRows = await db.select().from(bills);
  const instRows = await db.select().from(installments);
  const subRows = await db.select().from(subscriptions);

  const totalCash = accRows.reduce((s, a) => s + num(a.balance), 0);
  const totalBudgets = budRows.reduce((s, b) => s + num(b.balance), 0);

  // venituri / cheltuieli luna curenta
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const monthTx = await db
    .select()
    .from(transactions)
    .where(sql`${transactions.createdAt} >= ${start.toISOString()}`);

  const income = monthTx
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + num(t.amount), 0);
  const expense = monthTx
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + num(t.amount), 0);

  const recent = await db
    .select()
    .from(transactions)
    .orderBy(desc(transactions.createdAt))
    .limit(8);

  // cat ne permitem pe zi: bani disponibili in conturi / zile ramase in luna
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
  const fixedRemaining =
    instRows.reduce((s, i) => s + num(i.monthlyAmount), 0) +
    subRows.filter((x) => x.active).reduce((s, x) => s + num(x.amount), 0) +
    billRows.filter((x) => !x.paid).reduce((s, x) => s + num(x.amount), 0);
  const safeDaily = Math.max(0, (totalCash - fixedRemaining) / daysLeft);

  const unpaidBills = billRows.filter((b) => !b.paid).length;
  const totalDebt = instRows.reduce((s, i) => s + num(i.remainingAmount), 0);

  return NextResponse.json({
    totalCash,
    totalBudgets,
    income,
    expense,
    net: income - expense,
    safeDaily,
    daysLeft,
    unpaidBills,
    totalDebt,
    fixedRemaining,
    accounts: accRows,
    recent,
  });
}
