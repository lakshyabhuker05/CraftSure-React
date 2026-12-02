import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { insertRecord, readCollection, updateRecord } from '@/lib/storage/jsonDb';
import { requireAuth } from '@/lib/auth/auth';
import { sanitizeText } from '@/lib/utils/validation';

export async function GET(request) {
  ensureDatabaseSeeded();
  const { searchParams } = new URL(request.url);
  const state = (searchParams.get('state') || '').trim();
  const q = (searchParams.get('q') || '').trim().toLowerCase();

  let artisans = readCollection('artisans');
  const products = readCollection('products');

  if (state && state !== 'All') {
    artisans = artisans.filter((a) => a.state === state);
  }
  if (q) {
    artisans = artisans.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.workshopName.toLowerCase().includes(q) ||
        a.craftSpecialty.toLowerCase().includes(q) ||
        a.district.toLowerCase().includes(q) ||
        a.state.toLowerCase().includes(q)
    );
  }

  const enriched = artisans.map((a) => {
    const artisanProducts = products.filter((p) => p.artisanId === a.id);
    return {
      ...a,
      productCount: artisanProducts.length,
      verifiedProductCount: artisanProducts.filter(
        (p) => p.verificationStatus === 'verified'
      ).length,
      products: artisanProducts.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        image: p.image,
        verificationStatus: p.verificationStatus,
      })),
    };
  });

  return NextResponse.json({ artisans: enriched });
}

export async function PATCH(request) {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['artisan', 'admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const artisans = readCollection('artisans');

  let target = null;
  if (auth.user.role === 'admin' && body.id) {
    target = artisans.find((a) => a.id === body.id);
  } else {
    target = artisans.find((a) => a.userId === auth.user.id);
  }

  if (!target && auth.user.role === 'artisan') {
    const created = insertRecord('artisans', {
      id: `art_${crypto.randomBytes(5).toString('hex')}`,
      userId: auth.user.id,
      name: sanitizeText(body.name, 80) || auth.user.name,
      workshopName: sanitizeText(body.workshopName, 100) || `${auth.user.name} Workshop`,
      craftSpecialty: sanitizeText(body.craftSpecialty, 100) || 'Traditional Craft',
      district: sanitizeText(body.district, 60) || auth.user.district,
      state: sanitizeText(body.state, 60) || auth.user.state,
      experienceYears: Number(body.experienceYears) || 5,
      bio: sanitizeText(body.bio, 500),
      verifiedArtisan: false,
      awards: [],
      contactEmail: auth.user.email,
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ artisan: created });
  }

  if (!target) {
    return NextResponse.json({ error: 'Artisan profile not found.' }, { status: 404 });
  }

  const patch = {};
  if (typeof body.workshopName === 'string' && body.workshopName.trim()) {
    patch.workshopName = sanitizeText(body.workshopName, 100);
  }
  if (typeof body.craftSpecialty === 'string' && body.craftSpecialty.trim()) {
    patch.craftSpecialty = sanitizeText(body.craftSpecialty, 100);
  }
  if (typeof body.district === 'string' && body.district.trim()) {
    patch.district = sanitizeText(body.district, 60);
  }
  if (typeof body.state === 'string' && body.state.trim()) {
    patch.state = sanitizeText(body.state, 60);
  }
  if (typeof body.bio === 'string') {
    patch.bio = sanitizeText(body.bio, 500);
  }
  if (body.experienceYears !== undefined) {
    patch.experienceYears = Math.max(1, Math.min(80, Number(body.experienceYears) || 1));
  }
  if (auth.user.role === 'admin' && typeof body.verifiedArtisan === 'boolean') {
    patch.verifiedArtisan = body.verifiedArtisan;
  }

  const updated = updateRecord('artisans', target.id, patch);
  return NextResponse.json({ artisan: updated });
}
