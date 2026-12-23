import { NextResponse } from 'next/server';
import { testDrives as getTestDrivesCollection } from '@/lib/db';
import { z } from 'zod';
import { sanitizeInput } from '@/lib/security';
import { logAudit } from '@/lib/actions/audit';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  model: z.string().min(1, 'Model required'),
  message: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const body = await sanitizeInput(rawBody) as Record<string, unknown>;
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const collection = await getTestDrivesCollection();
    await collection.insertOne({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      model: parsed.data.model,
      message: parsed.data.message || '',
      status: 'new',
      createdAt: new Date(),
    });

    await logAudit('PUBLIC_SUBMIT', 'public_forms', { type: 'public_form' });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to submit test drive request.' }, { status: 500 });
  }
}
