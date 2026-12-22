import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { updateCarAction } from '@/lib/actions/cars';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(['admin']);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const formData = await _request.formData();
  formData.set('carId', id);
  await updateCarAction(formData);

  return NextResponse.redirect(new URL('/admin/cars', _request.url));
}
