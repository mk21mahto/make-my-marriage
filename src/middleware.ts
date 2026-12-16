import { NextRequest, NextResponse } from "next/server";

// Authentication enforcement will be added with the auth module.
// Business authorization remains mandatory in Route Handlers and services.
export function middleware(request: NextRequest) {
  const hasSessionCookie = Boolean(request.cookies.get("mmm_session")?.value);

  if (!hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/events/:path*", "/tasks/:path*", "/expenses/:path*", "/guests/:path*", "/vendors/:path*", "/website/:path*", "/gallery/:path*", "/settings/:path*", "/onboarding/:path*"],
};
