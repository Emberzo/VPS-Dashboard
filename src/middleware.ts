import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Simple in-memory rate limit. Good enough for a single-node VPS deployment.
// Window: 10s, limit: 60 requests per IP (API routes only).
const WINDOW_MS = 10_000;
const LIMIT = 60;
const buckets = new Map<string, { resetAt: number; count: number }>();

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real;
  return "unknown";
}

function rateLimit(key: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now >= b.resetAt) {
    buckets.set(key, { resetAt: now + WINDOW_MS, count: 1 });
    return { allowed: true, remaining: LIMIT - 1 };
  }
  if (b.count >= LIMIT) return { allowed: false, remaining: 0 };
  b.count += 1;
  return { allowed: true, remaining: LIMIT - b.count };
}

export function middleware(req: NextRequest) {
  const res = NextResponse.next();

  // Security headers (safe defaults).
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "no-referrer");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  res.headers.set("Cross-Origin-Resource-Policy", "same-origin");
  // Minimal CSP that won't break Next.js, but prevents framing.
  res.headers.set("Content-Security-Policy", "frame-ancestors 'none'");

  // Rate limit API routes only.
  if (req.nextUrl.pathname.startsWith("/api/")) {
    const ip = getClientIp(req);
    const key = `${ip}:${req.nextUrl.pathname}`;
    const rl = rateLimit(key);
    res.headers.set("X-RateLimit-Limit", String(LIMIT));
    res.headers.set("X-RateLimit-Remaining", String(rl.remaining));
    if (!rl.allowed) {
      return new NextResponse(
        JSON.stringify({ error: "Rate limit exceeded" }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(Math.ceil(WINDOW_MS / 1000)),
          },
        },
      );
    }
  }

  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

