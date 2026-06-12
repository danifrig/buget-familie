import { NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { spendFromBudget } from "@/lib/actions";
import { num } from "@/lib/format";

export async function POST(req: Request) {
  const b = await req.json();
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.id, Number(b.id)));
  if (!sub) return NextResponse.json({ error: "Abonament inexistent" }, { status: 404 });
  await spendFromBudget({
    budgetId: Number(b.budgetId),
    amount: num(sub.amount),
    description: `Abonament: ${sub.name}`,
    category: "Abonamente",
    icon: sub.icon ?? "📺",
  });
  await db
    .update(subscriptions)
    .set({ lastPaidAt: new Date() })
    .where(eq(subscriptions.id, sub.id));
  return NextResponse.json({ ok: true });
}
