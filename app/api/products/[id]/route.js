import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import {
  deleteRecord,
  insertRecord,
  readCollection,
  updateRecord,
} from '@/lib/storage/jsonDb';
import { requireAuth } from '@/lib/auth/auth';

export async function GET(request, { params }) {
  ensureDatabaseSeeded();
  const { id } = await params;
  const products = readCollection('products');
  const product = products.find((p) => p.id === id || p.slug === id);

  if (!product) {
    return NextResponse.json({ error: 'Craft product not found.' }, { status: 404 });
  }

  const artisans = readCollection('artisans');
  const giRecords = readCollection('giRecords');

  updateRecord('products', product.id, { views: (product.views || 0) + 1 });

  const similar = products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.verificationStatus === 'verified' &&
        (p.category === product.category || p.state === product.state)
    )
    .slice(0, 3);

  return NextResponse.json({
    product: {
      ...product,
      artisan: artisans.find((a) => a.id === product.artisanId) || null,
      giRecord: giRecords.find((g) => g.id === product.giRecordId) || null,
    },
    similar,
  });
}

export async function PATCH(request, { params }) {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['admin', 'artisan']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const products = readCollection('products');
  const existing = products.find((p) => p.id === id);
  if (!existing) {
    return NextResponse.json({ error: 'Craft product not found.' }, { status: 404 });
  }

  if (auth.user.role !== 'admin' && existing.submittedByUserId !== auth.user.id) {
    return NextResponse.json({ error: 'Not authorized to edit this product.' }, { status: 403 });
  }

  const body = await request.json();
  const patch = {};

  if (typeof body.name === 'string' && body.name.trim()) patch.name = body.name.trim();
  if (typeof body.district === 'string' && body.district.trim()) patch.district = body.district.trim();
  if (typeof body.state === 'string' && body.state.trim()) patch.state = body.state.trim();
  if (typeof body.category === 'string' && body.category.trim()) patch.category = body.category.trim();
  if (typeof body.odopNotes === 'string') patch.odopNotes = body.odopNotes.trim();
  if (typeof body.culturalSignificance === 'string') {
    patch.culturalSignificance = body.culturalSignificance.trim();
  }
  if (Array.isArray(body.materials)) patch.materials = body.materials;
  if (Array.isArray(body.techniques)) patch.techniques = body.techniques;

  if (auth.user.role === 'admin') {
    if (['verified', 'pending', 'flagged', 'rejected'].includes(body.verificationStatus)) {
      patch.verificationStatus = body.verificationStatus;
    }
    if (typeof body.odopDesignated === 'boolean') {
      patch.odopDesignated = body.odopDesignated;
    }
    if (body.giRecordId !== undefined) patch.giRecordId = body.giRecordId || null;
    if (typeof body.giStatus === 'string') patch.giStatus = body.giStatus;
  }

  const updated = updateRecord('products', id, patch);

  if (auth.user.role === 'admin') {
    insertRecord('adminLogs', {
      id: `log_${Date.now()}`,
      adminId: auth.user.id,
      adminName: auth.user.name,
      action: 'UPDATE_PRODUCT',
      targetType: 'products',
      targetId: id,
      details: `Updated product "${updated.name}" (status=${updated.verificationStatus}).`,
      createdAt: new Date().toISOString(),
    });
  }

  return NextResponse.json({ product: updated });
}

export async function DELETE(request, { params }) {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await params;
  const ok = deleteRecord('products', id);
  if (!ok) {
    return NextResponse.json({ error: 'Craft product not found.' }, { status: 404 });
  }

  insertRecord('adminLogs', {
    id: `log_${Date.now()}`,
    adminId: auth.user.id,
    adminName: auth.user.name,
    action: 'DELETE_PRODUCT',
    targetType: 'products',
    targetId: id,
    details: `Deleted product record ${id}.`,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
