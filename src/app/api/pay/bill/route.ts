import { NextResponse } from "next/server";
import { db } from "@/db";
import { bills } from "@/db/schema";
import { eq } from "drizzle-orm";
import { spendFromBudget } from "@/lib/actions";
import { num } from "@/lib/format";

export async function POST(req: Request) {
  const b = await req.json();
  const [bill] = await db.select().from(bills).where(eq(bills.id, Number(b.id)));
  if (!bill) return NextResponse.json({ error: "Factura inexistenta" }, { status: 404 });
  if (bill.paid) return NextResponse.json({ error: "Deja platita" }, { status: 400 });
  await spendFromBudget({
    budgetId: Number(b.budgetId),
    amount: num(bill.amount),
    description: `Factura: ${bill.name}`,
    category: "Facturi",
    icon: bill.icon ?? "🧾",
  });
  await db
    .update(bills)
    .set({ paid: true, paidAt: new Date() })
    .where(eq(bills.id, bill.id));
  return NextResponse.json({ ok: true });
}
