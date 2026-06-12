import { NextResponse } from "next/server";
import { db } from "@/db";
import { installments } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db.select().from(installments).orderBy(installments.id);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const b = await req.json();
  const [row] = await db
    .insert(installments)
    .values({
      name: b.name,
      totalAmount: String(b.totalAmount ?? "0"),
      remainingAmount: String(b.remainingAmount ?? b.totalAmount ?? "0"),
      monthlyAmount: String(b.monthlyAmount ?? "0"),
      dueDay: b.dueDay ?? 1,
    })
    .returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const b = await req.json();
  const [row] = await db
    .update(installments)
    .set({
      name: b.name,
      totalAmount: b.totalAmount !== undefined ? String(b.totalAmount) : undefined,
      remainingAmount: b.remainingAmount !== undefined ? String(b.remainingAmount) : undefined,
      monthlyAmount: b.monthlyAmount !== undefined ? String(b.monthlyAmount) : undefined,
      dueDay: b.dueDay,
    })
    .where(eq(installments.id, b.id))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  await db.delete(installments).where(eq(installments.id, id));
  return NextResponse.json({ ok: true });
}
