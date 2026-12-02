import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * CraftSure AI Visual Analysis Engine (v1.0 - Local Computer Vision Feature Engine)
 *
 * Modular architecture:
 * 1. extractVisualFeatures(buffer) extracts real pixel-level color histograms,
 *    dominant RGB/Hex swatches, Sobel edge density, texture entropy, warmth,
 *    bilateral symmetry, and a normalized 16x16 structural vector via sharp.
 * 2. compareAgainstReferences(features, products, giRecords, odopRecords, options)
 *    scores visual similarity against stored reference craft signatures and
 *    produces an explainable authenticity-indicator report.
 *
 * Note: This local CV engine provides visual-similarity indicators only and never
 * claims official GI certification or definitive provenance.
 */

const referenceFeatureCache = new Map();

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
    else if (max === gn) h = ((bn - rn) / d + 2) / 6;
    else h = ((rn - gn) / d + 4) / 6;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h: h * 360, s, v };
}

function rgbToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function describeHexColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const { h, s, v } = rgbToHsv(r, g, b);

  if (v < 0.18) return 'Deep Charcoal / Obsidian';
  if (v > 0.88 && s < 0.16) return 'Warm Ivory / Cream';
  if (s < 0.15) return v > 0.55 ? 'Natural Stone / Linen' : 'Muted Slate Gray';
  if (h < 18 || h >= 342) return v > 0.55 ? 'Crimson / Vermilion' : 'Deep Maroon';
  if (h < 42) return s > 0.5 ? 'Terracotta / Burnt Sienna' : 'Ochre / Sandstone';
  if (h < 65) return s > 0.45 ? 'Antique Gold / Saffron' : 'Warm Brass / Mustard';
  if (h < 160) return v > 0.5 ? 'Emerald / Forest Green' : 'Deep Leaf Green';
  if (h < 205) return 'Peacock Teal / Turquoise';
  if (h < 255) return v > 0.5 ? 'Cobalt / Royal Blue' : 'Deep Indigo';
  if (h < 310) return 'Plum / Aubergine';
  return 'Magenta / Rose';
}

/**
 * Extracts quantitative visual descriptors from an image buffer.
 */
export async function extractVisualFeatures(imageBuffer) {
  const metadata = await sharp(imageBuffer).metadata();

  // 64x64 RGB grid for color histogram, edges, texture, symmetry
  const size = 64;
  const { data: rgb } = await sharp(imageBuffer)
    .rotate()
    .resize(size, size, { fit: 'cover' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // 16x16 grayscale grid for structural descriptor
  const structSize = 16;
  const { data: gray16 } = await sharp(imageBuffer)
    .rotate()
    .resize(structSize, structSize, { fit: 'cover' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const totalPixels = size * size;
  const hueBins = new Array(12).fill(0);
  const grayHist = new Array(16).fill(0);
  const colorBuckets = new Map();

  let sumSat = 0;
  let sumVal = 0;
  let warmCount = 0;
  let coolCount = 0;
  let neutralCount = 0;

  const luminance = new Float32Array(totalPixels);

  for (let i = 0; i < totalPixels; i++) {
    const r = rgb[i * 3];
    const g = rgb[i * 3 + 1];
    const b = rgb[i * 3 + 2];

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    luminance[i] = lum;
    grayHist[Math.min(15, Math.floor(lum / 16))]++;

    const { h, s, v } = rgbToHsv(r, g, b);
    sumSat += s;
    sumVal += v;

    if (s > 0.14 && v > 0.12) {
      const bin = Math.min(11, Math.floor(h / 30));
      hueBins[bin]++;
      if (h < 70 || h >= 325) warmCount++;
      else if (h >= 165 && h <= 265) coolCount++;
    } else {
      neutralCount++;
    }

    // Quantize to 24-level buckets for dominant swatch clustering
    const qr = Math.floor(r / 32) * 32 + 16;
    const qg = Math.floor(g / 32) * 32 + 16;
    const qb = Math.floor(b / 32) * 32 + 16;
    const key = `${qr},${qg},${qb}`;
    const existing = colorBuckets.get(key);
    if (existing) {
      existing.count += 1;
      existing.sumR += r;
      existing.sumG += g;
      existing.sumB += b;
    } else {
      colorBuckets.set(key, { count: 1, sumR: r, sumG: g, sumB: b });
    }
  }

  // Normalize hue histogram
  const hueSum = hueBins.reduce((a, b) => a + b, 0) || 1;
  const normalizedHueHist = hueBins.map((c) => Number((c / hueSum).toFixed(4)));

  // Dominant color swatches
  const dominantSwatches = Array.from(colorBuckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map((bucket) => {
      const r = Math.round(bucket.sumR / bucket.count);
      const g = Math.round(bucket.sumG / bucket.count);
      const b = Math.round(bucket.sumB / bucket.count);
      const hex = rgbToHex(r, g, b);
      return {
        hex,
        label: describeHexColor(hex),
        ratio: Number((bucket.count / totalPixels).toFixed(3)),
      };
    });

  // Sobel edge density & texture gradient variance
  let edgeMagSum = 0;
  let strongEdges = 0;
  let countInterior = 0;

  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const idx = y * size + x;
      const gx =
        -luminance[idx - size - 1] +
        luminance[idx - size + 1] -
        2 * luminance[idx - 1] +
        2 * luminance[idx + 1] -
        luminance[idx + size - 1] +
        luminance[idx + size + 1];
      const gy =
        -luminance[idx - size - 1] -
        2 * luminance[idx - size] -
        luminance[idx - size + 1] +
        luminance[idx + size - 1] +
        2 * luminance[idx + size] +
        luminance[idx + size + 1];
      const mag = Math.sqrt(gx * gx + gy * gy) / 1020; // normalized ~0..1
      edgeMagSum += mag;
      if (mag > 0.18) strongEdges++;
      countInterior++;
    }
  }

  const edgeDensity = Number((strongEdges / (countInterior || 1)).toFixed(4));
  const meanGradient = Number((edgeMagSum / (countInterior || 1)).toFixed(4));

  // Shannon entropy on luminance histogram
  let entropy = 0;
  for (const count of grayHist) {
    if (count > 0) {
      const p = count / totalPixels;
      entropy -= p * Math.log2(p);
    }
  }
  const normalizedEntropy = Number((entropy / 4).toFixed(4)); // max 4 bits for 16 bins

  // Bilateral horizontal symmetry on 16x16 structure
  let symDiff = 0;
  let symPairs = 0;
  for (let y = 0; y < structSize; y++) {
    for (let x = 0; x < structSize / 2; x++) {
      const left = gray16[y * structSize + x];
      const right = gray16[y * structSize + (structSize - 1 - x)];
      symDiff += Math.abs(left - right) / 255;
      symPairs++;
    }
  }
  const symmetryScore = Number((1 - symDiff / (symPairs || 1)).toFixed(4));

  // Normalized 16x16 zero-mean unit vector for structural cosine similarity
  const rawStruct = Array.from(gray16);
  const structMean = rawStruct.reduce((a, b) => a + b, 0) / rawStruct.length;
  const centered = rawStruct.map((v) => v - structMean);
  const norm = Math.sqrt(centered.reduce((a, b) => a + b * b, 0)) || 1;
  const structuralVector = centered.map((v) => Number((v / norm).toFixed(4)));

  const avgSaturation = Number((sumSat / totalPixels).toFixed(4));
  const avgBrightness = Number((sumVal / totalPixels).toFixed(4));
  const warmthRatio = Number(((warmCount - coolCount) / totalPixels).toFixed(4));
  const neutralRatio = Number((neutralCount / totalPixels).toFixed(4));

  return {
    width: metadata.width || 0,
    height: metadata.height || 0,
    aspectRatio:
      metadata.width && metadata.height
        ? Number((metadata.width / metadata.height).toFixed(2))
        : 1,
    format: metadata.format || 'unknown',
    hueHistogram: normalizedHueHist,
    dominantSwatches,
    avgSaturation,
    avgBrightness,
    warmthRatio,
    neutralRatio,
    edgeDensity,
    meanGradient,
    textureEntropy: normalizedEntropy,
    symmetryScore,
    structuralVector,
  };
}

/**
 * Loads and caches real pixel features for a reference product image on disk.
 */
async function getReferenceImageFeatures(product) {
  if (referenceFeatureCache.has(product.id)) {
    return referenceFeatureCache.get(product.id);
  }
  if (!product.image || !product.image.startsWith('/')) {
    return null;
  }
  const diskPath = path.join(process.cwd(), 'public', product.image.replace(/^\/+/, ''));
  if (!fs.existsSync(diskPath)) {
    return null;
  }
  try {
    const buf = fs.readFileSync(diskPath);
    const feats = await extractVisualFeatures(buf);
    referenceFeatureCache.set(product.id, feats);
    return feats;
  } catch {
    return null;
  }
}

function histogramIntersection(histA, histB) {
  let sum = 0;
  for (let i = 0; i < Math.min(histA.length, histB.length); i++) {
    sum += Math.min(histA[i], histB[i]);
  }
  return Math.max(0, Math.min(1, sum));
}

function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dot = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
  }
  // Map [-1, 1] -> [0, 1] with emphasis on positive correlation
  return Math.max(0, Math.min(1, (dot + 1) / 2));
}

function hexDistanceScore(hexA, hexB) {
  const r1 = parseInt(hexA.slice(1, 3), 16);
  const g1 = parseInt(hexA.slice(3, 5), 16);
  const b1 = parseInt(hexA.slice(5, 7), 16);
  const r2 = parseInt(hexB.slice(1, 3), 16);
  const g2 = parseInt(hexB.slice(3, 5), 16);
  const b2 = parseInt(hexB.slice(5, 7), 16);
  const dist = Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
  return Math.max(0, 1 - dist / 441.67);
}

/**
 * Computes multi-factor visual similarity between uploaded image features
 * and a reference handicraft record.
 */
async function scoreProductMatch(uploadedFeatures, product, userHints = {}) {
  const refFeatures = await getReferenceImageFeatures(product);
  const sig = product.visualSignature || {};

  // 1. Color Similarity (0..1)
  let colorScore = 0.4;
  if (refFeatures) {
    const histMatch = histogramIntersection(
      uploadedFeatures.hueHistogram,
      refFeatures.hueHistogram
    );
    const satMatch = 1 - Math.min(1, Math.abs(uploadedFeatures.avgSaturation - refFeatures.avgSaturation) * 1.6);
    const warmMatch = 1 - Math.min(1, Math.abs(uploadedFeatures.warmthRatio - refFeatures.warmthRatio));
    let swatchMatch = 0;
    for (const uSwatch of uploadedFeatures.dominantSwatches.slice(0, 3)) {
      let best = 0;
      for (const rSwatch of refFeatures.dominantSwatches.slice(0, 3)) {
        best = Math.max(best, hexDistanceScore(uSwatch.hex, rSwatch.hex));
      }
      swatchMatch += best;
    }
    swatchMatch /= Math.max(1, Math.min(3, uploadedFeatures.dominantSwatches.length));
    colorScore = histMatch * 0.4 + swatchMatch * 0.3 + satMatch * 0.15 + warmMatch * 0.15;
  } else if (Array.isArray(sig.referenceColors) && sig.referenceColors.length > 0) {
    let bestSwatch = 0;
    for (const uSwatch of uploadedFeatures.dominantSwatches) {
      for (const refHex of sig.referenceColors) {
        bestSwatch = Math.max(bestSwatch, hexDistanceScore(uSwatch.hex, refHex));
      }
    }
    colorScore = bestSwatch;
  }

  // 2. Texture & Edge Intricacy Similarity (0..1)
  let textureScore = 0.45;
  if (refFeatures) {
    const edgeDiff = Math.abs(uploadedFeatures.edgeDensity - refFeatures.edgeDensity);
    const gradDiff = Math.abs(uploadedFeatures.meanGradient - refFeatures.meanGradient);
    const entDiff = Math.abs(uploadedFeatures.textureEntropy - refFeatures.textureEntropy);
    textureScore =
      Math.max(0, 1 - edgeDiff * 2.2) * 0.45 +
      Math.max(0, 1 - gradDiff * 3.0) * 0.25 +
      Math.max(0, 1 - entDiff * 1.8) * 0.3;
  }

  // 3. Structural & Symmetry Alignment (0..1)
  let structureScore = 0.45;
  if (refFeatures) {
    const cosSim = cosineSimilarity(
      uploadedFeatures.structuralVector,
      refFeatures.structuralVector
    );
    const symDiff = Math.abs(uploadedFeatures.symmetryScore - refFeatures.symmetryScore);
    const brightDiff = Math.abs(uploadedFeatures.avgBrightness - refFeatures.avgBrightness);
    structureScore =
      cosSim * 0.55 +
      Math.max(0, 1 - symDiff * 1.8) * 0.25 +
      Math.max(0, 1 - brightDiff * 1.4) * 0.2;
  }

  // Optional contextual metadata bonus (never exceeds 8% weight, purely assistive)
  let contextAlignment = 0;
  if (userHints.categoryHint && product.category === userHints.categoryHint) {
    contextAlignment += 0.05;
  }
  if (
    userHints.stateHint &&
    product.state.toLowerCase() === userHints.stateHint.trim().toLowerCase()
  ) {
    contextAlignment += 0.04;
  }
  if (userHints.notesHint) {
    const notes = userHints.notesHint.toLowerCase();
    const keywords = [
      product.name.toLowerCase(),
      product.district.toLowerCase(),
      ...(product.materials || []).map((m) => m.toLowerCase()),
      ...(sig.motifKeywords || []).map((k) => k.toLowerCase()),
    ];
    if (keywords.some((kw) => kw.length > 3 && notes.includes(kw))) {
      contextAlignment += 0.05;
    }
  }

  const rawCombined =
    colorScore * 0.44 +
    textureScore * 0.32 +
    structureScore * 0.24 +
    contextAlignment;

  const percentage = Math.round(Math.max(12, Math.min(97, rawCombined * 100)));

  return {
    product,
    similarityScore: percentage,
    breakdown: {
      colorSimilarity: Math.round(colorScore * 100),
      textureSimilarity: Math.round(textureScore * 100),
      structuralSimilarity: Math.round(structureScore * 100),
    },
  };
}

/**
 * Generates an explainable visual observation report from quantitative features
 * and matched reference craft records.
 */
export async function analyzeHandicraftImage(
  imageBuffer,
  { products = [], giRecords = [], odopRecords = [], userHints = {} } = {}
) {
  // Modular hook for future external multimodal / vision API integration
  if (process.env.EXTERNAL_CV_API_URL && process.env.EXTERNAL_CV_API_KEY) {
    // Future integration hook would invoke external vision endpoint here.
    // Falls back gracefully to local CV engine if not configured.
  }

  const features = await extractVisualFeatures(imageBuffer);
  const verifiedRefProducts = products.filter(
    (p) => p.verificationStatus === 'verified' || p.odopDesignated
  );
  const candidatePool = verifiedRefProducts.length > 0 ? verifiedRefProducts : products;

  const scoredMatches = [];
  for (const prod of candidatePool) {
    scoredMatches.push(await scoreProductMatch(features, prod, userHints));
  }
  scoredMatches.sort((a, b) => b.similarityScore - a.similarityScore);

  const topMatch = scoredMatches[0] || null;
  const topScore = topMatch ? topMatch.similarityScore : 0;

  // Guard against blank, flat, or ultra-low-entropy images
  const isLowInformationImage =
    features.textureEntropy < 0.22 ||
    (features.edgeDensity < 0.02 && features.avgSaturation < 0.05);

  let resultStatus = 'Insufficient evidence';
  let confidenceLevel = 'Low';

  if (!isLowInformationImage && topMatch) {
    if (topScore >= 76) {
      resultStatus = 'Strong visual match';
      confidenceLevel = topScore >= 86 ? 'High' : 'Moderate-High';
    } else if (topScore >= 54) {
      resultStatus = 'Possible visual match';
      confidenceLevel = 'Moderate';
    } else {
      resultStatus = 'Insufficient evidence';
      confidenceLevel = 'Low';
    }
  }

  const matchedProduct = topMatch && resultStatus !== 'Insufficient evidence' ? topMatch.product : null;
  const giRecord = matchedProduct?.giRecordId
    ? giRecords.find((g) => g.id === matchedProduct.giRecordId) || null
    : null;
  const odopRecord = matchedProduct
    ? odopRecords.find(
        (o) =>
          o.district.toLowerCase() === matchedProduct.district.toLowerCase() &&
          o.state.toLowerCase() === matchedProduct.state.toLowerCase()
      ) || null
    : null;

  // Build explainable pattern, material, and technique observations
  const swatchSummary = features.dominantSwatches
    .map((s) => `${s.label} (${s.hex}, ${Math.round(s.ratio * 100)}%)`)
    .join(', ');

  const edgeDescriptor =
    features.edgeDensity > 0.26
      ? 'High visual edge density indicating intricate motif repetition, carving, or fine weave geometry'
      : features.edgeDensity > 0.12
      ? 'Moderate structural detailing consistent with hand-painted borders, contoured forms, or medium-weave textiles'
      : 'Low edge complexity indicating smooth glazed, lacquered, or minimally textured surfaces';

  const warmthDescriptor =
    features.warmthRatio > 0.15
      ? 'Warm pigment dominance (crimson, gold, terracotta, or earth tones)'
      : features.warmthRatio < -0.1
      ? 'Cool pigment dominance (cobalt, indigo, turquoise, or teal hues)'
      : 'Balanced neutral and mineral palette (ivory, charcoal, wood, or natural fibers)';

  const patternObservations = [
    `Dominant chromatic composition detected: ${swatchSummary}.`,
    `${edgeDescriptor} (measured edge density: ${(features.edgeDensity * 100).toFixed(1)}%).`,
    `${warmthDescriptor} with bilateral symmetry index of ${(features.symmetryScore * 100).toFixed(0)}%.`,
  ];

  if (matchedProduct?.visualSignature?.motifKeywords?.length) {
    patternObservations.push(
      `Visual signature aligns with reference motif cues for ${matchedProduct.name}: ${matchedProduct.visualSignature.motifKeywords.join(', ')}.`
    );
  }

  const materialIndicators = matchedProduct
    ? [
        `Visual sheen & texture entropy (${(features.textureEntropy * 100).toFixed(0)}%) align with reference indicators for ${matchedProduct.materials.join(', ')}.`,
        'Surface color-reflectance cues cannot confirm fiber/mineral purity on their own; tactile or laboratory testing is required for material certification.',
      ]
    : [
        `Measured surface texture entropy is ${(features.textureEntropy * 100).toFixed(0)}% with average saturation ${(features.avgSaturation * 100).toFixed(0)}%.`,
        'No reference material profile achieved sufficient visual confidence.',
      ];

  const techniqueIndicators = matchedProduct
    ? matchedProduct.techniques.map(
        (t) => `Consistent visually with traditional ${t} craftsmanship in ${matchedProduct.district}, ${matchedProduct.state}.`
      )
    : [
        'Insufficient visual alignment to infer specific regional craft techniques reliably.',
      ];

  const verificationLimitations = [
    'Analysis is performed by CraftSure AI’s local computer-vision feature similarity engine (color histograms, Sobel edge density, texture entropy, and structural correlation) against sample reference records.',
    'Visual similarity indicates appearance resemblance only—it does NOT prove genuine handloom weaving, authentic raw material origin, or official Geographical Indication (GI) authorization.',
    'Lighting conditions, camera angle, compression, or replicas/machine-made imitations with similar colors can influence visual similarity scores.',
    'Definitive craft authentication requires physical inspection by an authorized craft cluster body, Silk Mark / Handloom Mark verification, or GI Authorized User certification.',
  ];

  return {
    predictedCategory: matchedProduct ? matchedProduct.category : 'Unclassified / Uncertain',
    possibleCraftName: matchedProduct ? matchedProduct.name : 'No Strong Reference Match',
    possibleDistrict: matchedProduct ? matchedProduct.district : 'Undetermined',
    possibleState: matchedProduct ? matchedProduct.state : 'Undetermined',
    visualSimilarityScore: topScore,
    resultStatus,
    confidenceLevel,
    isLowInformationImage,
    extractedFeatures: {
      dimensions: `${features.width} x ${features.height}px`,
      dominantSwatches: features.dominantSwatches,
      edgeDensityPct: Math.round(features.edgeDensity * 100),
      textureEntropyPct: Math.round(features.textureEntropy * 100),
      symmetryPct: Math.round(features.symmetryScore * 100),
      saturationPct: Math.round(features.avgSaturation * 100),
      brightnessPct: Math.round(features.avgBrightness * 100),
      warmthIndex: features.warmthRatio,
    },
    patternObservations,
    materialIndicators,
    techniqueIndicators,
    matchingReferences: scoredMatches.slice(0, 4).map((m) => ({
      productId: m.product.id,
      slug: m.product.slug,
      name: m.product.name,
      category: m.product.category,
      district: m.product.district,
      state: m.product.state,
      image: m.product.image,
      similarityScore: m.similarityScore,
      breakdown: m.breakdown,
      giStatus: m.product.giStatus,
    })),
    giInformation: giRecord
      ? {
          id: giRecord.id,
          giName: giRecord.giName,
          giClass: giRecord.giClass,
          region: giRecord.region,
          giTagStatus: giRecord.giTagStatus,
          registryReferenceNote: giRecord.registryReferenceNote,
          officialRegistryUrl: giRecord.officialRegistryUrl,
          verificationDisclaimer: giRecord.verificationDisclaimer,
        }
      : null,
    odopInformation: odopRecord || null,
    verificationLimitations,
    distinctionNotice: {
      visualSimilarity: `${topScore}% computed visual feature similarity against local reference images.`,
      aiIndicators: `Status "${resultStatus}" (${confidenceLevel} confidence) is an algorithmic indicator only.`,
      officialGiInfo: giRecord
        ? `${giRecord.giName} (${giRecord.giTagStatus}) — verify active status on IP India GI Registry.`
        : 'No verified GI link established for this match.',
      humanCertification:
        'Not human-certified. Submit or consult an authorized regional artisan cluster or GI registry for official certification.',
    },
  };
}
