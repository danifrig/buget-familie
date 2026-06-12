import { NextResponse } from "next/server";
import { db } from "@/db";
import { shoppingLists, shoppingItems } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const lists = await db.select().from(shoppingLists).orderBy(shoppingLists.id);
  const items = await db.select().from(shoppingItems).orderBy(shoppingItems.id);
  return NextResponse.json({ lists, items });
}

export async function POST(req: Request) {
  const b = await req.json();
  if (b.kind === "list") {
    const [row] = await db
      .insert(shoppingLists)
      .values({ name: b.name })
      .returning();
    return NextResponse.json(row);
  }
  // item
  const [row] = await db
    .insert(shoppingItems)
    .values({
      listId: Number(b.listId),
      name: b.name,
      price: String(b.price ?? "0"),
      quantity: b.quantity ?? 1,
      checked: b.checked ?? false,
    })
    .returning();
  return NextResponse.json(row);
}

export async function PATCH(req: Request) {
  const b = await req.json();
  if (b.kind === "list") {
    const [row] = await db
      .update(shoppingLists)
      .set({ name: b.name })
      .where(eq(shoppingLists.id, b.id))
      .returning();
    return NextResponse.json(row);
  }
  const [row] = await db
    .update(shoppingItems)
    .set({
      name: b.name,
      price: b.price !== undefined ? String(b.price) : undefined,
      quantity: b.quantity,
      checked: b.checked,
    })
    .where(eq(shoppingItems.id, b.id))
    .returning();
  return NextResponse.json(row);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  const kind = searchParams.get("kind");
  if (kind === "list") {
    await db.delete(shoppingItems).where(eq(shoppingItems.listId, id));
    await db.delete(shoppingLists).where(eq(shoppingLists.id, id));
  } else {
    await db.delete(shoppingItems).where(eq(shoppingItems.id, id));
  }
  return NextResponse.json({ ok: true });
}
