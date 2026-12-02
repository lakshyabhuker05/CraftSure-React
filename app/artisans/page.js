'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Award, MapPin, Search, ShieldCheck, Users } from 'lucide-react';

export default function ArtisansDirectoryPage() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [stateFilter, setStateFilter] = useState('All');

  useEffect(() => {
    fetch('/api/artisans')
      .then((r) => r.json())
      .then((d) => setArtisans(d.artisans || []))
      .finally(() => setLoading(false));
  }, []);

  const states = useMemo(
    () => ['All', ...Array.from(new Set(artisans.map((a) => a.state))).sort()],
    [artisans]
  );

  const filtered = useMemo(() => {
    return artisans.filter((a) => {
      const matchState = stateFilter === 'All' || a.state === stateFilter;
      const term = q.trim().toLowerCase();
      const matchQ =
        !term ||
        a.name.toLowerCase().includes(term) ||
        a.workshopName.toLowerCase().includes(term) ||
        a.craftSpecialty.toLowerCase().includes(term) ||
        a.district.toLowerCase().includes(term);
      return matchState && matchQ;
    });
  }, [artisans, q, stateFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-terracotta-600">
            <Users className="h-4 w-4" />
            Heritage Craft Clusters
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">
            Regional Artisan Directory
          </h1>
          <p className="mt-1 text-sm text-navy-700/80">
            Meet traditional craftspeople and ODOP ateliers across India.
          </p>
        </div>
        <Link
          href="/register"
          className="rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-gold-300"
        >
          Join as an Artisan
        </Link>
      </div>

      <div className="grid gap-3 rounded-2xl border border-ivory-300 bg-white p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-navy-700/50" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search artisan, workshop, specialty, or district..."
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          >
            {states.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All States' : st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-2xl bg-ivory-200" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((art) => (
            <div
              key={art.id}
              className="flex flex-col justify-between rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 font-serif text-xl font-bold text-gold-400">
                    {art.name.charAt(0)}
                  </div>
                  {art.verifiedArtisan ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/10 px-2.5 py-1 text-xs font-semibold text-teal-600">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified Profile
                    </span>
                  ) : (
                    <span className="rounded-full bg-gold-400/15 px-2.5 py-1 text-xs font-semibold text-gold-600">
                      Pending Review
                    </span>
                  )}
                </div>

                <h2 className="mt-4 font-serif text-xl font-bold text-navy-900">
                  {art.name}
                </h2>
                <p className="text-sm font-semibold text-terracotta-600">
                  {art.workshopName}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-navy-700/75">
                  <MapPin className="h-3.5 w-3.5 text-gold-600" />
                  {art.district}, {art.state} • {art.experienceYears} years experience
                </p>
                <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-ivory-100 px-2.5 py-1 text-xs font-medium text-navy-800">
                  <Award className="h-3.5 w-3.5 text-gold-600" />
                  {art.craftSpecialty}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-navy-700/85">
                  {art.bio}
                </p>
              </div>

              {art.products?.length > 0 && (
                <div className="mt-4 border-t border-ivory-200 pt-3">
                  <p className="text-[11px] font-bold uppercase text-navy-700/70 mb-2">
                    Registered Crafts ({art.products.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {art.products.map((p) => (
                      <Link
                        key={p.id}
                        href={`/explore/${p.slug}`}
                        className="rounded-lg border border-ivory-300 bg-ivory-50 px-2.5 py-1 text-xs font-medium text-navy-900 hover:border-gold-500"
                      >
                        {p.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
