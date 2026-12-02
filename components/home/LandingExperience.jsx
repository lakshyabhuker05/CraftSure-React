'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  FileCheck2,
  MapPin,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import AnimatedCounter from '@/components/ui/AnimatedCounter';
import CraftCard from '@/components/ui/CraftCard';

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Upload & Validate',
    desc: 'Drag-and-drop JPG, JPEG, PNG, or WebP up to 8 MB with client & server magic-byte validation.',
    detail: 'Checks file headers, normalizes orientation, and generates instant browser preview.',
    icon: UploadCloud,
  },
  {
    step: '02',
    title: 'Feature Extraction',
    desc: 'Sharp pixel pipeline extracts 12-bin hue histograms, dominant RGB swatches, Sobel edge density, and entropy.',
    detail: 'Measures weave/carving intricacy, color warmth, and 16×16 structural geometry.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'ODOP Reference Matching',
    desc: 'Compares extracted visual descriptors against verified ODOP regional craft signatures.',
    detail: 'Weights color (44%), texture/edges (32%), and structural symmetry (24%).',
    icon: ScanSearch,
  },
  {
    step: '04',
    title: 'Explainable PDF Report',
    desc: 'Classifies Strong, Possible, or Insufficient match alongside GI context and limitations.',
    detail: 'Exports a clean PDF report explicitly separating visual similarity from legal GI certification.',
    icon: FileCheck2,
  },
];

export default function LandingExperience({
  initialProducts = [],
  initialArtisans = [],
  initialGiRecords = [],
  initialAnalytics = null,
}) {
  const heroCrafts = initialProducts.slice(0, 4);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activePipeline, setActivePipeline] = useState(0);
  const [giTab, setGiTab] = useState('distinction');

  useEffect(() => {
    if (heroPaused || heroCrafts.length <= 1) return;
    const id = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroCrafts.length);
    }, 4500);
    return () => clearInterval(id);
  }, [heroPaused, heroCrafts.length]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(initialProducts.map((p) => p.category)))],
    [initialProducts]
  );

  const visibleProducts = useMemo(() => {
    if (activeCategory === 'All') return initialProducts.slice(0, 6);
    return initialProducts.filter((p) => p.category === activeCategory).slice(0, 6);
  }, [initialProducts, activeCategory]);

  const activeHero = heroCrafts[heroIndex] || initialProducts[0];
  const s = initialAnalytics?.summary || {};

  return (
    <div className="bg-ivory-50">
      {/* INTERACTIVE HERO SECTION */}
      <section className="relative overflow-hidden bg-navy-950 text-ivory-50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.16),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(13,148,136,0.16),transparent_45%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-22">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-navy-900/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold-300">
              <Sparkles className="h-3.5 w-3.5 text-gold-400" />
              Supporting India&apos;s One District One Product (ODOP) Mission
            </div>
            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-ivory-50 sm:text-5xl lg:text-[3.35rem]">
              Visual AI Intelligence for{' '}
              <span className="bg-gradient-to-r from-gold-300 via-gold-400 to-terracotta-400 bg-clip-text text-transparent">
                Indian Handicraft Authenticity
              </span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-ivory-200/90 sm:text-lg">
              Upload any handicraft photograph to extract motif, color, and texture
              signatures, compare against verified ODOP regional craft records, explore
              Geographical Indication (GI) metadata, and export explainable PDF reports.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/analyze"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-6 py-3.5 text-sm font-bold text-navy-950 shadow-goldGlow transition hover:brightness-105"
              >
                <UploadCloud className="h-5 w-5" />
                Upload & Analyze Craft Image
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-xl border border-ivory-300/30 bg-navy-900/70 px-6 py-3.5 text-sm font-semibold text-ivory-100 transition hover:bg-navy-800"
              >
                <Compass className="h-4 w-4 text-gold-300" />
                Explore ODOP Crafts
              </Link>
              <Link
                href="/map"
                className="inline-flex items-center gap-2 rounded-xl border border-teal-400/30 bg-teal-500/10 px-5 py-3.5 text-sm font-semibold text-teal-400 transition hover:bg-teal-500/20"
              >
                <MapPin className="h-4 w-4" />
                India Craft Map
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs text-ivory-300/80">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                React.js Interactive UI
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                Explainable Local CV Scoring
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                PDF Verification Reports
              </span>
            </div>
          </motion.div>

          {/* Interactive Spotlight Craft Selector */}
          <div
            className="lg:col-span-5"
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
          >
            <div className="rounded-2xl border border-gold-400/25 bg-navy-900/85 p-4 shadow-premium backdrop-blur space-y-3">
              {activeHero && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeHero.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden rounded-xl border border-navy-700 bg-navy-950"
                  >
                    <div className="relative h-56 overflow-hidden">
                      <img
                        src={activeHero.image}
                        alt={activeHero.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-navy-950/85 px-3 py-1 text-[11px] font-semibold text-gold-300">
                        {activeHero.category}
                      </span>
                    </div>
                    <div className="p-4 flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-ivory-50">
                          {activeHero.name}
                        </h3>
                        <p className="text-xs text-ivory-300/80">
                          {activeHero.district}, {activeHero.state}
                        </p>
                      </div>
                      <Link
                        href={`/explore/${activeHero.slug}`}
                        className="rounded-lg bg-gold-400 px-3 py-1.5 text-xs font-bold text-navy-950"
                      >
                        Inspect →
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}

              <div className="grid grid-cols-4 gap-2">
                {heroCrafts.map((craft, idx) => (
                  <button
                    key={craft.id}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    className={`overflow-hidden rounded-lg border-2 transition ${
                      idx === heroIndex
                        ? 'border-gold-400 scale-[1.03]'
                        : 'border-navy-700 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={craft.image}
                      alt={craft.name}
                      className="h-14 w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ANIMATED LIVE PLATFORM STATISTICS */}
      <section className="border-b border-ivory-300 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="rounded-2xl border border-ivory-200 bg-ivory-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-700/70">
              AI Image Analyses
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-navy-900">
              <AnimatedCounter value={s.totalAnalyses || 0} />
            </p>
            <p className="mt-1 text-xs font-medium text-teal-600">
              {s.strongMatches || 0} strong visual matches
            </p>
          </div>
          <div className="rounded-2xl border border-ivory-200 bg-ivory-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-700/70">
              ODOP Reference Crafts
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-navy-900">
              <AnimatedCounter value={s.referenceProducts || 0} />
            </p>
            <p className="mt-1 text-xs text-navy-700/70">
              Across {s.odopDistrictsCount || 0} Indian districts
            </p>
          </div>
          <div className="rounded-2xl border border-ivory-200 bg-ivory-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-700/70">
              GI Reference Records
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-navy-900">
              <AnimatedCounter value={s.giReferenceCount || 0} />
            </p>
            <p className="mt-1 text-xs font-medium text-gold-600">
              Sample reference registry
            </p>
          </div>
          <div className="rounded-2xl border border-ivory-200 bg-ivory-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-700/70">
              Registered Artisans
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-navy-900">
              <AnimatedCounter value={s.registeredArtisans || 0} />
            </p>
            <p className="mt-1 text-xs font-medium text-terracotta-600">
              Verified regional craft clusters
            </p>
          </div>
        </div>
      </section>

      {/* INTERACTIVE AI WORKFLOW STEPPER */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-terracotta-500">
            Explainable Computer Vision Workflow
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900">
            How CraftSure AI Evaluates Visual Similarity
          </h2>
          <p className="mt-2 text-sm text-navy-700/80">
            Click any stage below to inspect how our local vision pipeline analyzes crafts.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-4">
          {PIPELINE_STEPS.map((item, idx) => {
            const Icon = item.icon;
            const active = activePipeline === idx;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActivePipeline(idx)}
                className={`rounded-2xl border p-6 text-left transition ${
                  active
                    ? 'border-gold-500 bg-navy-950 text-ivory-50 shadow-premium'
                    : 'border-ivory-300 bg-white text-navy-900 hover:border-gold-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      active ? 'bg-gold-400 text-navy-950' : 'bg-navy-900 text-gold-400'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`font-serif text-2xl font-bold ${
                      active ? 'text-gold-300/60' : 'text-ivory-300'
                    }`}
                  >
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-lg font-bold">{item.title}</h3>
                <p
                  className={`mt-2 text-xs leading-relaxed ${
                    active ? 'text-ivory-200/90' : 'text-navy-700/80'
                  }`}
                >
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-gold-400/40 bg-gold-400/10 px-5 py-4 text-xs text-navy-900">
          <strong>Stage {PIPELINE_STEPS[activePipeline].step} Detail:</strong>{' '}
          {PIPELINE_STEPS[activePipeline].detail}
        </div>
      </section>

      {/* INTERACTIVE CATEGORY-FILTERED ODOP SHOWCASE */}
      <section className="border-y border-ivory-300 bg-ivory-100/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
                ODOP Discovery Showcase
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900">
                Explore District Heritage Crafts
              </h2>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-terracotta-600"
            >
              View Full Catalog & Compare <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat
                    ? 'bg-navy-900 text-gold-300'
                    : 'border border-ivory-300 bg-white text-navy-800 hover:border-gold-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product, idx) => (
              <CraftCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE GI AWARENESS SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-ivory-300 bg-navy-900 p-8 text-ivory-100 md:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-gold-400/15 px-3.5 py-1 text-xs font-semibold text-gold-300">
                <Award className="h-4 w-4" />
                Geographical Indication (GI) Awareness
              </div>
              <h2 className="font-serif text-3xl font-bold text-ivory-50">
                Visual Similarity vs. Official GI Certification
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGiTab('distinction')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    giTab === 'distinction'
                      ? 'bg-gold-400 text-navy-950'
                      : 'bg-navy-800 text-ivory-200'
                  }`}
                >
                  Why We Separate Them
                </button>
                <button
                  type="button"
                  onClick={() => setGiTab('verify')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    giTab === 'verify'
                      ? 'bg-gold-400 text-navy-950'
                      : 'bg-navy-800 text-ivory-200'
                  }`}
                >
                  How to Verify GI
                </button>
              </div>
              <p className="text-sm leading-relaxed text-ivory-200/85">
                {giTab === 'distinction'
                  ? 'CraftSure AI clearly separates algorithmic visual resemblance from legal GI protection so buyers never mistake color/pattern similarity for an official certificate.'
                  : 'To legally verify an authentic GI product, inspect Authorized User registration records directly on the IP India GI Registry alongside cluster marks like Silk Mark or Handloom Mark.'}
              </p>
              <div className="rounded-xl border border-terracotta-400/40 bg-terracotta-500/10 p-3.5 text-xs text-ivory-200 flex gap-2.5">
                <ShieldAlert className="h-5 w-5 shrink-0 text-terracotta-400" />
                <span>
                  Sample demonstration GI records are shown for educational discovery.
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {initialGiRecords.slice(0, 4).map((gi) => (
                <div
                  key={gi.id}
                  className="rounded-2xl border border-navy-700 bg-navy-800/80 p-4"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-300">
                    {gi.giClass}
                  </span>
                  <h3 className="mt-1 font-serif text-lg font-bold text-ivory-50">
                    {gi.giName}
                  </h3>
                  <p className="mt-1 text-xs text-ivory-300/80">{gi.region}</p>
                  <p className="mt-2.5 inline-block rounded bg-teal-500/15 px-2 py-0.5 text-[11px] font-medium text-teal-400">
                    {gi.giTagStatus}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED ARTISANS */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Master Craftspeople
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900">
              Featured Regional Artisans
            </h2>
          </div>
          <Link
            href="/artisans"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-terracotta-600"
          >
            Browse Artisan Directory <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {initialArtisans.slice(0, 4).map((art) => (
            <div
              key={art.id}
              className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-900 font-serif text-lg font-bold text-gold-400">
                  {art.name.charAt(0)}
                </div>
                {art.verifiedArtisan && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-600">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                )}
              </div>
              <h3 className="mt-3 font-serif text-lg font-bold text-navy-900">{art.name}</h3>
              <p className="text-xs font-semibold text-terracotta-600">{art.workshopName}</p>
              <p className="mt-1 text-xs text-navy-700/75">
                {art.district}, {art.state} • {art.experienceYears} yrs exp.
              </p>
              <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-navy-700/80">
                {art.bio}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
