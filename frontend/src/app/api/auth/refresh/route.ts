import { NextResponse, type NextRequest } from "next/server";
import { BackendError, refreshSession } from "@/lib/auth/backend";
import {
  REFRESH_COOKIE,
  SESSION_COOKIE,
  authCookieOptions,
} from "@/lib/auth/jwt";

function dashboardTarget(request: NextRequest): URL {
  const returnTo = request.nextUrl.searchParams.get("returnTo");
  if (returnTo?.startsWith("/dashboard")) {
    const target = new URL(returnTo, request.url);
    if (
      target.origin === request.nextUrl.origin &&
      (target.pathname === "/dashboard" ||
        target.pathname.startsWith("/dashboard/"))
    ) {
      return target;
    }
  }
  return new URL("/dashboard", request.url);
}

function loginRedirect(request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL("/login", request.url));
}

function noStore(response: NextResponse): NextResponse {
  response.headers.set("cache-control", "no-store");
  return response;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) {
    const response = noStore(loginRedirect(request));
    response.cookies.delete(SESSION_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  try {
    const accessToken = request.cookies.get(SESSION_COOKIE)?.value;
    const refreshed = await refreshSession(refreshToken, accessToken);
    const response = noStore(
      NextResponse.redirect(dashboardTarget(request)),
    );
    response.cookies.set(
      SESSION_COOKIE,
      refreshed.token,
      authCookieOptions(refreshed.expiresIn),
    );
    response.cookies.set(
      REFRESH_COOKIE,
      refreshed.refreshToken,
      authCookieOptions(refreshed.refreshExpiresIn),
    );
    return response;
  } catch (error) {
    if (error instanceof BackendError && error.kind === "invalid_token") {
      const response = noStore(loginRedirect(request));
      response.cookies.delete(SESSION_COOKIE);
      response.cookies.delete(REFRESH_COOKIE);
      return response;
    }

    console.error("auth: token refresh failed", error);
    return noStore(
      NextResponse.json(
        { detail: "auth_service_unavailable" },
        { status: 503 },
      ),
    );
  }
}
