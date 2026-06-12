import { NextResponse } from "next/server";
import { db } from "@/db";
import { goals } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db.select().from(goals).orderBy(goals.id);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const b = await req.json();
  const [row] = await db
    .insert(goals)
    .values({
      name: b.name,
      owner: b.owner ?? "comun",
      target: String(b.target ?? "0"),
      saved: String(b.saved ?? "0"),
      icon: b.icon ?? "🎯",
      completed: b.completed ?? false,
    })
    .returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const b = await req.json();
  const [row] = await db
    .update(goals)
    .set({
      name: b.name,
      owner: b.owner,
      target: b.target !== undefined ? String(b.target) : undefined,
      saved: b.saved !== undefined ? String(b.saved) : undefined,
      icon: b.icon,
      completed: b.completed,
    })
    .where(eq(goals.id, b.id))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  await db.delete(goals).where(eq(goals.id, id));
  return NextResponse.json({ ok: true });
}
