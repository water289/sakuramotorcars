import { NextResponse } from 'next/server';
import { users as getUsersCollection } from '@/lib/db';
import { sanitizeInput } from '@/lib/security';

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const body = await sanitizeInput(rawBody) as { accessCode?: unknown };
    const { accessCode } = body;

    if (!accessCode || typeof accessCode !== 'string') {
      return NextResponse.json({ error: 'Access code is required.' }, { status: 400 });
    }

    const collection = await getUsersCollection();
    const user = await collection.findOne({ accessCode });

    if (!user) {
      return NextResponse.json({ error: 'Invalid access code.' }, { status: 401 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Verification failed.' }, { status: 500 });
  }
}
