import { readCollection } from '@/lib/storage/jsonDb';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';

/**
 * Computes real-time platform analytics strictly from persisted JSON records.
 */
export function computePlatformAnalytics() {
  ensureDatabaseSeeded();

  const users = readCollection('users');
  const artisans = readCollection('artisans');
  const products = readCollection('products');
  const giRecords = readCollection('giRecords');
  const analyses = readCollection('imageAnalyses');
  const odopRecords = readCollection('odopRecords');
  const adminLogs = readCollection('adminLogs');

  const verifiedProducts = products.filter((p) => p.verificationStatus === 'verified');
  const pendingProducts = products.filter((p) => p.verificationStatus === 'pending');
  const flaggedProducts = products.filter((p) => p.verificationStatus === 'flagged');

  const strongMatches = analyses.filter((a) => a.resultStatus === 'Strong visual match').length;
  const possibleMatches = analyses.filter((a) => a.resultStatus === 'Possible visual match').length;
  const insufficientEvidence = analyses.filter(
    (a) => a.resultStatus === 'Insufficient evidence'
  ).length;
  const flaggedAnalyses = analyses.filter((a) => a.flaggedForReview).length;

  // Most analyzed craft categories
  const categoryMap = new Map();
  for (const a of analyses) {
    const cat = a.predictedCategory || 'Unclassified / Uncertain';
    categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
  }
  const categoryDistribution = Array.from(categoryMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  // Region-wise craft distribution (from products)
  const stateMap = new Map();
  for (const p of products) {
    const st = p.state || 'Other';
    stateMap.set(st, (stateMap.get(st) || 0) + 1);
  }
  const regionDistribution = Array.from(stateMap.entries())
    .map(([state, crafts]) => ({ state, crafts }))
    .sort((a, b) => b.crafts - a.crafts);

  // Monthly analysis trends (grouped by YYYY-MM from actual createdAt timestamps)
  const monthMap = new Map();
  for (const a of analyses) {
    const dt = new Date(a.createdAt || Date.now());
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const label = dt.toLocaleString('en-IN', { month: 'short', year: '2-digit' });
    const entry = monthMap.get(key) || {
      key,
      month: label,
      total: 0,
      strong: 0,
      possible: 0,
      insufficient: 0,
    };
    entry.total += 1;
    if (a.resultStatus === 'Strong visual match') entry.strong += 1;
    else if (a.resultStatus === 'Possible visual match') entry.possible += 1;
    else entry.insufficient += 1;
    monthMap.set(key, entry);
  }
  const monthlyTrends = Array.from(monthMap.values()).sort((a, b) =>
    a.key.localeCompare(b.key)
  );

  // Artisan product submissions breakdown
  const submissionStatus = [
    { status: 'Verified', count: verifiedProducts.length },
    { status: 'Pending Review', count: pendingProducts.length },
    { status: 'Flagged', count: flaggedProducts.length },
  ];

  // Match outcome distribution
  const matchOutcomes = [
    { name: 'Strong visual match', value: strongMatches, color: '#0d9488' },
    { name: 'Possible visual match', value: possibleMatches, color: '#d4af37' },
    { name: 'Insufficient evidence', value: insufficientEvidence, color: '#c85a3a' },
  ];

  return {
    summary: {
      totalAnalyses: analyses.length,
      referenceProducts: verifiedProducts.length,
      totalProducts: products.length,
      pendingSubmissions: pendingProducts.length,
      registeredArtisans: artisans.length,
      registeredUsers: users.length,
      giReferenceCount: giRecords.length,
      odopDistrictsCount: new Set(odopRecords.map((o) => `${o.district}-${o.state}`)).size,
      strongMatches,
      possibleMatches,
      insufficientEvidence,
      flaggedAnalyses,
    },
    categoryDistribution,
    regionDistribution,
    monthlyTrends,
    submissionStatus,
    matchOutcomes,
    recentLogs: adminLogs.slice(0, 8),
  };
}
