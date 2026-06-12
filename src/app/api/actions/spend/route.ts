import { NextResponse } from "next/server";
import { spendFromBudget } from "@/lib/actions";

export async function POST(req: Request) {
  const body = await req.json();
  try {
    const tx = await spendFromBudget({
      budgetId: Number(body.budgetId),
      amount: Number(body.amount),
      description: body.description,
      category: body.category,
      icon: body.icon,
    });
    return NextResponse.json(tx);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
