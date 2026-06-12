import { NextResponse } from "next/server";
import { db } from "@/db";
import { recurringIncomes } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db.select().from(recurringIncomes).orderBy(recurringIncomes.id);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const b = await req.json();
  const [row] = await db
    .insert(recurringIncomes)
    .values({
      owner: b.owner,
      name: b.name,
      amount: String(b.amount ?? "0"),
      accountType: b.accountType ?? "card",
      payDay: b.payDay ?? 1,
    })
    .returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const b = await req.json();
  const [row] = await db
    .update(recurringIncomes)
    .set({
      owner: b.owner,
      name: b.name,
      amount: b.amount !== undefined ? String(b.amount) : undefined,
      accountType: b.accountType,
      payDay: b.payDay,
    })
    .where(eq(recurringIncomes.id, b.id))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  await db.delete(recurringIncomes).where(eq(recurringIncomes.id, id));
  return NextResponse.json({ ok: true });
}
