import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "change-this-tably-secret-in-production");

export async function proxy(request) {
  const pathname = request.nextUrl.pathname;
  const requiredRole = pathname.startsWith("/admin") ? "SUPER_ADMIN" : pathname.startsWith("/employee") ? "EMPLOYEE" : null;
  if (!requiredRole) return NextResponse.next();

  const token = request.cookies.get("tably_session")?.value;
  try {
    if (!token) throw new Error("Missing session");
    const { payload } = await jwtVerify(token, secret);
    if (payload.role !== requiredRole) throw new Error("Invalid role");
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/?error=unauthorized", request.url));
  }
}

export default proxy;

export const config = {
  matcher: ["/admin/:path*", "/employee/:path*"],
};
