import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { updateCarAction } from '@/lib/actions/cars';
import { isValidObjectId } from '@/lib/security';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(['admin']);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  if (!(await isValidObjectId(id))) {
    return NextResponse.json({ error: 'Invalid car ID.' }, { status: 400 });
  }

  const formData = await _request.formData();
  formData.set('carId', id);
  await updateCarAction(formData);

  return NextResponse.redirect(new URL('/admin/cars', _request.url));
}
