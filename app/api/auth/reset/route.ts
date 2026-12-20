import { NextResponse } from 'next/server';
import { users as getUsersCollection } from '@/lib/db';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body as { email?: string };

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }

    const collection = await getUsersCollection();
    const user = await collection.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Don't reveal whether email exists
      return NextResponse.json({ success: true });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await collection.updateOne(
      { _id: user._id },
      {
        $set: {
          resetPasswordToken: token,
          resetPasswordExpires: expires,
        },
      },
    );

    // In production, send this via email. For now, return it so it can be used directly.
    return NextResponse.json({
      success: true,
      resetToken: token,
      message: 'Password reset token generated.',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process reset request.' }, { status: 500 });
  }
}
