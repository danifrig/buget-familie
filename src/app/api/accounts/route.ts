import { NextResponse } from "next/server";
import { db } from "@/db";
import { accounts } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db.select().from(accounts).orderBy(accounts.id);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json();
  const [row] = await db
    .insert(accounts)
    .values({
      owner: body.owner,
      type: body.type,
      name: body.name,
      balance: String(body.balance ?? "0"),
    })
    .returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const [row] = await db
    .update(accounts)
    .set({
      owner: body.owner,
      type: body.type,
      name: body.name,
      balance: body.balance !== undefined ? String(body.balance) : undefined,
    })
    .where(eq(accounts.id, body.id))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  await db.delete(accounts).where(eq(accounts.id, id));
  return NextResponse.json({ ok: true });
}
