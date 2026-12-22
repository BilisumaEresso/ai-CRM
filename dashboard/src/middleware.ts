import { NextRequest, NextResponse } from "next/server";
import { DEMO_COOKIE_NAME, verifyDemoSessionToken } from "@/lib/demo-auth";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get(DEMO_COOKIE_NAME)?.value;
  const valid = await verifyDemoSessionToken(token);
  if (valid) {
    return NextResponse.next();
  }

  const redirectUrl = new URL("/", req.url);
  const code = req.nextUrl.searchParams.get("code");
  if (code) {
    redirectUrl.searchParams.set("code", code);
  }
  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: [
    "/overview/:path*",
    "/inbox/:path*",
    "/escalations/:path*",
    "/activity/:path*",
    "/knowledge-base/:path*",
  ],
};
