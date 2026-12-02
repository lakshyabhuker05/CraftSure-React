'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Compass,
  FileCheck2,
  History,
  MapPin,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';
import StatusBadge from '@/components/ui/StatusBadge';
import PdfDownloadButton from '@/components/analysis/PdfDownloadButton';

export default function BuyerDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analyses?scope=mine')
      .then((r) => r.json())
      .then((d) => setAnalyses(d.analyses || []))
      .finally(() => setLoading(false));
  }, []);

  const strongCount = analyses.filter((a) => a.resultStatus === 'Strong visual match').length;
  const possibleCount = analyses.filter((a) => a.resultStatus === 'Possible visual match').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-navy-950 p-7 text-ivory-50 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300">
            <Sparkles className="h-3.5 w-3.5" />
            Buyer & Researcher Workspace
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold">
            Welcome{user ? `, ${user.name}` : ' to CraftSure AI'}
          </h1>
          <p className="mt-1 text-xs text-ivory-300/80">
            {user
              ? `${user.district}, ${user.state} • Role: ${user.role}`
              : authLoading
              ? 'Loading profile...'
              : 'Viewing recent demonstration verification records. Sign in to personalize your history.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 text-sm font-bold text-navy-950"
          >
            <ScanSearch className="h-4 w-4" />
            New AI Analysis
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-xl border border-navy-700 bg-navy-900 px-4 py-2.5 text-sm font-semibold text-ivory-100"
          >
            <Compass className="h-4 w-4 text-gold-300" />
            Explore ODOP
          </Link>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">Saved Analyses</p>
          <p className="mt-2 font-serif text-3xl font-bold text-navy-900">{analyses.length}</p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">Strong Visual Matches</p>
          <p className="mt-2 font-serif text-3xl font-bold text-teal-600">{strongCount}</p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">Possible Matches</p>
          <p className="mt-2 font-serif text-3xl font-bold text-gold-600">{possibleCount}</p>
        </div>
      </div>

      {/* Recent Verification History */}
      <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-navy-900">
            <History className="h-5 w-5 text-gold-500" />
            Recent Verification Reports
          </h2>
          <Link href="/history" className="text-xs font-semibold text-terracotta-600 hover:underline">
            View Full History →
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-navy-700/70">Loading verification reports...</p>
        ) : analyses.length === 0 ? (
          <div className="py-10 text-center text-sm text-navy-700/75">
            No analyses recorded yet. Upload a handicraft image to begin.
          </div>
        ) : (
          <div className="space-y-3">
            {analyses.slice(0, 6).map((a) => (
              <div
                key={a.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-ivory-200 bg-ivory-50/60 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={a.imageUrl}
                    alt={a.possibleCraftName}
                    className="h-16 w-16 rounded-xl object-cover border border-ivory-300"
                  />
                  <div>
                    <Link
                      href={`/analyze/${a.id}`}
                      className="font-serif text-base font-bold text-navy-900 hover:text-terracotta-600"
                    >
                      {a.possibleCraftName}
                    </Link>
                    <p className="text-xs text-navy-700/75 flex items-center gap-1.5 mt-0.5">
                      <MapPin className="h-3 w-3 text-terracotta-500" />
                      {a.possibleDistrict}, {a.possibleState} • {a.visualSimilarityScore}% similarity
                    </p>
                    <p className="text-[11px] text-navy-700/60 mt-0.5 font-mono">
                      {a.id} • {new Date(a.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge status={a.resultStatus} />
                  <Link
                    href={`/analyze/${a.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-ivory-100"
                  >
                    <FileCheck2 className="h-3.5 w-3.5" />
                    Report
                  </Link>
                  <PdfDownloadButton analysis={a} className="!py-1.5 !px-3 !text-xs" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
