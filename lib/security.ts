'use server';

import { users as getUsersCollection } from '@/lib/db';
import { ObjectId } from 'mongodb';

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  lockedUntil: number | null;
}

export async function checkRateLimit(email: string): Promise<RateLimitResult> {
  const now = Date.now();
  const collection = await getUsersCollection();

  const doc = await collection.findOne({ email });
  const failedLogins = doc?.failedLogins ?? 0;
  const lockedUntil = doc?.lockedUntil ? new Date(doc.lockedUntil).getTime() : 0;

  if (lockedUntil > now) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: lockedUntil,
      lockedUntil,
    };
  }

  const remaining = Math.max(0, MAX_ATTEMPTS - failedLogins);
  return {
    allowed: remaining > 0,
    remaining,
    resetAt: now + RATE_LIMIT_WINDOW_MS,
    lockedUntil: null,
  };
}

export async function recordFailedLogin(email: string): Promise<void> {
  const collection = await getUsersCollection();
  const doc = await collection.findOne({ email });
  const failedLogins = (doc?.failedLogins ?? 0) + 1;

  const update: Record<string, unknown> = {
    failedLogins,
    updatedAt: new Date(),
  };

  if (failedLogins >= MAX_ATTEMPTS) {
    update.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
  }

  await collection.updateOne({ email }, { $set: update });
}

export async function resetRateLimit(email: string): Promise<void> {
  const collection = await getUsersCollection();
  await collection.updateOne(
    { email },
    { $set: { failedLogins: 0, lockedUntil: null, updatedAt: new Date() } },
  );
}

export async function sanitizeInput(value: unknown): Promise<unknown> {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return Promise.all(value.map(sanitizeInput));
  if (typeof value === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith('$')) continue; // reject NoSQL operators
      cleaned[key] = await sanitizeInput(val);
    }
    return cleaned;
  }
  return value;
}

export async function isValidObjectId(id: string): Promise<boolean> {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

export async function getUserById(userId: string) {
  const collection = await getUsersCollection();
  if (!(await isValidObjectId(userId))) return null;
  return collection.findOne({ _id: new ObjectId(userId) });
}

export async function verifyUserActiveAndRole(
  userId: string,
  requiredRoles: string[] = ['customer', 'staff', 'admin'],
): Promise<{ id: string; role: string } | null> {
  try {
    const user = await getUserById(userId);
    if (!user) return null;
    if (user.status !== 'active') return null;
    if (!requiredRoles.includes(user.role as string)) return null;
    return { id: user._id.toString(), role: user.role as string };
  } catch {
    return null;
  }
}
