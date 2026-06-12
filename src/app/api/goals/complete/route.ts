import { NextResponse } from "next/server";
import { db } from "@/db";
import { goals, transactions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { num } from "@/lib/format";

// Obiectivul e atins -> banii ies (cheltuiala) si obiectivul devine indeplinit.
export async function POST(req: Request) {
  const b = await req.json();
  const [goal] = await db.select().from(goals).where(eq(goals.id, Number(b.id)));
  if (!goal) return NextResponse.json({ error: "Obiectiv inexistent" }, { status: 404 });
  if (num(goal.saved) < num(goal.target)) {
    return NextResponse.json({ error: "Obiectiv neatins" }, { status: 400 });
  }
  await db.insert(transactions).values({
    type: "expense",
    amount: String(num(goal.saved)),
    description: `Obiectiv îndeplinit: ${goal.name}`,
    category: "Obiective",
    icon: goal.icon ?? "🎯",
  });
  await db.update(goals).set({ completed: true }).where(eq(goals.id, goal.id));
  return NextResponse.json({ ok: true });
}
