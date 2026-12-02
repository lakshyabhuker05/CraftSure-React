import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { readCollection } from '@/lib/storage/jsonDb';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  sanitizeUser,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth/auth';

export async function POST(request) {
  try {
    ensureDatabaseSeeded();
    const body = await request.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const users = readCollection('users');
    const user = users.find((u) => u.email.toLowerCase() === email);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (user.status === 'suspended') {
      return NextResponse.json(
        { error: 'This account has been suspended by an administrator.' },
        { status: 403 }
      );
    }

    const token = signSessionToken({ userId: user.id, role: user.role });
    const response = NextResponse.json({
      user: sanitizeUser(user),
      message: 'Signed in successfully.',
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: Math.floor(SESSION_TTL_MS / 1000),
    });

    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'Login failed due to a server error.' },
      { status: 500 }
    );
  }
}
