import { compare, hash } from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { users } from './db';

const SECRET = new TextEncoder().encode(process.env.AUTH_SECRET);
const COOKIE_NAME = 'sakura_session';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60;

export type SessionPayload = {
  sub: string;
  role: 'customer' | 'staff' | 'admin';
  iat: number;
  exp: number;
};

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return compare(password, hash);
}

export function validatePassword(password: string): { ok: boolean; message?: string } {
  if (password.length < 10) {
    return { ok: false, message: 'Password must be at least 10 characters.' };
  }
  return { ok: true };
}

export async function signToken(payload: Omit<SessionPayload, 'iat' | 'exp'>): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt(now)
    .setExpirationTime(now + COOKIE_MAX_AGE)
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSessionCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value;
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<{ id: string; role: string } | null> {
  const token = await getSessionCookie();
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload) return null;
  return { id: payload.sub, role: payload.role };
}

export async function requireRole(allowedRoles: string[]): Promise<{ id: string; role: string } | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  // Always re-check current database status and role — a blocked or demoted user loses access immediately
  try {
    const { verifyUserActiveAndRole } = await import('./security');
    return await verifyUserActiveAndRole(user.id, allowedRoles);
  } catch {
    return null;
  }
}

export async function findUserByEmail(email: string) {
  const collection = await users();
  return collection.findOne({ email: email.toLowerCase() });
}
