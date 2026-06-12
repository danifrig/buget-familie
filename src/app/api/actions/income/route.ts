import { NextResponse } from "next/server";
import { addIncome } from "@/lib/actions";

export async function POST(req: Request) {
  const body = await req.json();
  const tx = await addIncome({
    owner: body.owner,
    accountType: body.accountType,
    amount: Number(body.amount),
    description: body.description || `Venit ${body.owner} ${body.accountType}`,
    icon: body.icon,
  });
  return NextResponse.json(tx);
}
