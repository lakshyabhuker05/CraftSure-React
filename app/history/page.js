'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { FileCheck2, History, Search } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import PdfDownloadButton from '@/components/analysis/PdfDownloadButton';

export default function VerificationHistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetch('/api/analyses?scope=all')
      .then((r) => r.json())
      .then((d) => setAnalyses(d.analyses || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return analyses.filter((a) => {
      const matchStatus = statusFilter === 'All' || a.resultStatus === statusFilter;
      const term = q.trim().toLowerCase();
      const matchQ =
        !term ||
        a.id.toLowerCase().includes(term) ||
        a.possibleCraftName.toLowerCase().includes(term) ||
        a.possibleDistrict.toLowerCase().includes(term) ||
        a.possibleState.toLowerCase().includes(term);
      return matchStatus && matchQ;
    });
  }, [analyses, q, statusFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-600">
            <History className="h-4 w-4" />
            Verification Archive
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">
            Image Analysis & Verification History
          </h1>
        </div>
        <Link
          href="/analyze"
          className="rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-gold-300"
        >
          + Run New Analysis
        </Link>
      </div>

      <div className="grid gap-3 rounded-2xl border border-ivory-300 bg-white p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-7">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-navy-700/50" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by Analysis ID, craft name, district, or state..."
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          >
            <option value="All">All Result Statuses</option>
            <option value="Strong visual match">Strong visual match</option>
            <option value="Possible visual match">Possible visual match</option>
            <option value="Insufficient evidence">Insufficient evidence</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-ivory-200" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-ivory-300 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-ivory-200 text-left text-sm">
            <thead className="bg-ivory-100 text-xs font-bold uppercase text-navy-800">
              <tr>
                <th className="px-4 py-3">Sample</th>
                <th className="px-4 py-3">Analysis ID</th>
                <th className="px-4 py-3">Predicted Craft & Origin</th>
                <th className="px-4 py-3">Similarity</th>
                <th className="px-4 py-3">Result Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-ivory-50/70">
                  <td className="px-4 py-3">
                    <img
                      src={a.imageUrl}
                      alt={a.possibleCraftName}
                      className="h-12 w-12 rounded-lg object-cover border border-ivory-300"
                    />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-navy-900">
                    {a.id}
                    <div className="font-sans font-normal text-[11px] text-navy-700/65">
                      {new Date(a.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900">{a.possibleCraftName}</p>
                    <p className="text-xs text-navy-700/75">
                      {a.possibleDistrict}, {a.possibleState}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-bold text-navy-900">
                    {a.visualSimilarityScore}%
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.resultStatus} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/analyze/${a.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 px-2.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-ivory-100"
                      >
                        <FileCheck2 className="h-3.5 w-3.5" />
                        Inspect
                      </Link>
                      <PdfDownloadButton analysis={a} className="!py-1.5 !px-2.5 !text-xs" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
