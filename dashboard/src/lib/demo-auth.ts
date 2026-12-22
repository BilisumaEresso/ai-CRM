export const DEMO_COOKIE_NAME = "aven_demo_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24; // server token validity cap

export type SessionRole = "demo" | "admin";

type SessionPayload = {
  role: SessionRole;
  iat: number;
  exp: number;
};

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + "=".repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export function timingSafeEqualString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function getAllowedDemoCodes(): string[] {
  const raw = process.env.DEMO_ACCESS_CODES || "";
  return raw
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
}

export function isValidDemoCode(input: string): boolean {
  const candidate = input.trim();
  if (!candidate) return false;
  const allowed = getAllowedDemoCodes();
  let matched = false;
  for (const code of allowed) {
    if (timingSafeEqualString(candidate, code)) {
      matched = true;
    }
  }
  return matched;
}

export function isValidAdminPassword(input: string): boolean {
  const expected = (process.env.ADMIN_PASSWORD || "").trim();
  if (!expected) return false;
  return timingSafeEqualString(input.trim(), expected);
}

export async function createSessionToken(role: SessionRole = "demo"): Promise<string> {
  const secret = process.env.DEMO_SESSION_SECRET || "";
  if (!secret) {
    throw new Error("DEMO_SESSION_SECRET is not configured");
  }
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    role,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encodedPayload = toBase64Url(
    new TextEncoder().encode(JSON.stringify(payload))
  );
  const key = await importHmacKey(secret);
  const sig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(encodedPayload))
  );
  return `${encodedPayload}.${toBase64Url(sig)}`;
}

export async function getSessionPayload(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  const secret = process.env.DEMO_SESSION_SECRET || "";
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return null;

  const sigBytes = fromBase64Url(encodedSig);
  const payloadBytes = fromBase64Url(encodedPayload);
  if (!sigBytes || !payloadBytes) return null;

  try {
    const key = await importHmacKey(secret);
    const sigBuffer = sigBytes.buffer.slice(
      sigBytes.byteOffset,
      sigBytes.byteOffset + sigBytes.byteLength
    ) as ArrayBuffer;
    const ok = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBuffer,
      new TextEncoder().encode(encodedPayload)
    );
    if (!ok) return null;

    const payload = JSON.parse(
      new TextDecoder().decode(payloadBytes)
    ) as Partial<SessionPayload>;
    const now = Math.floor(Date.now() / 1000);
    if (
      (payload.role === "demo" || payload.role === "admin") &&
      typeof payload.exp === "number" &&
      payload.exp > now &&
      typeof payload.iat === "number"
    ) {
      return { role: payload.role, iat: payload.iat, exp: payload.exp };
    }
    return null;
  } catch {
    return null;
  }
}

export async function verifyDemoSessionToken(
  token: string | undefined | null
): Promise<boolean> {
  return (await getSessionPayload(token)) !== null;
}
