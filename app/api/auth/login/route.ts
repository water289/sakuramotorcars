import { NextResponse } from 'next/server';
import { comparePassword, findUserByEmail, signToken } from '@/lib/auth';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const user = await findUserByEmail(email);

    if (!user || !(await comparePassword(password, user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (user.status === 'blocked') {
      return NextResponse.json({ error: 'This account has been blocked. Please contact us.' }, { status: 403 });
    }

    const token = await signToken({ sub: user._id.toString(), role: user.role as 'customer' | 'staff' | 'admin' });

    const response = NextResponse.json({ success: true, next: '/account' });
    response.cookies.set({
      name: 'sakura_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
