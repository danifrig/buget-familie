import { NextResponse } from "next/server";
import { db } from "@/db";
import { shoppingLists, shoppingItems } from "@/db/schema";
import { eq } from "drizzle-orm";
import { spendFromBudget } from "@/lib/actions";
import { num } from "@/lib/format";

export async function POST(req: Request) {
  const b = await req.json();
  const [list] = await db
    .select()
    .from(shoppingLists)
    .where(eq(shoppingLists.id, Number(b.listId)));
  if (!list) return NextResponse.json({ error: "Lista inexistenta" }, { status: 404 });
  const items = await db
    .select()
    .from(shoppingItems)
    .where(eq(shoppingItems.listId, list.id));
  const total = items.reduce(
    (s, it) => s + num(it.price) * (it.quantity ?? 1),
    0
  );
  if (total <= 0) return NextResponse.json({ error: "Lista goala" }, { status: 400 });
  await spendFromBudget({
    budgetId: Number(b.budgetId),
    amount: total,
    description: `Cumpărături: ${list.name}`,
    category: "Cumpărături",
    icon: "🛒",
  });
  return NextResponse.json({ ok: true, total });
}
