import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  isPasswordConfigured,
  safeNextPath,
  verifySessionToken,
} from "@/lib/auth";

const PUBLIC_PATHS = new Set(["/login", "/api/auth/login"]);

function isApiPath(pathname: string): boolean {
  return pathname.startsWith("/api/");
}

function deny(message: string, status: number) {
  return NextResponse.json(
    { error: { code: status === 503 ? "UNAVAILABLE" : "UNAUTHORIZED", message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!isPasswordConfigured()) {
    if (pathname === "/login") return NextResponse.next();
    if (isApiPath(pathname)) {
      return deny("Dashboard access is disabled until DASHBOARD_PASSWORD is configured.", 503);
    }
    return NextResponse.redirect(new URL("/login?error=unconfigured", request.url));
  }

  if (PUBLIC_PATHS.has(pathname)) {
    if (pathname === "/login" && verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value)) {
      return NextResponse.redirect(new URL(safeNextPath(request.nextUrl.searchParams.get("next")), request.url));
    }
    return NextResponse.next();
  }

  if (!verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value)) {
    if (isApiPath(pathname)) return deny("Authentication required.", 401);
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", safeNextPath(pathname + search));
    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Frame-Options", "DENY");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
