import { NextResponse, type NextRequest } from "next/server";
import {
  REFRESH_COOKIE,
  SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/auth/jwt";

const ACCESS_REFRESH_WINDOW_SECONDS = 60;

function loginRedirect(request: NextRequest): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

function refreshRedirect(request: NextRequest): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = "/api/auth/refresh";
  url.search = "";
  url.searchParams.set(
    "returnTo",
    request.nextUrl.pathname + request.nextUrl.search,
  );
  return NextResponse.redirect(url);
}

/**
 * Route protection (Next 16 `proxy.ts`). The backend-issued session JWT is
 * verified here as well as in the pages, so a tampered cookie never reaches a
 * protected render. Token rotation is delegated to a Route Handler.
 */
export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;
  const { pathname } = request.nextUrl;

  const isAuthRoute = pathname === "/login" || pathname === "/signup";
  const needsRefresh =
    !!refreshToken &&
    (!session ||
      session.expiresAt <=
        Math.floor(Date.now() / 1000) + ACCESS_REFRESH_WINDOW_SECONDS);

  if (needsRefresh) {
    return refreshRedirect(request);
  }

  if (!session && pathname.startsWith("/dashboard")) {
    return loginRedirect(request);
  }

  if (session && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
