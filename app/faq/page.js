'use client';

import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const FAQS = [
  {
    q: 'Does a "Strong visual match" prove my handicraft is 100% authentic or GI-certified?',
    a: 'No. CraftSure AI measures visual similarity (color palette, texture entropy, edge intricacy, and motif structure) against stored reference records. A high visual score means the item visually resembles a craft style—it cannot detect synthetic fibers, machine-made replicas with similar colors, or legal GI Authorized User status.',
  },
  {
    q: 'How does the local AI visual analysis engine work?',
    a: 'When you upload a JPG, JPEG, PNG, or WebP photograph, the server validates the image signature and extracts quantitative visual features using Sharp: a 12-bin Hue histogram, top dominant RGB/Hex swatches, Sobel edge density, Shannon texture entropy, bilateral symmetry, and a 16×16 structural vector. These are scored against verified ODOP reference images.',
  },
  {
    q: 'What do the three result categories mean?',
    a: '"Strong visual match" (76%+) indicates strong multi-feature alignment with a reference craft; "Possible visual match" (54%–75%) indicates partial visual alignment that warrants closer inspection; "Insufficient evidence" (<54% or low-information photo) means the image does not match reference crafts reliably.',
  },
  {
    q: 'What is India’s ODOP (One District One Product) initiative?',
    a: 'ODOP identifies and promotes a signature craft, textile, or agricultural specialty per district across India to preserve regional heritage, empower local artisans, and build global market visibility.',
  },
  {
    q: 'How can artisans submit their handicrafts?',
    a: 'Register or sign in as an Artisan/Seller, open the Artisan Hub, and fill out the Submit Craft Product form with photographs, district, state, materials, and production techniques. Administrators then review submissions before adding them to the verified ODOP reference set.',
  },
  {
    q: 'What is included in the downloadable PDF report?',
    a: 'The PDF includes your uploaded photograph, Analysis ID, timestamp, predicted craft category, district/state indicators, similarity breakdown, pattern/material/technique observations, GI reference notes, and an explicit notice stating the report is indicative only.',
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-terracotta-600">
          <HelpCircle className="h-4 w-4" />
          Help & Frequently Asked Questions
        </span>
        <h1 className="mt-2 font-serif text-3xl font-bold text-navy-900">
          Understanding CraftSure AI & Verification
        </h1>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-sm"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
              >
                <span className="font-serif text-base font-bold text-navy-900">
                  {item.q}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-gold-600 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-ivory-200 bg-ivory-50/60 px-6 py-4 text-sm leading-relaxed text-navy-700/90">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
