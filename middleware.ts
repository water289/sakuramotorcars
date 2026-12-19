import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth';

export const config = {
  matcher: ['/account/:path*', '/admin/:path*', '/login', '/register'],
};

export async function middleware(request: NextRequest) {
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

  // Redirect authenticated users away from auth pages
  if (isAuthPage && payload) {
    return NextResponse.redirect(new URL('/account', request.url));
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

  return NextResponse.next();
}
