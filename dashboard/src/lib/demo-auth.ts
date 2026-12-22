export const DEMO_COOKIE_NAME = "aven_demo_session";
export const DEMO_SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

type SessionPayload = {
  role: "demo";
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

function timingSafeEqualString(a: string, b: string): boolean {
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

export async function createDemoSessionToken(): Promise<string> {
  const secret = process.env.DEMO_SESSION_SECRET || "";
  if (!secret) {
    throw new Error("DEMO_SESSION_SECRET is not configured");
  }
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    role: "demo",
    iat: now,
    exp: now + DEMO_SESSION_TTL_SECONDS,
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

export async function verifyDemoSessionToken(
  token: string | undefined | null
): Promise<boolean> {
  if (!token) return false;
  const secret = process.env.DEMO_SESSION_SECRET || "";
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return false;

  const sigBytes = fromBase64Url(encodedSig);
  const payloadBytes = fromBase64Url(encodedPayload);
  if (!sigBytes || !payloadBytes) return false;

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
    if (!ok) return false;

    const payload = JSON.parse(
      new TextDecoder().decode(payloadBytes)
    ) as Partial<SessionPayload>;
    const now = Math.floor(Date.now() / 1000);
    return (
      payload.role === "demo" &&
      typeof payload.exp === "number" &&
      payload.exp > now
    );
  } catch {
    return false;
  }
}
