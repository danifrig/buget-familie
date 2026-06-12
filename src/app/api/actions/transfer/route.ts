import { NextResponse } from "next/server";
import { transferBetweenBudgets } from "@/lib/actions";

export async function POST(req: Request) {
  const body = await req.json();
  try {
    const tx = await transferBetweenBudgets({
      fromBudgetId: Number(body.fromBudgetId),
      toBudgetId: Number(body.toBudgetId),
      amount: Number(body.amount),
    });
    return NextResponse.json(tx);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
