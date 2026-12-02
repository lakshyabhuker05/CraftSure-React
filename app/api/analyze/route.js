import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { getCurrentUser } from '@/lib/auth/auth';
import { insertRecord, readCollection, updateRecord } from '@/lib/storage/jsonDb';
import { saveUploadedImage } from '@/lib/storage/fileStorage';
import { analyzeHandicraftImage } from '@/lib/ai/visionEngine';
import { sanitizeText } from '@/lib/utils/validation';

export async function POST(request) {
  try {
    ensureDatabaseSeeded();
    const user = await getCurrentUser();
    const formData = await request.formData();

    const imageFile = formData.get('image');
    const categoryHint = sanitizeText(formData.get('categoryHint') || '', 80);
    const stateHint = sanitizeText(formData.get('stateHint') || '', 80);
    const notesHint = sanitizeText(formData.get('notesHint') || '', 300);

    if (!imageFile) {
      return NextResponse.json(
        { error: 'Please upload a handicraft image (JPG, JPEG, PNG, or WebP).' },
        { status: 400 }
      );
    }

    let savedImage;
    try {
      savedImage = await saveUploadedImage(imageFile, 'analyses');
    } catch (uploadErr) {
      return NextResponse.json({ error: uploadErr.message }, { status: 400 });
    }

    const products = readCollection('products');
    const giRecords = readCollection('giRecords');
    const odopRecords = readCollection('odopRecords');

    const analysisOutput = await analyzeHandicraftImage(savedImage.buffer, {
      products,
      giRecords,
      odopRecords,
      userHints: { categoryHint, stateHint, notesHint },
    });

    const now = new Date().toISOString();
    const analysisId = `ANL-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    insertRecord('uploadedImages', {
      id: savedImage.id,
      userId: user?.id || null,
      filename: savedImage.filename,
      originalName: savedImage.originalName,
      mimeType: savedImage.mimeType,
      sizeBytes: savedImage.sizeBytes,
      relativeUrl: savedImage.relativeUrl,
      purpose: 'analysis',
      createdAt: now,
    });

    const analysisRecord = {
      id: analysisId,
      userId: user?.id || null,
      uploadedByName: user?.name || 'Guest Researcher',
      imageUrl: savedImage.relativeUrl,
      originalFileName: savedImage.originalName,
      userHints: { categoryHint, stateHint, notesHint },
      ...analysisOutput,
      reviewedByAdmin: false,
      flaggedForReview: analysisOutput.resultStatus !== 'Strong visual match',
      createdAt: now,
    };

    insertRecord('imageAnalyses', analysisRecord);

    insertRecord('verificationHistory', {
      id: `ver_${analysisId}`,
      analysisId,
      userId: user?.id || null,
      craftName: analysisRecord.possibleCraftName,
      category: analysisRecord.predictedCategory,
      district: analysisRecord.possibleDistrict,
      state: analysisRecord.possibleState,
      similarityScore: analysisRecord.visualSimilarityScore,
      resultStatus: analysisRecord.resultStatus,
      flaggedForReview: analysisRecord.flaggedForReview,
      createdAt: now,
    });

    // Update top matched reference product match counter
    const topRef = analysisRecord.matchingReferences?.[0];
    if (topRef && analysisRecord.resultStatus !== 'Insufficient evidence') {
      const targetProd = products.find((p) => p.id === topRef.productId);
      if (targetProd) {
        updateRecord('products', targetProd.id, {
          analysisMatchesCount: (targetProd.analysisMatchesCount || 0) + 1,
        });
      }
    }

    return NextResponse.json({ analysis: analysisRecord }, { status: 201 });
  } catch (err) {
    console.error('Image analysis error:', err);
    return NextResponse.json(
      { error: 'Unable to analyze the image right now. Please try another photo.' },
      { status: 500 }
    );
  }
}
