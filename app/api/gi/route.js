import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { insertRecord, readCollection } from '@/lib/storage/jsonDb';
import { requireAuth } from '@/lib/auth/auth';
import { sanitizeText } from '@/lib/utils/validation';

export async function GET() {
  ensureDatabaseSeeded();
  const giRecords = readCollection('giRecords');
  return NextResponse.json({ giRecords });
}

export async function POST(request) {
  ensureDatabaseSeeded();
  const auth = await requireAuth(['admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const giName = sanitizeText(body.giName, 120);
  const giClass = sanitizeText(body.giClass, 80);
  const region = sanitizeText(body.region, 140);
  const giTagStatus = sanitizeText(body.giTagStatus, 80) || 'GI-Recognized Craft (Sample Reference)';
  const registryReferenceNote = sanitizeText(body.registryReferenceNote, 400);

  if (!giName || !region) {
    return NextResponse.json(
      { error: 'GI Name and associated region are required.' },
      { status: 400 }
    );
  }

  const newRecord = {
    id: `gi_${crypto.randomBytes(4).toString('hex')}`,
    giName,
    giClass: giClass || 'Handicrafts',
    region,
    giTagStatus,
    registryReferenceNote:
      registryReferenceNote ||
      'Reference record added by administrator. Verify active registration status on the IP India GI Registry.',
    officialRegistryUrl: 'https://search.ipindia.gov.in/GIRPublic/',
    verificationDisclaimer:
      'Reference metadata only. Confirm active registration directly with IP India GI Registry.',
    verifiedByAdmin: true,
    updatedAt: new Date().toISOString(),
  };

  insertRecord('giRecords', newRecord);
  insertRecord('adminLogs', {
    id: `log_${Date.now()}`,
    adminId: auth.user.id,
    adminName: auth.user.name,
    action: 'CREATE_GI_RECORD',
    targetType: 'giRecords',
    targetId: newRecord.id,
    details: `Created GI reference record "${giName}".`,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ giRecord: newRecord }, { status: 201 });
}
