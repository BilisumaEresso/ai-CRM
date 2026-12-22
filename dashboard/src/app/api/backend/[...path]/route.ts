import { NextRequest, NextResponse } from "next/server";
import { DEMO_COOKIE_NAME, getSessionPayload } from "@/lib/demo-auth";

const DEMO_READ_PATHS = new Set([
  "overview",
  "tickets",
  "events",
  "knowledge-base",
]);

function isAllowedDemoRead(segments: string[]): boolean {
  if (segments.length === 1 && DEMO_READ_PATHS.has(segments[0])) {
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

async function fetchHiddenSenders(secret: string): Promise<Set<string>> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/demo-filters`, {
      method: "GET",
      headers: { "X-Backend-Secret": secret, Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return new Set();
    const rows = (await res.json()) as Array<{ sender_email?: string }>;
    return new Set(
      rows
        .map((r) => (r.sender_email || "").trim().toLowerCase())
        .filter(Boolean)
    );
  } catch {
    return new Set();
  }
}

async function proxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const token = req.cookies.get(DEMO_COOKIE_NAME)?.value;
  const session = await getSessionPayload(token);
  if (!session) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const { path } = await context.params;
  const method = req.method.toUpperCase();

  if (session.role === "demo") {
    if (method !== "GET") {
      return NextResponse.json(
        { detail: "Write actions are disabled in the demo." },
        { status: 403 }
      );
    }
    if (!isAllowedDemoRead(path)) {
      return NextResponse.json({ detail: "Forbidden in demo mode." }, { status: 403 });
    }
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
  const hasBody = !["GET", "HEAD"].includes(method);
  const reqBody = hasBody ? await req.text() : undefined;

  const upstream = await fetch(upstreamUrl, {
    method,
    headers: {
      "X-Backend-Secret": secret,
      Accept: "application/json",
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
    },
    body: hasBody && reqBody ? reqBody : undefined,
    cache: "no-store",
  });

  const body = await upstream.text();

  // Filter out admin-hidden senders from demo responses
  if (session.role === "demo" && upstream.ok && path[0] === "tickets" && path.length === 1) {
    const hidden = await fetchHiddenSenders(secret);
    if (hidden.size > 0) {
      try {
        const list = JSON.parse(body) as Array<{ customer_email?: string }>;
        const filtered = list.filter(
          (t) => !hidden.has((t.customer_email || "").trim().toLowerCase())
        );
        return NextResponse.json(filtered);
      } catch {
        // fall through to raw body
      }
    }
  }

  if (session.role === "demo" && upstream.ok && path[0] === "overview") {
    const hidden = await fetchHiddenSenders(secret);
    if (hidden.size > 0) {
      try {
        const data = JSON.parse(body) as {
          escalation_queue?: Array<{ customer_email?: string }>;
          recent_tickets?: Array<{ customer_email?: string }>;
        };
        if (Array.isArray(data.escalation_queue)) {
          data.escalation_queue = data.escalation_queue.filter(
            (t) => !hidden.has((t.customer_email || "").trim().toLowerCase())
          );
        }
        if (Array.isArray(data.recent_tickets)) {
          data.recent_tickets = data.recent_tickets.filter(
            (t) => !hidden.has((t.customer_email || "").trim().toLowerCase())
          );
        }
        return NextResponse.json(data);
      } catch {
        // fall through
      }
    }
  }

  return new NextResponse(body, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/json",
    },
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
