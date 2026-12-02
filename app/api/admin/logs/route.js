import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { readCollection } from '@/lib/storage/jsonDb';
import { requireAuth } from '@/lib/auth/auth';

export async function GET() {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const logs = readCollection('adminLogs');
  const notifications = readCollection('notifications');
  return NextResponse.json({ logs, notifications });
}
