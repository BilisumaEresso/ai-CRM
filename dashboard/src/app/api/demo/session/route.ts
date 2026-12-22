import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  DEMO_COOKIE_NAME,
  getAllowedDemoCodes,
  isValidDemoCode,
} from "@/lib/demo-auth";

const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 10;
const attempts = new Map<string, number[]>();

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip") || "local";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) {
    attempts.set(ip, recent);
    return true;
  }
  recent.push(now);
  attempts.set(ip, recent);
  return false;
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { detail: "Too many attempts. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  if (!process.env.DEMO_SESSION_SECRET || getAllowedDemoCodes().length === 0) {
    return NextResponse.json(
      { detail: "Demo access is not configured." },
      { status: 503 }
    );
  }

  let code = "";
  try {
    const body = (await req.json()) as { code?: unknown };
    code = typeof body.code === "string" ? body.code : "";
  } catch {
    return NextResponse.json({ detail: "Invalid request body." }, { status: 400 });
  }

  if (!isValidDemoCode(code)) {
    return NextResponse.json({ detail: "Invalid demo code." }, { status: 401 });
  }

  const token = await createSessionToken("demo");
  const res = NextResponse.json({ ok: true, role: "demo" });
  // Browser session cookie (no maxAge/expires): cleared when browser closes.
  res.cookies.set(DEMO_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
  });
  return res;
}
