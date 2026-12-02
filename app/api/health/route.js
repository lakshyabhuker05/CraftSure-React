import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';

export async function GET() {
  ensureDatabaseSeeded();
  return NextResponse.json({
    ok: true,
    service: 'CraftSure AI – ODOP Authenticity Assistant',
    timestamp: new Date().toISOString(),
  });
}
