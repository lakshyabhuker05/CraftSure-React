import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { getCurrentUser } from '@/lib/auth/auth';
import { readCollection } from '@/lib/storage/jsonDb';

export async function GET() {
  ensureDatabaseSeeded();
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }

  let artisanProfile = null;
  if (user.role === 'artisan') {
    const artisans = readCollection('artisans');
    artisanProfile = artisans.find((a) => a.userId === user.id) || null;
  }

  const notifications = readCollection('notifications').filter(
    (n) => n.userId === user.id
  );

  return NextResponse.json({
    user,
    artisanProfile,
    notifications,
  });
}
