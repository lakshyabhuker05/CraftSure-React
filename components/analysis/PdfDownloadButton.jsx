'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { downloadAnalysisPdfReport } from '@/lib/services/pdfReport';

export default function PdfDownloadButton({ analysis, className = '' }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!analysis) return;
    setDownloading(true);
    try {
      await downloadAnalysisPdfReport(analysis);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={downloading}
      className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-2.5 text-sm font-semibold text-navy-950 shadow-sm transition hover:brightness-105 disabled:opacity-60 ${className}`}
    >
      {downloading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Download className="h-4 w-4" />
      )}
      {downloading ? 'Preparing PDF...' : 'Download PDF Report'}
    </button>
  );
}
