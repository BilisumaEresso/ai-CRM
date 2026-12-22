import { NextRequest, NextResponse } from "next/server";
import { DEMO_COOKIE_NAME, verifyDemoSessionToken } from "@/lib/demo-auth";

const READ_ONLY_PATHS = new Set([
  "overview",
  "tickets",
  "events",
  "knowledge-base",
]);

function isAllowedReadPath(segments: string[]): boolean {
  if (segments.length === 1 && READ_ONLY_PATHS.has(segments[0])) {
    return true;
  }
  if (segments.length === 2 && segments[0] === "tickets" && /^\d+$/.test(segments[1])) {
    return true;
  }
  return false;
}

function getBackendBaseUrl(): string {
  const url =
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://ai-crm-kl7s.onrender.com";
  return url.replace(/\/$/, "");
}

async function blockWrite(req: NextRequest) {
  const token = req.cookies.get(DEMO_COOKIE_NAME)?.value;
  if (!(await verifyDemoSessionToken(token))) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(
    { detail: "Write actions are disabled in the demo." },
    { status: 403 }
  );
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const token = req.cookies.get(DEMO_COOKIE_NAME)?.value;
  if (!(await verifyDemoSessionToken(token))) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const { path } = await context.params;
  if (!isAllowedReadPath(path)) {
    return NextResponse.json({ detail: "Forbidden in demo mode." }, { status: 403 });
  }

  const secret = process.env.BACKEND_API_SECRET || "";
  if (!secret) {
    return NextResponse.json(
      { detail: "BACKEND_API_SECRET is not configured." },
      { status: 503 }
    );
  }

  const search = req.nextUrl.search || "";
  const upstreamUrl = `${getBackendBaseUrl()}/api/${path.join("/")}${search}`;
  const upstream = await fetch(upstreamUrl, {
    method: "GET",
    headers: {
      "X-Backend-Secret": secret,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  const body = await upstream.text();
  return new NextResponse(body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/json",
    },
  });
}

export async function POST(req: NextRequest) {
  return blockWrite(req);
}

export async function PUT(req: NextRequest) {
  return blockWrite(req);
}

export async function PATCH(req: NextRequest) {
  return blockWrite(req);
}

export async function DELETE(req: NextRequest) {
  return blockWrite(req);
}
