import { NextResponse } from "next/server";

// Authentication enforcement will be added with the auth module.
// Business authorization remains mandatory in Route Handlers and services.
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/events/:path*", "/tasks/:path*", "/expenses/:path*", "/guests/:path*", "/vendors/:path*", "/website/:path*", "/gallery/:path*", "/settings/:path*"],
};
