import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { insertRecord, readCollection } from '@/lib/storage/jsonDb';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  hashPassword,
  sanitizeUser,
  signSessionToken,
} from '@/lib/auth/auth';
import { isValidEmail, sanitizeText } from '@/lib/utils/validation';

export async function POST(request) {
  try {
    ensureDatabaseSeeded();
    const body = await request.json();

    const name = sanitizeText(body.name, 80);
    const email = sanitizeText(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const requestedRole = body.role === 'artisan' ? 'artisan' : 'buyer';
    const district = sanitizeText(body.district, 60) || 'Jaipur';
    const state = sanitizeText(body.state, 60) || 'Rajasthan';
    const phone = sanitizeText(body.phone, 24);
    const workshopName = sanitizeText(body.workshopName, 100);
    const craftSpecialty = sanitizeText(body.craftSpecialty, 100);

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: 'Please provide your full name (minimum 2 characters).' },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    const existingUsers = readCollection('users');
    if (existingUsers.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const userId = `usr_${crypto.randomBytes(6).toString('hex')}`;
    const newUser = {
      id: userId,
      name,
      email,
      passwordHash: hashPassword(password),
      role: requestedRole,
      district,
      state,
      phone,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    insertRecord('users', newUser);

    if (requestedRole === 'artisan') {
      insertRecord('artisans', {
        id: `art_${crypto.randomBytes(5).toString('hex')}`,
        userId,
        name,
        workshopName: workshopName || `${name} Craft Studio`,
        craftSpecialty: craftSpecialty || 'Traditional Indian Handicrafts',
        district,
        state,
        experienceYears: Number(body.experienceYears) || 5,
        bio:
          sanitizeText(body.bio, 400) ||
          `Regional artisan from ${district}, ${state} preserving traditional craftsmanship.`,
        verifiedArtisan: false,
        awards: [],
        contactEmail: email,
        createdAt: new Date().toISOString(),
      });
    }

    const token = signSessionToken({ userId: newUser.id, role: newUser.role });
    const response = NextResponse.json(
      { user: sanitizeUser(newUser), message: 'Account created successfully.' },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: Math.floor(SESSION_TTL_MS / 1000),
    });

    return response;
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json(
      { error: 'Registration failed due to a server error.' },
      { status: 500 }
    );
  }
}
