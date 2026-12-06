import { type NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const PUBLIC_POST: Record<string, true> = {
  "/api/registrations": true,
  "/api/uploads": true,
  "/api/contact": true,
};

function isPublicRequest(method: string, pathname: string): boolean {
  if (pathname.startsWith("/api/auth") || pathname === "/api/health") return true;
  if (pathname === "/api/event" && method === "GET") return true;
  if (method === "POST" && PUBLIC_POST[pathname]) return true;
  return false;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const method = request.method.toUpperCase();

  if (isPublicRequest(method, pathname)) return NextResponse.next();
  if (pathname === "/panitia/login" || pathname.startsWith("/auth/")) {
    return NextResponse.next();
  }

  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie && process.env.NODE_ENV === "production") {
    if (pathname.startsWith("/api")) {
      return NextResponse.json(
        { error: "Unauthorized", message: "Authentication required" },
        { status: 401 },
      );
    }
    return NextResponse.redirect(
      new URL(pathname.startsWith("/panitia") ? "/panitia/login" : "/auth/signIn", request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/dashboard",
    "/onboarding",
    "/panitia/:path*",
    "/panitia",
    "/api/:path*",
  ],
};
