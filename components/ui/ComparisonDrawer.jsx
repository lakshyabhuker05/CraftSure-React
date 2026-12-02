'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, X } from 'lucide-react';
import { useComparison } from '@/components/providers/AppProviders';

export default function ComparisonDrawer() {
  const { compareList, drawerOpen, setDrawerOpen, toggleCompare, clearCompare } =
    useComparison();

  if (compareList.length === 0) return null;

  return (
    <>
      {/* Floating Compare Pill */}
      <div className="fixed bottom-4 left-4 z-40">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-navy-950 px-4 py-2.5 text-xs font-bold text-gold-300 shadow-premium transition hover:scale-105"
        >
          <ArrowLeftRight className="h-4 w-4 text-gold-400" />
          Compare Crafts ({compareList.length}/3)
        </button>
      </div>

      {/* Interactive Comparison Modal */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/60 p-4 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              initial={{ y: 30, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 30, scale: 0.97 }}
              className="max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-ivory-300 bg-ivory-50 p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-ivory-300 pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-navy-900">
                    Side-by-Side ODOP Craft Comparison
                  </h2>
                  <p className="text-xs text-navy-700/75">
                    Compare materials, traditional techniques, origin districts, and GI context.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="rounded-lg border border-ivory-300 px-3 py-1.5 text-xs font-semibold text-terracotta-600 hover:bg-terracotta-500/10"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-lg bg-navy-900 p-2 text-ivory-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {compareList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-ivory-300 bg-white p-4 space-y-3"
                  >
                    <div className="relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-36 w-full rounded-xl object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => toggleCompare(item)}
                        className="absolute right-2 top-2 rounded-full bg-navy-950/80 p-1 text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase text-gold-600">
                        {item.category}
                      </p>
                      <h3 className="font-serif text-lg font-bold text-navy-900">
                        {item.name}
                      </h3>
                      <p className="text-xs text-navy-700/80">
                        {item.district}, {item.state}
                      </p>
                    </div>
                    <div className="space-y-2 border-t border-ivory-200 pt-2 text-xs">
                      <p>
                        <strong>Materials:</strong> {(item.materials || []).join(', ')}
                      </p>
                      <p>
                        <strong>Techniques:</strong> {(item.techniques || []).join(', ')}
                      </p>
                      <p>
                        <strong>GI Context:</strong>{' '}
                        <span className="text-teal-600 font-medium">{item.giStatus}</span>
                      </p>
                    </div>
                    <Link
                      href={`/explore/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-xl bg-navy-900 py-2 text-center text-xs font-semibold text-gold-300"
                    >
                      Open Craft Profile →
                    </Link>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
