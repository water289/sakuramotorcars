import { NextResponse } from 'next/server';
import { contactMessages as getContactMessagesCollection } from '@/lib/db';
import { z } from 'zod';
import { sanitizeInput } from '@/lib/security';
import { logAudit } from '@/lib/actions/audit';

const contactSchema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  subject: z.string().min(1, 'Please select a subject'),
  message: z.string().min(10, 'Message required'),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const body = await sanitizeInput(rawBody) as Record<string, unknown>;
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const collection = await getContactMessagesCollection();
    await collection.insertOne({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'new',
      createdAt: new Date(),
    });

    await logAudit('PUBLIC_SUBMIT', 'public_forms', { type: 'public_form' });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to send message. Please try again.' }, { status: 500 });
  }
}
