import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-ivory-300 bg-navy-950 text-ivory-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 to-terracotta-500 text-navy-950">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="font-serif text-lg font-bold text-ivory-50">
                CraftSure <span className="text-gold-400">AI</span>
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ivory-300/80">
              AI-assisted visual similarity and cultural heritage discovery platform
              supporting India&apos;s One District One Product (ODOP) initiative.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              Discovery & AI
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-ivory-300">
              <li><Link href="/analyze" className="hover:text-ivory-50">AI Image Analyzer</Link></li>
              <li><Link href="/explore" className="hover:text-ivory-50">ODOP Craft Explorer</Link></li>
              <li><Link href="/map" className="hover:text-ivory-50">Interactive India Map</Link></li>
              <li><Link href="/artisans" className="hover:text-ivory-50">Artisan Directory</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              Portals & Governance
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-ivory-300">
              <li><Link href="/dashboard" className="hover:text-ivory-50">Buyer Dashboard</Link></li>
              <li><Link href="/artisan/dashboard" className="hover:text-ivory-50">Artisan Portal</Link></li>
              <li><Link href="/admin" className="hover:text-ivory-50">Admin Control Center</Link></li>
              <li><Link href="/history" className="hover:text-ivory-50">Verification History</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gold-400">
              Transparency
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-ivory-300">
              <li><Link href="/about" className="hover:text-ivory-50">About CraftSure AI</Link></li>
              <li><Link href="/faq" className="hover:text-ivory-50">Help & FAQ</Link></li>
              <li><Link href="/login" className="hover:text-ivory-50">Sign In</Link></li>
              <li><Link href="/register" className="hover:text-ivory-50">Create Account</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-navy-800 bg-navy-900/70 p-4 text-xs leading-relaxed text-ivory-300/85">
          <strong className="text-gold-300">AI & GI Transparency Disclaimer:</strong>{' '}
          CraftSure AI computes visual similarity indicators against a demonstration reference
          dataset. Results are indicative only and do not constitute official government
          certification, Silk/Handloom Mark authentication, or Geographical Indication (GI)
          Authorized User verification. Always verify official GI status via the IP India GI
          Registry.
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-navy-800 pt-6 text-xs text-ivory-300/70 sm:flex-row">
          <p>© {new Date().getFullYear()} CraftSure AI – ODOP Handicraft Authenticity Assistant.</p>
          <p>Built with Next.js App Router, Local CV Engine & Cultural Craft Registry.</p>
        </div>
      </div>
    </footer>
  );
}
