import { notFound } from 'next/navigation';
import { ensureDatabaseSeeded } from '@/lib/services/seedService';
import { findById } from '@/lib/storage/jsonDb';
import AnalysisResultView from '@/components/analysis/AnalysisResultView';

export const dynamic = 'force-dynamic';

export default async function AnalysisResultPage({ params }) {
  ensureDatabaseSeeded();
  const { id } = await params;
  const analysis = findById('imageAnalyses', id);

  if (!analysis) {
    notFound();
  }

  return <AnalysisResultView analysis={analysis} />;
}
