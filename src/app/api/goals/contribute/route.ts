import { NextResponse } from "next/server";
import { db } from "@/db";
import { goals, budgets, accounts, transactions } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { num } from "@/lib/format";
import { ensureAccount } from "@/lib/actions";

// Transfera bani intr-un obiectiv. Sursa poate fi 'budget' sau 'account'.
export async function POST(req: Request) {
  const b = await req.json();
  const [goal] = await db.select().from(goals).where(eq(goals.id, Number(b.id)));
  if (!goal) return NextResponse.json({ error: "Obiectiv inexistent" }, { status: 404 });
  const amount = Number(b.amount);

  if (b.source === "budget") {
    const [bud] = await db.select().from(budgets).where(eq(budgets.id, Number(b.budgetId)));
    if (!bud) return NextResponse.json({ error: "Buget inexistent" }, { status: 404 });
    if (num(bud.balance) < amount) {
      return NextResponse.json(
        { error: `Fonduri insuficiente în „${bud.name}”. Ai ${num(bud.balance).toFixed(2)} RON.` },
        { status: 400 }
      );
    }
    await db
      .update(budgets)
      .set({ balance: sql`${budgets.balance} - ${amount}` })
      .where(eq(budgets.id, bud.id));
    await db.insert(transactions).values({
      type: "transfer",
      amount: String(amount),
      description: `Transfer „${bud.name}” → obiectiv „${goal.name}”`,
      category: "Obiectiv",
      fromBudgetId: bud.id,
      icon: "🎯",
    });
  } else {
    const acc = await ensureAccount(b.owner, b.accountType);
    if (num(acc.balance) < amount) {
      return NextResponse.json(
        { error: `Fonduri insuficiente în ${b.owner} ${b.accountType}. Ai ${num(acc.balance).toFixed(2)} RON.` },
        { status: 400 }
      );
    }
    await db
      .update(accounts)
      .set({ balance: sql`${accounts.balance} - ${amount}` })
      .where(eq(accounts.id, acc.id));
    await db.insert(transactions).values({
      type: "transfer",
      amount: String(amount),
      description: `Transfer ${b.owner} ${b.accountType} → obiectiv „${goal.name}”`,
      owner: b.owner,
      accountType: b.accountType,
      category: "Obiectiv",
      icon: "🎯",
    });
  }

  await db
    .update(goals)
    .set({ saved: sql`${goals.saved} + ${amount}` })
    .where(eq(goals.id, goal.id));

  const newSaved = num(goal.saved) + amount;
  return NextResponse.json({ ok: true, saved: newSaved });
}
