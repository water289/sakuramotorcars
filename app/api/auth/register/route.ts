import { NextResponse } from 'next/server';
import { hashPassword, findUserByEmail, signToken } from '@/lib/auth';
import { users } from '@/lib/db';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(10, 'Password must be at least 10 characters.'),
  confirmPassword: z.string(),
  firstName: z.string().min(1, 'First name is required.'),
  lastName: z.string().min(1, 'Last name is required.'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match.',
  path: ['confirmPassword'],
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email, password, firstName, lastName } = parsed.data;

    if (password === email.toLowerCase()) {
      return NextResponse.json({ error: 'Password must not equal your email address.' }, { status: 400 });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();

    const userCollection = await users();
    const result = await userCollection.insertOne({
      email: email.toLowerCase(),
      passwordHash,
      name: { first: firstName, last: lastName },
      phone: '',
      country: 'FR',
      role: 'customer',
      status: 'active',
      addresses: [],
      loyaltyTier: 'none',
      lastLoginAt: null,
      failedLogins: 0,
      lockedUntil: null,
      createdAt: now,
      updatedAt: now,
    });

    const token = await signToken({ sub: result.insertedId.toString(), role: 'customer' });

    const response = NextResponse.json({ success: true, userId: result.insertedId.toString(), next: '/account' });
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
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
