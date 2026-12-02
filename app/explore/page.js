'use client';

import Link from 'next/link';
import { Award, Filter, MapPin, Search, Sparkles } from 'lucide-react';
import { useCrafts } from '@/lib/hooks/useCrafts';
import CraftCard from '@/components/ui/CraftCard';

export default function ExplorePage() {
  const {
    products,
    filtered,
    loading,
    states,
    categories,
    q,
    setQ,
    stateFilter,
    setStateFilter,
    categoryFilter,
    setCategoryFilter,
    giOnly,
    setGiOnly,
    sort,
    setSort,
  } = useCrafts();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-teal-600">
            <Sparkles className="h-3.5 w-3.5" />
            One District One Product Discovery
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            ODOP Handicraft Explorer
          </h1>
          <p className="mt-1.5 text-sm text-navy-700/80">
            Browse regional Indian handicrafts, compare up to 3 crafts side-by-side, and
            inspect GI reference metadata.
          </p>
        </div>
        <Link
          href="/map"
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-gold-300"
        >
          <MapPin className="h-4 w-4" />
          Open Interactive India Map
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="grid gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-sm md:grid-cols-12 md:items-center">
        <div className="relative md:col-span-4">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-navy-700/50" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search craft, district, state, material..."
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 pl-9 pr-3 py-2 text-sm focus:border-gold-500 focus:outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          >
            {states.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? 'All States / UTs' : st}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Craft Categories' : cat}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          >
            <option value="popular">Most Viewed</option>
            <option value="name">Name (A–Z)</option>
            <option value="newest">Newest</option>
          </select>
        </div>
        <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3 border-t border-ivory-200 pt-3 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-navy-800">
            <input
              type="checkbox"
              checked={giOnly}
              onChange={(e) => setGiOnly(e.target.checked)}
              className="rounded border-ivory-300 text-gold-500 focus:ring-gold-500"
            />
            <Award className="h-3.5 w-3.5 text-gold-600" />
            Show GI-linked crafts only
          </label>
          <span className="flex items-center gap-1 text-navy-700/70">
            <Filter className="h-3.5 w-3.5" />
            Showing {filtered.length} of {products.length} reference crafts
          </span>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-2xl bg-ivory-200" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-ivory-300 bg-white p-12 text-center">
          <p className="font-serif text-xl font-bold text-navy-900">
            No crafts matched your filters
          </p>
          <p className="mt-1 text-sm text-navy-700/75">
            Try clearing your search query or switching state/category filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product, idx) => (
            <CraftCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
