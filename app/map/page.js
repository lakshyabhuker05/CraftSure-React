'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Award, MapPin } from 'lucide-react';

const IndiaCraftMap = dynamic(() => import('@/components/maps/IndiaCraftMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[520px] items-center justify-center rounded-2xl border border-ivory-300 bg-ivory-100 text-sm text-navy-700">
      Loading Interactive India Map...
    </div>
  ),
});

export default function IndiaMapPage() {
  const [products, setProducts] = useState([]);
  const [stateFilter, setStateFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        const list = d.products || [];
        setProducts(list);
        if (list.length > 0) setSelected(list[0]);
      });
  }, []);

  const states = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.state))).sort()],
    [products]
  );
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category))).sort()],
    [products]
  );

  const filtered = useMemo(() => {
    return products.filter(
      (p) =>
        (stateFilter === 'All' || p.state === stateFilter) &&
        (categoryFilter === 'All' || p.category === categoryFilter)
    );
  }, [products, stateFilter, categoryFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta-600">
            Geospatial ODOP Discovery
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">
            Interactive India Craft Map
          </h1>
          <p className="mt-1 text-sm text-navy-700/80">
            Select markers across Indian states and districts to inspect ODOP crafts and
            GI-linked heritage clusters.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-sm"
          >
            {states.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All States' : st}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <IndiaCraftMap
            products={filtered}
            selectedId={selected?.id}
            onSelectProduct={setSelected}
          />
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-navy-700/80">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-gold-400 border border-navy-900" />
              GI-Linked ODOP Craft
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-teal-500 border border-navy-900" />
              Regional ODOP Craft
            </span>
          </div>
        </div>

        {/* Region-wise Craft List & Selected Card */}
        <div className="lg:col-span-4 space-y-4">
          {selected && (
            <div className="overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-sm">
              <img
                src={selected.image}
                alt={selected.name}
                className="h-44 w-full object-cover"
              />
              <div className="p-4 space-y-2">
                <span className="text-[11px] font-bold uppercase text-gold-600">
                  {selected.category}
                </span>
                <h2 className="font-serif text-xl font-bold text-navy-900">
                  {selected.name}
                </h2>
                <p className="flex items-center gap-1.5 text-xs text-navy-700/80">
                  <MapPin className="h-3.5 w-3.5 text-terracotta-500" />
                  {selected.district}, {selected.state}
                </p>
                <p className="text-xs text-navy-700/80 line-clamp-3">
                  {selected.culturalSignificance}
                </p>
                <div className="flex items-center justify-between pt-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600">
                    <Award className="h-3.5 w-3.5" />
                    {selected.giRecordId ? 'GI Reference Linked' : 'ODOP Reference'}
                  </span>
                  <Link
                    href={`/explore/${selected.slug}`}
                    className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-gold-300"
                  >
                    Open Craft →
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-ivory-300 bg-white p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-navy-700/80 mb-3">
              District Clusters ({filtered.length})
            </h3>
            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelected(p)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                    selected?.id === p.id
                      ? 'border-gold-500 bg-gold-400/10 font-semibold'
                      : 'border-ivory-200 hover:bg-ivory-50'
                  }`}
                >
                  <div>
                    <p className="text-navy-900 font-semibold">{p.name}</p>
                    <p className="text-navy-700/70">
                      {p.district}, {p.state}
                    </p>
                  </div>
                  <span className="text-[11px] text-teal-600">Focus</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
