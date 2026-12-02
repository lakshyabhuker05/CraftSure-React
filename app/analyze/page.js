import { ShieldAlert, Sparkles } from 'lucide-react';
import ImageAnalyzerWidget from '@/components/analysis/ImageAnalyzerWidget';

export default function AnalyzePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-1 text-xs font-semibold text-gold-300">
          <Sparkles className="h-3.5 w-3.5" />
          CraftSure Local Vision Engine
        </span>
        <h1 className="font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
          AI Handicraft Visual Analysis
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-navy-700/80">
          Upload a clear photograph of an Indian handicraft item. CraftSure AI extracts
          color histograms, dominant pigment swatches, edge intricacy, texture entropy,
          and structural layout to surface matching ODOP and GI reference records.
        </p>
      </div>

      <ImageAnalyzerWidget />

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-gold-400/40 bg-gold-400/10 p-4 text-xs leading-relaxed text-navy-900">
        <ShieldAlert className="h-5 w-5 shrink-0 text-gold-600 mt-0.5" />
        <div>
          <strong>Transparency Guarantee:</strong> Our engine measures visual similarity
          against verified reference photographs. It does not issue legal Geographical
          Indication (GI) authentication or replace physical material/cluster inspection.
        </div>
      </div>
    </div>
  );
}
