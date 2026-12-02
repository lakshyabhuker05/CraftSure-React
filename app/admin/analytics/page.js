'use client';

import { RefreshCw } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminNav';
import { useAnalytics } from '@/lib/hooks/useAnalytics';
import {
  CategoryBarChart,
  MonthlyTrendsChart,
  OutcomePieChart,
  RegionBarChart,
} from '@/components/charts/AnalyticsCharts';

export default function AdminAnalyticsPage() {
  const { analytics: data, loading, refresh } = useAnalytics();
  const s = data?.summary || {};

  return (
    <AdminShell
      title="Analytics & Verification Reports"
      subtitle="Live metrics computed directly from persisted image analyses, ODOP reference records, and artisan submissions."
    >
      <div className="flex justify-end">
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-ivory-100"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Live Metrics
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-ivory-300 bg-white p-4">
          <p className="text-xs font-semibold text-navy-700/70">Total Analyses</p>
          <p className="mt-1 font-serif text-2xl font-bold text-navy-900">
            {s.totalAnalyses ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-4">
          <p className="text-xs font-semibold text-navy-700/70">Strong Matches</p>
          <p className="mt-1 font-serif text-2xl font-bold text-teal-600">
            {s.strongMatches ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-4">
          <p className="text-xs font-semibold text-navy-700/70">Possible Matches</p>
          <p className="mt-1 font-serif text-2xl font-bold text-gold-600">
            {s.possibleMatches ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-4">
          <p className="text-xs font-semibold text-navy-700/70">Insufficient Evidence</p>
          <p className="mt-1 font-serif text-2xl font-bold text-terracotta-600">
            {s.insufficientEvidence ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-4">
          <p className="text-xs font-semibold text-navy-700/70">Registered Artisans</p>
          <p className="mt-1 font-serif text-2xl font-bold text-navy-900">
            {s.registeredArtisans ?? 0}
          </p>
        </div>
      </div>

      {data && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
            <h2 className="font-serif text-lg font-bold text-navy-900 mb-3">
              Monthly Image Analysis Trends
            </h2>
            <MonthlyTrendsChart data={data.monthlyTrends} />
          </div>

          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
            <h2 className="font-serif text-lg font-bold text-navy-900 mb-3">
              AI Match Outcome Distribution
            </h2>
            <OutcomePieChart data={data.matchOutcomes} />
          </div>

          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
            <h2 className="font-serif text-lg font-bold text-navy-900 mb-3">
              Most Analyzed Craft Categories
            </h2>
            <CategoryBarChart data={data.categoryDistribution} />
          </div>

          <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm">
            <h2 className="font-serif text-lg font-bold text-navy-900 mb-3">
              Region-wise ODOP Craft Distribution
            </h2>
            <RegionBarChart data={data.regionDistribution} />
          </div>
        </div>
      )}
    </AdminShell>
  );
}
