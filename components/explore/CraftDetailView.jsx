'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Award,
  Check,
  CheckCircle2,
  ExternalLink,
  Hammer,
  Layers,
  MapPin,
  Maximize2,
  ScanSearch,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { useComparison } from '@/components/providers/AppProviders';
import CraftCard from '@/components/ui/CraftCard';

export default function CraftDetailView({ product, artisan, giRecord, similar = [] }) {
  const { toggleCompare, isCompared } = useComparison();
  const [tab, setTab] = useState('materials');
  const [zoomOpen, setZoomOpen] = useState(false);

  const compared = isCompared(product.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div>
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 hover:text-terracotta-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to ODOP Craft Explorer
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6 relative overflow-hidden rounded-3xl border border-ivory-300 bg-white shadow-premium group">
          <img
            src={product.image}
            alt={product.name}
            className="h-[420px] w-full object-cover"
          />
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-xl bg-navy-950/85 px-3 py-2 text-xs font-semibold text-gold-300 backdrop-blur"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Zoom Photo
          </button>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-gold-300">
              {product.category}
            </span>
            {product.odopDesignated && (
              <span className="rounded-full bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-600">
                ODOP Designated Cluster
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
            {product.name}
          </h1>

          <p className="flex items-center gap-2 text-sm font-medium text-navy-700/85">
            <MapPin className="h-4 w-4 text-terracotta-500" />
            {product.district} District, {product.state}
          </p>

          <p className="text-sm leading-relaxed text-navy-700/90">
            {product.culturalSignificance}
          </p>

          {/* Interactive Tabs */}
          <div className="rounded-2xl border border-ivory-300 bg-white p-4 space-y-4">
            <div className="flex gap-2 border-b border-ivory-200 pb-2.5">
              {[
                { id: 'materials', label: 'Materials & Techniques' },
                { id: 'gi', label: 'GI Reference' },
                { id: 'artisan', label: 'Artisan Cluster' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    tab === t.id
                      ? 'bg-navy-900 text-gold-300'
                      : 'text-navy-700 hover:bg-ivory-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === 'materials' && (
              <div className="space-y-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-800">
                    <Layers className="h-4 w-4 text-gold-500" />
                    Traditional Materials
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(product.materials || []).map((m) => (
                      <span
                        key={m}
                        className="rounded-lg border border-ivory-300 bg-ivory-50 px-2.5 py-1 text-xs font-medium text-navy-900"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-800">
                    <Hammer className="h-4 w-4 text-terracotta-500" />
                    Production Techniques
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-navy-700/85">
                    {(product.techniques || []).map((t) => (
                      <li key={t} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {tab === 'gi' && (
              <div className="space-y-2.5 text-xs">
                {giRecord ? (
                  <>
                    <p className="flex items-center gap-1.5 font-bold text-navy-900 text-sm">
                      <Award className="h-4 w-4 text-gold-500" />
                      {giRecord.giName}
                    </p>
                    <p className="text-navy-700/80">
                      <strong>Class:</strong> {giRecord.giClass}
                    </p>
                    <p className="text-navy-700/80">
                      <strong>Region:</strong> {giRecord.region}
                    </p>
                    <p className="text-navy-700/80">{giRecord.registryReferenceNote}</p>
                    <div className="rounded-lg border border-terracotta-400/40 bg-terracotta-500/10 p-2.5 flex gap-2">
                      <ShieldAlert className="h-4 w-4 shrink-0 text-terracotta-600" />
                      <span>{giRecord.verificationDisclaimer}</span>
                    </div>
                    <a
                      href={giRecord.officialRegistryUrl || 'https://search.ipindia.gov.in/GIRPublic/'}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-teal-600 hover:underline"
                    >
                      Verify on IP India GI Registry <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </>
                ) : (
                  <p className="text-navy-700/80">{product.giStatus}</p>
                )}
              </div>
            )}

            {tab === 'artisan' && (
              <div className="space-y-2 text-xs text-navy-700/85">
                {artisan ? (
                  <>
                    <p className="flex items-center gap-1.5 font-serif text-base font-bold text-navy-900">
                      <UserCheck className="h-4 w-4 text-teal-600" />
                      {artisan.name}
                    </p>
                    <p className="font-semibold text-terracotta-600">{artisan.workshopName}</p>
                    <p>
                      {artisan.district}, {artisan.state} • {artisan.experienceYears} years experience
                    </p>
                    <p>{artisan.bio}</p>
                  </>
                ) : (
                  <p>
                    Regional ODOP craft cluster record for {product.district}, {product.state}.
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-300 hover:bg-navy-800"
            >
              <ScanSearch className="h-4 w-4" />
              Analyze Photo Against This Craft
            </Link>
            <button
              type="button"
              onClick={() => toggleCompare(product)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                compared
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-ivory-300 bg-white text-navy-900 hover:bg-ivory-100'
              }`}
            >
              {compared ? <Check className="h-4 w-4" /> : <ArrowLeftRight className="h-4 w-4" />}
              {compared ? 'In Comparison' : 'Add to Compare'}
            </button>
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <div>
          <h2 className="font-serif text-2xl font-bold text-navy-900 mb-4">
            Similar Indian Handicrafts
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {similar.map((item, idx) => (
              <CraftCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </div>
      )}

      {zoomOpen && (
        <div
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-sm"
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute -top-10 right-0 rounded-full bg-white p-2 text-navy-950"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={product.image}
              alt={product.name}
              className="max-h-[82vh] w-full rounded-2xl object-contain bg-navy-950"
            />
          </div>
        </div>
      )}
    </div>
  );
}
