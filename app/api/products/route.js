import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { getCurrentUser, requireAuth } from '@/lib/auth/auth';
import { insertRecord, readCollection } from '@/lib/storage/jsonDb';
import { saveUploadedImage } from '@/lib/storage/fileStorage';
import { parseCsvList, sanitizeText, slugify } from '@/lib/utils/validation';

const STATE_CENTROIDS = {
  'Uttar Pradesh': [26.8467, 80.9462],
  Karnataka: [12.9716, 77.5946],
  Bihar: [25.5941, 85.1376],
  Rajasthan: [26.9124, 75.7873],
  'Jammu and Kashmir': [34.0837, 74.7973],
  'Tamil Nadu': [13.0827, 80.2707],
  Chhattisgarh: [21.2514, 81.6296],
  Telangana: [17.385, 78.4867],
  Maharashtra: [19.076, 72.8777],
  Gujarat: [23.0225, 72.5714],
  'West Bengal': [22.5726, 88.3639],
  Odisha: [20.2961, 85.8245],
  Assam: [26.1445, 91.7362],
  Kerala: [10.8505, 76.2711],
  Punjab: [31.1471, 75.3412],
};

export async function GET(request) {
  ensureDatabaseSeeded();
  const user = await getCurrentUser();
  const { searchParams } = new URL(request.url);

  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const state = (searchParams.get('state') || '').trim();
  const category = (searchParams.get('category') || '').trim();
  const giOnly = searchParams.get('giOnly') === 'true';
  const status = (searchParams.get('status') || '').trim();
  const sort = searchParams.get('sort') || 'popular';
  const mine = searchParams.get('mine') === 'true';
  const includeAll = searchParams.get('includeAll') === 'true';

  let products = readCollection('products');
  const artisans = readCollection('artisans');
  const giRecords = readCollection('giRecords');

  if (mine && user) {
    const myArtisan = artisans.find((a) => a.userId === user.id);
    products = products.filter(
      (p) => p.submittedByUserId === user.id || (myArtisan && p.artisanId === myArtisan.id)
    );
  } else if (includeAll && user?.role === 'admin') {
    // admin sees all
  } else if (status && user?.role === 'admin') {
    products = products.filter((p) => p.verificationStatus === status);
  } else {
    products = products.filter((p) => p.verificationStatus === 'verified');
  }

  if (q) {
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.materials || []).some((m) => m.toLowerCase().includes(q))
    );
  }

  if (state && state !== 'All') {
    products = products.filter((p) => p.state === state);
  }
  if (category && category !== 'All') {
    products = products.filter((p) => p.category === category);
  }
  if (giOnly) {
    products = products.filter((p) => Boolean(p.giRecordId));
  }

  if (sort === 'name') {
    products.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === 'newest') {
    products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else {
    products.sort((a, b) => (b.views || 0) - (a.views || 0));
  }

  const enriched = products.map((p) => ({
    ...p,
    artisan: artisans.find((a) => a.id === p.artisanId) || null,
    giRecord: giRecords.find((g) => g.id === p.giRecordId) || null,
  }));

  return NextResponse.json({ products: enriched });
}

export async function POST(request) {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['artisan', 'admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: 403 });
  }

  try {
    const contentType = request.headers.get('content-type') || '';
    let fields = {};
    let imageUrl = '/images/crafts/banarasi-saree.jpg';

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      for (const [k, v] of formData.entries()) {
        if (k !== 'image') fields[k] = v;
      }
      const imageFile = formData.get('image');
      if (imageFile && typeof imageFile === 'object' && imageFile.size > 0) {
        const saved = await saveUploadedImage(imageFile, 'products');
        imageUrl = saved.relativeUrl;
        insertRecord('uploadedImages', {
          id: saved.id,
          userId: auth.user.id,
          filename: saved.filename,
          originalName: saved.originalName,
          mimeType: saved.mimeType,
          sizeBytes: saved.sizeBytes,
          relativeUrl: saved.relativeUrl,
          purpose: 'product',
          createdAt: new Date().toISOString(),
        });
      } else if (fields.imageUrl) {
        imageUrl = sanitizeText(fields.imageUrl, 200);
      }
    } else {
      fields = await request.json();
      if (fields.image) imageUrl = sanitizeText(fields.image, 200);
    }

    const name = sanitizeText(fields.name, 100);
    const category = sanitizeText(fields.category, 80);
    const district = sanitizeText(fields.district, 80);
    const state = sanitizeText(fields.state, 80);
    const materials = parseCsvList(fields.materials);
    const techniques = parseCsvList(fields.techniques);
    const culturalSignificance = sanitizeText(fields.culturalSignificance, 800);

    if (!name || !category || !district || !state || materials.length === 0) {
      return NextResponse.json(
        {
          error:
            'Product name, craft category, district, state, and at least one material are required.',
        },
        { status: 400 }
      );
    }

    const artisans = readCollection('artisans');
    const ownArtisan = artisans.find((a) => a.userId === auth.user.id);
    const prodId = `prod_${crypto.randomBytes(5).toString('hex')}`;
    const baseCoords = STATE_CENTROIDS[state] || [22.9734, 78.6569];
    const now = new Date().toISOString();

    const newProduct = {
      id: prodId,
      slug: `${slugify(name)}-${prodId.slice(-4)}`,
      name,
      category,
      district,
      state,
      coordinates: [
        Number((baseCoords[0] + (Math.random() - 0.5) * 0.4).toFixed(4)),
        Number((baseCoords[1] + (Math.random() - 0.5) * 0.4).toFixed(4)),
      ],
      odopDesignated: Boolean(fields.odopDesignated === 'true' || fields.odopDesignated === true),
      odopNotes:
        sanitizeText(fields.odopNotes, 300) ||
        `Submitted ODOP craft record from ${district}, ${state}.`,
      giStatus: sanitizeText(fields.giStatus, 80) || 'Regional Heritage (Pending GI Check)',
      giRecordId: sanitizeText(fields.giRecordId, 40) || null,
      materials,
      techniques: techniques.length > 0 ? techniques : ['Traditional Handcrafted Method'],
      culturalSignificance:
        culturalSignificance ||
        `Traditional ${category} craft produced in ${district}, ${state}.`,
      visualSignature: {
        referenceColors: ['#b8922a', '#c85a3a', '#0f172a'],
        motifKeywords: parseCsvList(fields.motifKeywords || `${category}, ${district}`),
        patternType: category,
      },
      image: imageUrl,
      artisanId: ownArtisan?.id || sanitizeText(fields.artisanId, 40) || null,
      verificationStatus: auth.user.role === 'admin' ? 'verified' : 'pending',
      submittedByUserId: auth.user.id,
      views: 1,
      analysisMatchesCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    insertRecord('products', newProduct);

    if (auth.user.role === 'admin') {
      insertRecord('adminLogs', {
        id: `log_${Date.now()}`,
        adminId: auth.user.id,
        adminName: auth.user.name,
        action: 'CREATE_PRODUCT',
        targetType: 'products',
        targetId: prodId,
        details: `Added verified ODOP product "${name}" (${district}, ${state}).`,
        createdAt: now,
      });
    } else {
      insertRecord('notifications', {
        id: `notif_${Date.now()}`,
        userId: 'usr_admin_01',
        title: 'New Artisan Product Submission',
        message: `${auth.user.name} submitted "${name}" (${district}, ${state}) for review.`,
        read: false,
        createdAt: now,
      });
    }

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch (err) {
    console.error('Create product error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to save craft product.' },
      { status: 500 }
    );
  }
}
