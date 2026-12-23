'use server';

import { cookies } from 'next/headers';
import { hashPassword, comparePassword, signToken, findUserByEmail } from '@/lib/auth';
import { users } from '@/lib/db';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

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

export async function loginAction(prevState: unknown, formData: FormData) {
  const raw = {
    email: formData.get('email'),
    password: formData.get('password'),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { email, password } = parsed.data;
  const user = await findUserByEmail(email as string);

  if (!user || !(await comparePassword(password as string, user.passwordHash))) {
    return { error: 'Invalid email or password.' };
  }

  if (user.status === 'blocked') {
    return { error: 'This account has been blocked. Please contact us.' };
  }

  const token = await signToken({ sub: user._id.toString(), role: user.role as 'customer' | 'staff' | 'admin' });
  const cookieStore = await cookies();
  cookieStore.set({
    name: 'sakura_session',
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });

  const next = formData.get('next') as string || '/account';
  return { success: true, next };
}

export async function registerAction(prevState: unknown, formData: FormData) {
  const raw = {
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { email, password, firstName, lastName } = parsed.data;

  if (password === (email as string).toLowerCase()) {
    return { error: 'Password must not equal your email address.' };
  }

  const existing = await findUserByEmail(email as string);
  if (existing) {
    return { error: 'An account with this email already exists.' };
  }

  const passwordHash = await hashPassword(password as string);
  const now = new Date();

  const userCollection = await users();
  const result = await userCollection.insertOne({
    email: (email as string).toLowerCase(),
    passwordHash,
    name: { first: firstName as string, last: lastName as string },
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
  const cookieStore = await cookies();
  cookieStore.set({
    name: 'sakura_session',
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });

  return { success: true, next: '/account' };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.set({
    name: 'sakura_session',
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });

  return { success: true };
}

export async function resetPasswordAction(formData: FormData) {
  const token = formData.get('token') as string;
  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirmPassword') as string;

  if (!token || !password || !confirmPassword) {
    return { error: 'Missing required fields.' };
  }

  if (password !== confirmPassword) {
    return { error: 'Passwords do not match.' };
  }

  if (password.length < 10) {
    return { error: 'Password must be at least 10 characters.' };
  }

  const userCollection = await users();
  const user = await userCollection.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    return { error: 'Invalid or expired reset token.' };
  }

  const passwordHash = await hashPassword(password);
    await userCollection.updateOne(
      { _id: user._id },
      {
        $set: { passwordHash: passwordHash },
        $unset: { resetPasswordToken: '', resetPasswordExpires: '' },
      },
    );

  return { success: true };
}
