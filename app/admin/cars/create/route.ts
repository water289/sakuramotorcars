import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { createCarAction } from '@/lib/actions/cars';

export async function POST(request: Request) {
  const user = await requireRole(['admin']);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await request.formData();
  await createCarAction(formData);

  return NextResponse.redirect(new URL('/admin/cars', request.url));
}
