'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Check, MapPin } from 'lucide-react';
import { useComparison } from '@/components/providers/AppProviders';

export default function CraftCard({ product, index = 0 }) {
  const { toggleCompare, isCompared } = useComparison();
  const compared = isCompared(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-premium"
    >
      <div className="relative h-52 overflow-hidden bg-navy-950">
        <Link href={`/explore/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <span className="absolute left-3 top-3 rounded-full bg-navy-950/85 px-3 py-1 text-[11px] font-semibold text-gold-300 backdrop-blur">
          {product.category}
        </span>
        <button
          type="button"
          onClick={() => toggleCompare(product)}
          className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition backdrop-blur ${
            compared
              ? 'bg-teal-600 text-white'
              : 'bg-white/90 text-navy-900 hover:bg-gold-400'
          }`}
          title="Compare Craft"
        >
          {compared ? <Check className="h-3 w-3" /> : <ArrowLeftRight className="h-3 w-3" />}
          {compared ? 'Added' : 'Compare'}
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <Link href={`/explore/${product.slug}`}>
            <h3 className="font-serif text-xl font-bold text-navy-900 group-hover:text-terracotta-600">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-navy-700/75">
            <MapPin className="h-3.5 w-3.5 text-terracotta-500" />
            {product.district}, {product.state}
          </p>
          <p className="mt-3 line-clamp-2 text-sm text-navy-700/80">
            {product.culturalSignificance}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(product.materials || []).slice(0, 2).map((mat) => (
              <span
                key={mat}
                className="rounded-md bg-ivory-100 px-2 py-0.5 text-[11px] font-medium text-navy-800"
              >
                {mat}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-ivory-200 pt-3 text-xs">
          <span className="font-medium text-teal-600">{product.giStatus}</span>
          <Link
            href={`/explore/${product.slug}`}
            className="font-semibold text-navy-900 hover:text-terracotta-600"
          >
            Inspect →
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
