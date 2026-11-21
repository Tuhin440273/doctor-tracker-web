import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic route protection (Next.js 16 "proxy", formerly middleware).
 *
 * It only checks whether a session cookie is present, so signed-out visitors are
 * redirected before any page renders. It does NOT trust the cookie: the API
 * verifies the JWT on every request, and a 401 sends the user back to /login.
 */
const SESSION_COOKIES = ["dt_session", "__Host-dt_session"];
const AUTH_PAGES = new Set(["/login"]);

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = SESSION_COOKIES.some((name) => request.cookies.has(name));

  if (AUTH_PAGES.has(pathname)) {
    if (hasSession) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Everything except the API rewrite, Next internals and static files.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.[\\w]+$).*)"],
};
