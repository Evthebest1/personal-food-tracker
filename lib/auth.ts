const SESSION_COOKIE_NAME = "session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // ~180 days

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message)
  );
  return toHex(signature);
}

export async function createSessionToken(): Promise<string> {
  const secret = process.env.APP_SESSION_SECRET;
  if (!secret) throw new Error("Missing APP_SESSION_SECRET env var");
  return hmacHex(secret, "authenticated");
}

export async function isValidSessionToken(
  token: string | undefined
): Promise<boolean> {
  const secret = process.env.APP_SESSION_SECRET;
  if (!secret || !token) return false;

  const expected = await hmacHex(secret, "authenticated");
  if (expected.length !== token.length) return false;

  // Constant-time comparison (Web Crypto has no timingSafeEqual equivalent).
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ token.charCodeAt(i);
  }
  return diff === 0;
}

export { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS };
