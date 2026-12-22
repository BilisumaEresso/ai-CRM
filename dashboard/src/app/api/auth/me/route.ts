import { NextRequest, NextResponse } from "next/server";
import { DEMO_COOKIE_NAME, getSessionPayload } from "@/lib/demo-auth";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(DEMO_COOKIE_NAME)?.value;
  const session = await getSessionPayload(token);
  if (!session) {
    return NextResponse.json({ role: null }, { status: 401 });
  }
  return NextResponse.json({ role: session.role });
}
