import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { insertRecord, readCollection, updateRecord } from '@/lib/storage/jsonDb';
import { requireAuth, sanitizeUser } from '@/lib/auth/auth';

export async function GET() {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const users = readCollection('users').map(sanitizeUser);
  const artisans = readCollection('artisans');
  return NextResponse.json({ users, artisans });
}

export async function PATCH(request) {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const { userId, status, role, artisanId, verifiedArtisan } = body;

  if (artisanId && typeof verifiedArtisan === 'boolean') {
    const updatedArtisan = updateRecord('artisans', artisanId, { verifiedArtisan });
    if (!updatedArtisan) {
      return NextResponse.json({ error: 'Artisan not found.' }, { status: 404 });
    }
    insertRecord('adminLogs', {
      id: `log_${Date.now()}`,
      adminId: auth.user.id,
      adminName: auth.user.name,
      action: 'VERIFY_ARTISAN',
      targetType: 'artisans',
      targetId: artisanId,
      details: `Set verifiedArtisan=${verifiedArtisan} for ${updatedArtisan.name}.`,
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ artisan: updatedArtisan });
  }

  if (!userId) {
    return NextResponse.json({ error: 'userId is required.' }, { status: 400 });
  }

  const patch = {};
  if (['active', 'suspended'].includes(status)) patch.status = status;
  if (['buyer', 'artisan', 'admin'].includes(role)) patch.role = role;

  const updated = updateRecord('users', userId, patch);
  if (!updated) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  insertRecord('adminLogs', {
    id: `log_${Date.now()}`,
    adminId: auth.user.id,
    adminName: auth.user.name,
    action: 'UPDATE_USER',
    targetType: 'users',
    targetId: userId,
    details: `Updated user ${updated.email} (${JSON.stringify(patch)}).`,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ user: sanitizeUser(updated) });
}
