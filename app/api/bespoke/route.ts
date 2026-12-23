import { NextResponse } from 'next/server';
import { commissions as getCommissionsCollection } from '@/lib/db';
import { z } from 'zod';
import { sanitizeInput } from '@/lib/security';
import { logAudit } from '@/lib/actions/audit';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  model: z.string().optional(),
  vision: z.string().min(10, 'Please describe your vision'),
  budget: z.string().optional(),
  timeline: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const body = await sanitizeInput(rawBody) as Record<string, unknown>;
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const collection = await getCommissionsCollection();
    await collection.insertOne({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      model: parsed.data.model || '',
      vision: parsed.data.vision,
      budget: parsed.data.budget || '',
      timeline: parsed.data.timeline || '',
      status: 'new',
      createdAt: new Date(),
    });

    await logAudit('PUBLIC_SUBMIT', 'public_forms', { type: 'public_form' });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to submit bespoke inquiry.' }, { status: 500 });
  }
}
