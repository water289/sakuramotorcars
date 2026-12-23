import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth';

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_ATTEMPTS = 5;

const inMemoryRateLimit = new Map<string, { count: number; firstAttempt: number }>();

function checkInMemoryRateLimit(identifier: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = inMemoryRateLimit.get(identifier);

  if (!entry || now - entry.firstAttempt > RATE_LIMIT_WINDOW_MS) {
    inMemoryRateLimit.set(identifier, { count: 1, firstAttempt: now });
    return { allowed: true, remaining: MAX_ATTEMPTS - 1 };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return { allowed: false, remaining: 0 };
  }

  entry.count++;
  return { allowed: true, remaining: MAX_ATTEMPTS - entry.count };
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*', '/login', '/register'],
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('sakura_session')?.value;

  let payload: { sub: string; role: string } | null = null;
  if (token) {
    try {
      payload = (await verifyToken(token)) as { sub: string; role: string } | null;
    } catch {
      payload = null;
    }
  }

  const isAuthPage = pathname === '/login' || pathname === '/register';
  const isAccountPage = pathname.startsWith('/account');
  const isAdminPage = pathname.startsWith('/admin');

  // Rate limiting for auth pages (per-IP fallback)
  if (isAuthPage && request.method === 'POST') {
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const result = checkInMemoryRateLimit(`${ip}:${pathname}`);
    if (!result.allowed) {
      return new NextResponse(JSON.stringify({ error: 'Too many attempts. Please try again later.' }), {
        status: 429,
        headers: { 'content-type': 'application/json' },
      });
    }
  }

  // Redirect authenticated users away from auth pages
  if (isAuthPage && payload) {
    const url = new URL('/account', request.url);
    return NextResponse.redirect(url);
  }

  // Redirect unauthenticated users away from account/admin pages
  if (!payload && (isAccountPage || isAdminPage)) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Block non-admin users from admin pages
  if (isAdminPage && payload && payload.role !== 'admin') {
    return NextResponse.redirect(new URL('/account', request.url));
  }

  const response = NextResponse.next();

  // Security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://fonts.googleapis.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://images.unsplash.com https://plus.unsplash.com; frame-ancestors 'none';",
  );

  return response;
}
