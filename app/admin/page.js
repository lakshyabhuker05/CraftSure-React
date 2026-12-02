'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardList, ExternalLink } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminNav';
import StatusBadge from '@/components/ui/StatusBadge';

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [flaggedAnalyses, setFlaggedAnalyses] = useState([]);
  const [pendingProducts, setPendingProducts] = useState([]);
  const [logs, setLogs] = useState([]);

  const loadData = async () => {
    const [anRes, flRes, prRes, lgRes] = await Promise.all([
      fetch('/api/analytics'),
      fetch('/api/analyses?scope=flagged'),
      fetch('/api/products?includeAll=true'),
      fetch('/api/admin/logs'),
    ]);
    if (anRes.ok) setAnalytics(await anRes.json());
    if (flRes.ok) {
      const d = await flRes.json();
      setFlaggedAnalyses(d.analyses || []);
    }
    if (prRes.ok) {
      const d = await prRes.json();
      setPendingProducts(
        (d.products || []).filter((p) => p.verificationStatus !== 'verified')
      );
    }
    if (lgRes.ok) {
      const d = await lgRes.json();
      setLogs(d.logs || []);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkReviewed = async (analysisId) => {
    await fetch(`/api/analyses/${analysisId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewedByAdmin: true, flaggedForReview: false }),
    });
    loadData();
  };

  const handleProductDecision = async (productId, verificationStatus) => {
    await fetch(`/api/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verificationStatus }),
    });
    loadData();
  };

  const s = analytics?.summary || {};

  return (
    <AdminShell
      title="Administrator Control Center"
      subtitle="Monitor AI verification queues, approve artisan craft submissions, and audit platform integrity."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">Total Analyses</p>
          <p className="mt-2 font-serif text-3xl font-bold text-navy-900">
            {s.totalAnalyses ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">Verified Crafts</p>
          <p className="mt-2 font-serif text-3xl font-bold text-teal-600">
            {s.referenceProducts ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">Pending Submissions</p>
          <p className="mt-2 font-serif text-3xl font-bold text-gold-600">
            {s.pendingSubmissions ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">Flagged AI Results</p>
          <p className="mt-2 font-serif text-3xl font-bold text-terracotta-600">
            {s.flaggedAnalyses ?? '—'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Flagged AI Results Queue */}
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 space-y-4">
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-navy-900">
            <AlertTriangle className="h-5 w-5 text-terracotta-500" />
            Flagged / Uncertain AI Analyses ({flaggedAnalyses.length})
          </h2>
          {flaggedAnalyses.length === 0 ? (
            <p className="text-sm text-navy-700/75">All flagged analyses have been reviewed.</p>
          ) : (
            <div className="space-y-3">
              {flaggedAnalyses.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-ivory-200 bg-ivory-50 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={a.imageUrl}
                      alt={a.possibleCraftName}
                      className="h-12 w-12 rounded-lg object-cover border border-ivory-300"
                    />
                    <div>
                      <p className="text-sm font-bold text-navy-900">{a.possibleCraftName}</p>
                      <p className="text-xs text-navy-700/75">
                        {a.id} • {a.visualSimilarityScore}% similarity
                      </p>
                      <div className="mt-1">
                        <StatusBadge status={a.resultStatus} />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/analyze/${a.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      View <ExternalLink className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleMarkReviewed(a.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-500"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Clear Flag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Product Submissions */}
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold text-navy-900">
            Submitted Products Awaiting Review ({pendingProducts.length})
          </h2>
          {pendingProducts.length === 0 ? (
            <p className="text-sm text-navy-700/75">No pending product submissions.</p>
          ) : (
            <div className="space-y-3">
              {pendingProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-ivory-200 bg-ivory-50 p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-bold text-navy-900">{p.name}</p>
                    <p className="text-xs text-navy-700/75">
                      {p.district}, {p.state} • {p.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleProductDecision(p.id, 'verified')}
                      className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProductDecision(p.id, 'rejected')}
                      className="rounded-lg bg-terracotta-500 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Admin Activity Logs */}
      <div className="rounded-2xl border border-ivory-300 bg-white p-6">
        <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-navy-900 mb-4">
          <ClipboardList className="h-5 w-5 text-gold-500" />
          Recent Admin Activity Logs
        </h2>
        <div className="space-y-2 text-xs">
          {logs.slice(0, 8).map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ivory-200 bg-ivory-50/70 px-3.5 py-2.5"
            >
              <div>
                <span className="font-mono font-bold text-navy-900 mr-2">[{log.action}]</span>
                <span className="text-navy-800">{log.details}</span>
              </div>
              <span className="text-navy-700/65">
                {log.adminName} • {new Date(log.createdAt).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
