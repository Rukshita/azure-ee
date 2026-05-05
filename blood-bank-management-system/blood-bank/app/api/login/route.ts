import { NextRequest, NextResponse } from 'next/server';
import { validateUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();
    const user = validateUser(username, password);
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    const { password: _, ...safe } = user;
    return NextResponse.json({ success: true, user: safe });
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
