import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PASSWORD = process.env.ACCESS_PASSWORD;
const COOKIE_NAME = "buget_auth";

export function middleware(req: NextRequest) {
  // fara parola setata = acces liber
  if (!PASSWORD) return NextResponse.next();

  const { pathname } = req.nextUrl;

  // ruta de login e libera
  if (pathname === "/login") return NextResponse.next();

  // api-urile publice: health si login
  if (pathname === "/api/health" || pathname === "/api/login") {
    return NextResponse.next();
  }

  // verifica cookie-ul
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (token !== PASSWORD) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"],
};
