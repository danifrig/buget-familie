import { NextResponse } from "next/server";
import { allocateToBudget } from "@/lib/actions";

export async function POST(req: Request) {
  const body = await req.json();
  try {
    const tx = await allocateToBudget({
      owner: body.owner,
      accountType: body.accountType,
      budgetId: Number(body.budgetId),
      amount: Number(body.amount),
    });
    return NextResponse.json(tx);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
