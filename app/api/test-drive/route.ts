import { NextResponse } from 'next/server';
import { testDrives as getTestDrivesCollection } from '@/lib/db';
import { z } from 'zod';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  model: z.string().min(1, 'Model required'),
  message: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const collection = await getTestDrivesCollection();
    await collection.insertOne({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      model: parsed.data.model,
      message: parsed.data.message || '',
      status: 'new',
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to submit test drive request.' }, { status: 500 });
  }
}
