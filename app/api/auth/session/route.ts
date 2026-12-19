import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('sakura_session')?.value;
  if (!token) {
    return NextResponse.json({ authenticated: false });
  }
  try {
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ authenticated: false });
    }
    return NextResponse.json({ authenticated: true, userId: payload.sub, role: payload.role });
  } catch {
    return NextResponse.json({ authenticated: false });
  }
}
