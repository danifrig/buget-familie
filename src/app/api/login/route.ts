import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_NAME = "buget_auth";

export async function POST(req: Request) {
  const PASSWORD = process.env.ACCESS_PASSWORD;
  if (!PASSWORD) {
    // fara parola setata: acces liber
    return NextResponse.json({ ok: true });
  }
  const { password } = await req.json();
  if (password !== PASSWORD) {
    return NextResponse.json({ error: "Parola greșită" }, { status: 401 });
  }
  (await cookies()).set(COOKIE_NAME, password, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 zile
  });
  return NextResponse.json({ ok: true });
}
