import { NextResponse } from 'next/server';
import { createOrFindSimpleStudent, setSimpleAuthCookie } from '@/lib/simple-auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = body?.email?.toString().trim();
    const name = body?.name?.toString().trim();

    if (!email) {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 });
    }

    const user = await createOrFindSimpleStudent(email, name);
    await setSimpleAuthCookie(user.id);

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error('Dev login error:', error);
    return NextResponse.json({ success: false, error: 'Login failed' }, { status: 500 });
  }
}
