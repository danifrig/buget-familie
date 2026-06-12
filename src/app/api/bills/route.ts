import { NextResponse } from "next/server";
import { db } from "@/db";
import { bills } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db.select().from(bills).orderBy(bills.id);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const b = await req.json();
  const [row] = await db
    .insert(bills)
    .values({
      name: b.name,
      type: b.type ?? "utilitati",
      amount: String(b.amount ?? "0"),
      consumption: String(b.consumption ?? "0"),
      unit: b.unit ?? "kWh",
      issueDate: b.issueDate ?? null,
      dueDate: b.dueDate ?? null,
      paid: b.paid ?? false,
      icon: b.icon ?? "🧾",
    })
    .returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const b = await req.json();
  // cand resetezi ca neplatita, stergem data platii (null)
  const [row] = await db
    .update(bills)
    .set({
      name: b.name,
      type: b.type,
      amount: b.amount !== undefined ? String(b.amount) : undefined,
      consumption: b.consumption !== undefined ? String(b.consumption) : undefined,
      unit: b.unit,
      issueDate: b.issueDate,
      dueDate: b.dueDate,
      paid: b.paid,
      paidAt: b.paid === false ? null : undefined,
      icon: b.icon,
    })
    .where(eq(bills.id, b.id))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  await db.delete(bills).where(eq(bills.id, id));
  return NextResponse.json({ ok: true });
}
