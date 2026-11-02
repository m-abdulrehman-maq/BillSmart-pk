import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED = [
  "/dashboard",
  "/meters",
  "/readings",
  "/appliances",
  "/plan",
  "/history",
  "/estimate",
  "/alerts",
  "/settings",
  "/load-shedding",
];

const AUTH_PAGES = ["/login", "/register", "/forgot-password"];

export function middleware(request: NextRequest) {
  const session = request.cookies.get("billsmart_session")?.value;
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (isProtected && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (session && AUTH_PAGES.includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/meters/:path*",
    "/readings/:path*",
    "/appliances/:path*",
    "/plan/:path*",
    "/history/:path*",
    "/estimate/:path*",
    "/alerts/:path*",
    "/settings/:path*",
    "/load-shedding/:path*",
    "/login",
    "/register",
    "/forgot-password",
  ],
};
