import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, createSessionToken } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase";

const MAX_ATTEMPTS = 3;
const LOCKOUT_MINUTES = 15;

function clientIp(request: NextRequest): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

export async function POST(request: NextRequest) {
  const { password } = await request.json();
  const ip = clientIp(request);
  const supabase = supabaseServer();

  // Fails open (no rate limiting) if the login_attempts table doesn't exist
  // yet — see supabase/migrations/0002_login_attempts.sql.
  const { data: attempt } = await supabase
    .from("login_attempts")
    .select("failed_count, locked_until")
    .eq("ip", ip)
    .maybeSingle();

  if (attempt?.locked_until && new Date(attempt.locked_until) > new Date()) {
    const minutesLeft = Math.ceil(
      (new Date(attempt.locked_until).getTime() - Date.now()) / 60_000
    );
    return NextResponse.json(
      {
        error: `Too many attempts. Try again in ${minutesLeft} minute${minutesLeft === 1 ? "" : "s"}.`,
      },
      { status: 429 }
    );
  }

  if (typeof password !== "string" || password !== process.env.APP_PASSWORD) {
    const failedCount = (attempt?.failed_count ?? 0) + 1;
    const lockedUntil =
      failedCount >= MAX_ATTEMPTS
        ? new Date(Date.now() + LOCKOUT_MINUTES * 60_000).toISOString()
        : null;
    await supabase.from("login_attempts").upsert(
      {
        ip,
        failed_count: lockedUntil ? 0 : failedCount,
        locked_until: lockedUntil,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "ip" }
    );
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  await supabase.from("login_attempts").delete().eq("ip", ip);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, await createSessionToken(), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
  });
  return response;
}
