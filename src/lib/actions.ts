import { db } from "@/db";
import { accounts, budgets, transactions } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { num } from "@/lib/format";

// Gaseste sau creeaza un cont pentru owner + type
export async function ensureAccount(owner: string, type: string) {
  const existing = await db
    .select()
    .from(accounts)
    .where(eq(accounts.owner, owner));
  const found = existing.find((a) => a.type === type);
  if (found) return found;
  const [created] = await db
    .insert(accounts)
    .values({
      owner,
      type,
      name: `${owner} ${type}`,
      balance: "0",
    })
    .returning();
  return created;
}

// VENIT: intra bani intr-un cont (cash/card) al unei persoane
export async function addIncome(params: {
  owner: string;
  accountType: string;
  amount: number;
  description: string;
  icon?: string;
}) {
  const acc = await ensureAccount(params.owner, params.accountType);
  await db
    .update(accounts)
    .set({ balance: sql`${accounts.balance} + ${params.amount}` })
    .where(eq(accounts.id, acc.id));
  const [tx] = await db
    .insert(transactions)
    .values({
      type: "income",
      amount: String(params.amount),
      description: params.description,
      owner: params.owner,
      accountType: params.accountType,
      category: "Venit",
      icon: params.icon ?? "💵",
    })
    .returning();
  return tx;
}

// ALOCARE: muta bani dintr-un cont intr-un buget (plic). Nu este cheltuiala.
export async function allocateToBudget(params: {
  owner: string;
  accountType: string;
  budgetId: number;
  amount: number;
}) {
  const acc = await ensureAccount(params.owner, params.accountType);
  const [bud] = await db.select().from(budgets).where(eq(budgets.id, params.budgetId));
  if (!bud) throw new Error("Buget inexistent");
  if (num(acc.balance) < params.amount) {
    throw new Error(
      `Fonduri insuficiente în ${params.owner} ${params.accountType}. Ai ${num(acc.balance).toFixed(2)} RON.`
    );
  }
  await db
    .update(accounts)
    .set({ balance: sql`${accounts.balance} - ${params.amount}` })
    .where(eq(accounts.id, acc.id));
  await db
    .update(budgets)
    .set({ balance: sql`${budgets.balance} + ${params.amount}` })
    .where(eq(budgets.id, params.budgetId));
  const [tx] = await db
    .insert(transactions)
    .values({
      type: "allocation",
      amount: String(params.amount),
      description: `Alocare în „${bud.name}” din ${params.owner} ${params.accountType}`,
      owner: params.owner,
      accountType: params.accountType,
      category: "Alocare",
      toBudgetId: params.budgetId,
      icon: "📥",
    })
    .returning();
  return tx;
}

// TRANSFER intre bugete
export async function transferBetweenBudgets(params: {
  fromBudgetId: number;
  toBudgetId: number;
  amount: number;
}) {
  const [from] = await db.select().from(budgets).where(eq(budgets.id, params.fromBudgetId));
  const [to] = await db.select().from(budgets).where(eq(budgets.id, params.toBudgetId));
  if (!from || !to) throw new Error("Buget inexistent");
  if (num(from.balance) < params.amount) {
    throw new Error(`Fonduri insuficiente în „${from.name}”. Ai ${num(from.balance).toFixed(2)} RON.`);
  }
  await db
    .update(budgets)
    .set({ balance: sql`${budgets.balance} - ${params.amount}` })
    .where(eq(budgets.id, params.fromBudgetId));
  await db
    .update(budgets)
    .set({ balance: sql`${budgets.balance} + ${params.amount}` })
    .where(eq(budgets.id, params.toBudgetId));
  const [tx] = await db
    .insert(transactions)
    .values({
      type: "transfer",
      amount: String(params.amount),
      description: `Transfer „${from.name}” → „${to.name}”`,
      category: "Transfer",
      fromBudgetId: params.fromBudgetId,
      toBudgetId: params.toBudgetId,
      icon: "🔁",
    })
    .returning();
  return tx;
}

// CHELTUIALA: scade bani dintr-un buget (banii parasesc plicul = cheltuiala reala)
export async function spendFromBudget(params: {
  budgetId: number;
  amount: number;
  description: string;
  category?: string;
  icon?: string;
}) {
  const [bud] = await db.select().from(budgets).where(eq(budgets.id, params.budgetId));
  if (!bud) throw new Error("Buget inexistent");
  if (num(bud.balance) < params.amount) {
    throw new Error(`Fonduri insuficiente în „${bud.name}”. Ai ${num(bud.balance).toFixed(2)} RON.`);
  }
  await db
    .update(budgets)
    .set({ balance: sql`${budgets.balance} - ${params.amount}` })
    .where(eq(budgets.id, params.budgetId));
  const [tx] = await db
    .insert(transactions)
    .values({
      type: "expense",
      amount: String(params.amount),
      description: params.description,
      category: params.category ?? bud.name,
      budgetId: params.budgetId,
      fromBudgetId: params.budgetId,
      icon: params.icon ?? "💸",
    })
    .returning();
  return tx;
}

export async function getBudgetBalance(id: number): Promise<number> {
  const [bud] = await db.select().from(budgets).where(eq(budgets.id, id));
  return num(bud?.balance);
}
