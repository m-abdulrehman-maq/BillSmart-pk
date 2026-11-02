import { NextResponse } from "next/server";

const COOKIE = "billsmart_session";

export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string; name?: string };
  if (!body.email) {
    return NextResponse.json({ error: "email required" }, { status: 400 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    COOKIE,
    JSON.stringify({ email: body.email, name: body.name ?? body.email }),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    },
  );
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
