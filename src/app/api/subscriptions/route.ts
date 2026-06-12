import { NextResponse } from "next/server";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db.select().from(subscriptions).orderBy(subscriptions.id);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const b = await req.json();
  const [row] = await db
    .insert(subscriptions)
    .values({
      name: b.name,
      amount: String(b.amount ?? "0"),
      billingDay: b.billingDay ?? 1,
      icon: b.icon ?? "📺",
      active: b.active ?? true,
    })
    .returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const b = await req.json();
  const [row] = await db
    .update(subscriptions)
    .set({
      name: b.name,
      amount: b.amount !== undefined ? String(b.amount) : undefined,
      billingDay: b.billingDay,
      icon: b.icon,
      active: b.active,
    })
    .where(eq(subscriptions.id, b.id))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  await db.delete(subscriptions).where(eq(subscriptions.id, id));
  return NextResponse.json({ ok: true });
}
