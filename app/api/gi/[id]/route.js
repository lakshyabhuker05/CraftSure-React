import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { deleteRecord, insertRecord, updateRecord } from '@/lib/storage/jsonDb';
import { requireAuth } from '@/lib/auth/auth';
import { sanitizeText } from '@/lib/utils/validation';

export async function PATCH(request, { params }) {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const body = await request.json();

  const patch = {};
  if (typeof body.giName === 'string' && body.giName.trim()) {
    patch.giName = sanitizeText(body.giName, 120);
  }
  if (typeof body.giClass === 'string') patch.giClass = sanitizeText(body.giClass, 80);
  if (typeof body.region === 'string') patch.region = sanitizeText(body.region, 140);
  if (typeof body.giTagStatus === 'string') patch.giTagStatus = sanitizeText(body.giTagStatus, 80);
  if (typeof body.registryReferenceNote === 'string') {
    patch.registryReferenceNote = sanitizeText(body.registryReferenceNote, 400);
  }

  const updated = updateRecord('giRecords', id, patch);
  if (!updated) {
    return NextResponse.json({ error: 'GI record not found.' }, { status: 404 });
  }

  insertRecord('adminLogs', {
    id: `log_${Date.now()}`,
    adminId: auth.user.id,
    adminName: auth.user.name,
    action: 'UPDATE_GI_RECORD',
    targetType: 'giRecords',
    targetId: id,
    details: `Updated GI reference record "${updated.giName}".`,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ giRecord: updated });
}

export async function DELETE(request, { params }) {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const ok = deleteRecord('giRecords', id);
  if (!ok) {
    return NextResponse.json({ error: 'GI record not found.' }, { status: 404 });
  }

  insertRecord('adminLogs', {
    id: `log_${Date.now()}`,
    adminId: auth.user.id,
    adminName: auth.user.name,
    action: 'DELETE_GI_RECORD',
    targetType: 'giRecords',
    targetId: id,
    details: `Deleted GI reference record ${id}.`,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
