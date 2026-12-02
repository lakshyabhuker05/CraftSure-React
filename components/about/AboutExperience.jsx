'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Award, Cpu, Database, Layers, ShieldAlert, ShieldCheck } from 'lucide-react';

const ARCH_LAYERS = [
  {
    id: 'react',
    title: 'React.js Interactive UI',
    icon: Layers,
    summary:
      'Modular React 19 JSX components, custom React hooks (useCrafts, useAnalytics, useAuth, useComparison), Framer Motion animations, Recharts dashboards, and interactive Leaflet mapping.',
  },
  {
    id: 'cv',
    title: 'Sharp Local CV Engine',
    icon: Cpu,
    summary:
      'Extracts 12-bin hue histograms, dominant color swatches, Sobel edge density, Shannon texture entropy, bilateral symmetry, and 16×16 structural correlation vectors with an adapter hook for future deep-learning APIs.',
  },
  {
    id: 'storage',
    title: 'Next.js API & JSON Persistence',
    icon: Database,
    summary:
      'Atomic JSON persistence for users, artisans, ODOP products, GI records, uploaded images, analyses, and admin audit logs, paired with bcryptjs password hashing and HMAC session cookies.',
  },
];

export default function AboutExperience() {
  const [selectedLayer, setSelectedLayer] = useState(0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="rounded-3xl bg-navy-950 p-8 text-ivory-50 sm:p-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-gold-400/15 px-3 py-1 text-xs font-semibold text-gold-300">
          <ShieldCheck className="h-4 w-4" />
          Cultural Preservation & Visual AI
        </span>
        <h1 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
          About CraftSure AI – ODOP Handicraft Assistant
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ivory-200/90 sm:text-base">
          CraftSure AI supports India&apos;s One District One Product (ODOP) initiative by
          combining an interactive React.js web interface with local computer-vision feature
          extraction and structured geographical, material, and Geographical Indication (GI)
          reference records.
        </p>
      </div>

      {/* Interactive Architecture Explorer */}
      <div className="rounded-2xl border border-ivory-300 bg-white p-6 space-y-5 shadow-sm">
        <h2 className="font-serif text-2xl font-bold text-navy-900">
          Interactive System Architecture
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {ARCH_LAYERS.map((layer, idx) => {
            const Icon = layer.icon;
            const active = selectedLayer === idx;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setSelectedLayer(idx)}
                className={`rounded-2xl border p-5 text-left transition ${
                  active
                    ? 'border-gold-500 bg-navy-950 text-ivory-50'
                    : 'border-ivory-300 bg-ivory-50 text-navy-900 hover:border-gold-400'
                }`}
              >
                <Icon className={`h-6 w-6 ${active ? 'text-gold-400' : 'text-teal-600'}`} />
                <h3 className="mt-3 font-serif text-lg font-bold">{layer.title}</h3>
              </button>
            );
          })}
        </div>
        <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 text-sm text-navy-800">
          {ARCH_LAYERS[selectedLayer].summary}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-ivory-300 bg-white p-6">
          <Award className="h-7 w-7 text-teal-600" />
          <h2 className="mt-3 font-serif text-xl font-bold text-navy-900">
            Honest GI Distinction
          </h2>
          <p className="mt-2 text-sm text-navy-700/80 leading-relaxed">
            We explicitly distinguish algorithmic visual similarity from legal GI
            certification, Silk/Handloom Marks, and human cluster verification so buyers
            are never misled by automated scores.
          </p>
        </div>

        <div className="rounded-2xl border border-terracotta-400/40 bg-terracotta-500/10 p-6 flex gap-3">
          <ShieldAlert className="h-6 w-6 shrink-0 text-terracotta-600" />
          <div className="text-sm text-navy-900 space-y-1">
            <p className="font-bold">Scientific & Legal Scope Notice</p>
            <p className="text-navy-700/85">
              CraftSure AI uses a synthetic demonstration dataset for ODOP & GI reference
              records. Visual scores reflect pixel-level similarity only and cannot replace
              tactile fiber testing or IP India GI Authorized User verification.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/analyze"
          className="rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-300"
        >
          Try AI Image Analysis
        </Link>
        <Link
          href="/faq"
          className="rounded-xl border border-ivory-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900"
        >
          Read Help & FAQ
        </Link>
      </div>
    </div>
  );
}
