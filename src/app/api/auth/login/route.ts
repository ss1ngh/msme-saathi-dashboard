import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  createSessionToken,
  isPasswordConfigured,
  verifyPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isPasswordConfigured()) {
    return NextResponse.json(
      { error: { code: "UNAVAILABLE", message: "Dashboard access is disabled until DASHBOARD_PASSWORD is configured." } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json(
      { error: { code: "BAD_REQUEST", message: "Enter the dashboard password." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!verifyPassword(password)) {
    return NextResponse.json(
      { error: { code: "INVALID_CREDENTIALS", message: "Incorrect password." } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const token = createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: { code: "UNAVAILABLE", message: "Dashboard access is disabled until DASHBOARD_PASSWORD is configured." } },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const secure = forwardedProto === "https" || new URL(request.url).protocol === "https:";
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}
