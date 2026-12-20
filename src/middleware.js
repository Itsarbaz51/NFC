import { NextResponse } from "next/server";

export function middleware(request) {
  if (!request.cookies.get("tably_session")?.value) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
