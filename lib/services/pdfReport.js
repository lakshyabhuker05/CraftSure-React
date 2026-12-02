'use client';

import { jsPDF } from 'jspdf';

async function loadImageAsJpegDataUrl(imageUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.86),
          width: w,
          height: h,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}

/**
 * Generates and downloads an explainable PDF report for a CraftSure AI analysis.
 */
export async function downloadAnalysisPdfReport(analysis) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;
  let y = 42;

  const ensureSpace = (needed = 40) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 44;
    }
  };

  // Top Header Banner
  doc.setFillColor(15, 23, 42); // deep navy
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setFillColor(212, 175, 55); // muted gold stripe
  doc.rect(0, 84, pageWidth, 4, 'F');

  doc.setTextColor(253, 251, 247);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('CraftSure AI  |  ODOP Craft Visual Analysis Report', margin, 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(235, 210, 154);
  doc.text(
    `Analysis ID: ${analysis.id}   •   Generated: ${new Date(
      analysis.createdAt || Date.now()
    ).toLocaleString('en-IN')}`,
    margin,
    58
  );

  y = 108;

  // Indicative Disclaimer Banner
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(217, 119, 6);
  doc.roundedRect(margin, y, contentWidth, 46, 6, 6, 'FD');
  doc.setTextColor(120, 53, 15);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('IMPORTANT NOTICE — INDICATIVE VISUAL ANALYSIS ONLY', margin + 12, y + 17);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const disclaimerLines = doc.splitTextToSize(
    'This AI report measures visual feature similarity against sample reference records. It is NOT an official authenticity certificate, Silk/Handloom Mark, or Geographical Indication (GI) registration proof.',
    contentWidth - 24
  );
  doc.text(disclaimerLines, margin + 12, y + 30);
  y += 62;

  // Summary + Uploaded Image side-by-side
  const imgResult = analysis.imageUrl
    ? await loadImageAsJpegDataUrl(analysis.imageUrl)
    : null;

  const summaryStartY = y;
  const imgBoxW = 165;
  const imgBoxH = 128;

  if (imgResult) {
    doc.setDrawColor(226, 213, 190);
    doc.setFillColor(248, 244, 236);
    doc.roundedRect(margin, summaryStartY, imgBoxW, imgBoxH, 6, 6, 'FD');
    const ratio = Math.min((imgBoxW - 8) / imgResult.width, (imgBoxH - 8) / imgResult.height);
    const drawW = imgResult.width * ratio;
    const drawH = imgResult.height * ratio;
    doc.addImage(
      imgResult.dataUrl,
      'JPEG',
      margin + (imgBoxW - drawW) / 2,
      summaryStartY + (imgBoxH - drawH) / 2,
      drawW,
      drawH
    );
  }

  const infoX = imgResult ? margin + imgBoxW + 18 : margin;
  const infoW = imgResult ? contentWidth - imgBoxW - 18 : contentWidth;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(analysis.possibleCraftName || 'Unclassified Craft', infoX, summaryStartY + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const metaRows = [
    ['Predicted Category:', analysis.predictedCategory || 'Uncertain'],
    ['Possible Origin:', `${analysis.possibleDistrict || 'Undetermined'}, ${analysis.possibleState || 'Undetermined'}`],
    ['Result Status:', analysis.resultStatus || 'Insufficient evidence'],
    ['Visual Similarity Score:', `${analysis.visualSimilarityScore ?? 0}%`],
    ['Confidence Level:', analysis.confidenceLevel || 'Low'],
  ];

  let rowY = summaryStartY + 34;
  for (const [label, val] of metaRows) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(label, infoX, rowY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(String(val), infoX + 130, rowY);
    rowY += 18;
  }

  y = Math.max(summaryStartY + imgBoxH + 18, rowY + 14);

  const addSection = (title, items) => {
    if (!items || items.length === 0) return;
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(212, 175, 55);
    doc.line(margin, y, margin + contentWidth, y);
    y += 14;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    for (const item of items) {
      const lines = doc.splitTextToSize(`• ${item}`, contentWidth - 8);
      ensureSpace(lines.length * 13 + 6);
      doc.text(lines, margin + 4, y);
      y += lines.length * 13 + 4;
    }
    y += 8;
  };

  addSection('Pattern & Motif Observations', analysis.patternObservations);
  addSection('Material & Surface Indicators', analysis.materialIndicators);
  addSection('Traditional Technique Indicators', analysis.techniqueIndicators);

  if (analysis.matchingReferences?.length) {
    ensureSpace(70);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Top Matching ODOP Reference Records', margin, y);
    y += 6;
    doc.setDrawColor(212, 175, 55);
    doc.line(margin, y, margin + contentWidth, y);
    y += 16;

    doc.setFontSize(9);
    for (const ref of analysis.matchingReferences.slice(0, 3)) {
      ensureSpace(22);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`${ref.name} (${ref.district}, ${ref.state})`, margin + 4, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(13, 148, 136);
      doc.text(`${ref.similarityScore}% Visual Similarity`, margin + contentWidth - 115, y);
      y += 16;
    }
    y += 8;
  }

  if (analysis.giInformation) {
    addSection('Relevant GI Reference Information (Sample Dataset)', [
      `GI Reference Name: ${analysis.giInformation.giName} (${analysis.giInformation.giClass})`,
      `Associated Region: ${analysis.giInformation.region}`,
      `Status Note: ${analysis.giInformation.giTagStatus}`,
      `Registry Note: ${analysis.giInformation.registryReferenceNote}`,
    ]);
  }

  addSection('Verification Limitations & Methodology Scope', analysis.verificationLimitations);

  // Footer
  ensureSpace(30);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'CraftSure AI – ODOP Handicraft Authenticity Assistant  |  Educational & Visual Discovery Platform',
    margin,
    pageHeight - 24
  );

  doc.save(`CraftSure-Report-${analysis.id}.pdf`);
}
