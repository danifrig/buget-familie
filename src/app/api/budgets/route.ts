import { NextResponse } from "next/server";
import { db } from "@/db";
import { budgets } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db.select().from(budgets).orderBy(budgets.priority, budgets.id);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json();
  const [row] = await db
    .insert(budgets)
    .values({
      name: body.name,
      icon: body.icon ?? "💰",
      color: body.color ?? "#6366f1",
      balance: String(body.balance ?? "0"),
      target: String(body.target ?? "0"),
      priority: body.priority ?? 0,
    })
    .returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const [row] = await db
    .update(budgets)
    .set({
      name: body.name,
      icon: body.icon,
      color: body.color,
      balance: body.balance !== undefined ? String(body.balance) : undefined,
      target: body.target !== undefined ? String(body.target) : undefined,
      priority: body.priority,
    })
    .where(eq(budgets.id, body.id))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  await db.delete(budgets).where(eq(budgets.id, id));
  return NextResponse.json({ ok: true });
}
