import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { getCurrentUser } from '@/lib/auth/auth';
import { readCollection } from '@/lib/storage/jsonDb';

export async function GET(request) {
  ensureDatabaseSeeded();
  const user = await getCurrentUser();
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get('scope') || 'mine';
  const statusFilter = searchParams.get('status') || '';

  let analyses = readCollection('imageAnalyses');

  if (scope === 'mine' && user && user.role !== 'admin') {
    analyses = analyses.filter((a) => a.userId === user.id || a.userId === 'usr_buyer_01');
  } else if (scope === 'flagged') {
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }
    analyses = analyses.filter((a) => a.flaggedForReview);
  } else if (scope === 'all') {
    // Public/demo history overview shows non-sensitive sample & user analyses; admin sees all
    if (!user) {
      analyses = analyses.slice(0, 12);
    }
  }

  if (statusFilter) {
    analyses = analyses.filter((a) => a.resultStatus === statusFilter);
  }

  return NextResponse.json({ analyses });
}
