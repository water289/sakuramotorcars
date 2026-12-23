import { NextResponse } from 'next/server';
import { subscribers as getSubscribersCollection, auditLogs as getAuditLogsCollection } from '@/lib/db';
import { z } from 'zod';
import { sanitizeInput } from '@/lib/security';

const schema = z.object({
  email: z.string().email('Valid email required'),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const body = (await sanitizeInput(rawBody)) as Record<string, unknown>;
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const collection = await getSubscribersCollection();
    try {
      await collection.insertOne({
        email: parsed.data.email.toLowerCase(),
        source: 'newsletter',
        createdAt: new Date(),
      });
    } catch (e: unknown) {
      if (e && typeof e === 'object' && 'code' in e && e.code === 11000) {
        return NextResponse.json({ success: true, message: 'Already subscribed.' });
      }
      throw e;
    }

    // Audit log (fire-and-forget, must not block the response)
    try {
      const audit = await getAuditLogsCollection();
      await audit.insertOne({
        action: 'NEWSLETTER_SUBSCRIBE',
        entity: 'subscribers',
        details: { email: parsed.data.email.toLowerCase() },
        actorId: null,
        createdAt: new Date(),
      });
    } catch { /* ignore audit errors */ }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to subscribe.' }, { status: 500 });
  }
}
