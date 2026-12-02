import { NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/lib/auth/auth';

export async function POST() {
  const response = NextResponse.json({ ok: true, message: 'Logged out.' });
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
