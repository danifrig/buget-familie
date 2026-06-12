import { NextResponse } from "next/server";
import { db } from "@/db";
import { installments } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { spendFromBudget } from "@/lib/actions";
import { num } from "@/lib/format";

export async function POST(req: Request) {
  const b = await req.json();
  const [inst] = await db
    .select()
    .from(installments)
    .where(eq(installments.id, Number(b.id)));
  if (!inst) return NextResponse.json({ error: "Rata inexistenta" }, { status: 404 });
  const pay = Math.min(num(inst.monthlyAmount), num(inst.remainingAmount));
  await spendFromBudget({
    budgetId: Number(b.budgetId),
    amount: pay,
    description: `Rată: ${inst.name}`,
    category: "Rate",
    icon: "🏦",
  });
  await db
    .update(installments)
    .set({
      remainingAmount: sql`${installments.remainingAmount} - ${pay}`,
      lastPaidAt: new Date(),
    })
    .where(eq(installments.id, inst.id));
  return NextResponse.json({ ok: true });
}
