import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { findById, insertRecord, updateRecord } from '@/lib/storage/jsonDb';
import { requireAuth } from '@/lib/auth/auth';

export async function GET(request, { params }) {
  ensureDatabaseSeeded();
  const { id } = await params;
  const analysis = findById('imageAnalyses', id);
  if (!analysis) {
    return NextResponse.json({ error: 'Analysis report not found.' }, { status: 404 });
  }
  return NextResponse.json({ analysis });
}

export async function PATCH(request, { params }) {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const existing = findById('imageAnalyses', id);
  if (!existing) {
    return NextResponse.json({ error: 'Analysis report not found.' }, { status: 404 });
  }

  const body = await request.json();
  const updated = updateRecord('imageAnalyses', id, {
    reviewedByAdmin:
      typeof body.reviewedByAdmin === 'boolean'
        ? body.reviewedByAdmin
        : existing.reviewedByAdmin,
    flaggedForReview:
      typeof body.flaggedForReview === 'boolean'
        ? body.flaggedForReview
        : existing.flaggedForReview,
    adminReviewNote:
      typeof body.adminReviewNote === 'string'
        ? body.adminReviewNote.slice(0, 400)
        : existing.adminReviewNote || '',
  });

  insertRecord('adminLogs', {
    id: `log_${Date.now()}`,
    adminId: auth.user.id,
    adminName: auth.user.name,
    action: 'REVIEW_ANALYSIS',
    targetType: 'imageAnalyses',
    targetId: id,
    details: `Updated review status for ${id} (flagged=${updated.flaggedForReview}, reviewed=${updated.reviewedByAdmin}).`,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ analysis: updated });
}
