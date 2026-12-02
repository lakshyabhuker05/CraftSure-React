'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  BarChart3,
  LayoutDashboard,
  PackageCheck,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';

export function AdminShell({ title, subtitle, children }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  if (!loading && (!user || user.role !== 'admin')) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <ShieldAlert className="mx-auto h-10 w-10 text-terracotta-500" />
        <h1 className="font-serif text-2xl font-bold text-navy-900">
          Administrator Authorization Required
        </h1>
        <p className="text-sm text-navy-700/80">
          This section is restricted to verified administrators. Sign in with{' '}
          <code className="rounded bg-ivory-200 px-1.5 py-0.5">admin@craftsure.in</code> to
          access governance tools.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-300"
        >
          Sign In as Administrator
        </Link>
      </div>
    );
  }

  const tabs = [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/products', label: 'Products & ODOP', icon: PackageCheck },
    { href: '/admin/gi', label: 'GI References', icon: Award },
    { href: '/admin/users', label: 'Users & Artisans', icon: Users },
    { href: '/admin/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="rounded-3xl bg-navy-950 p-6 text-ivory-50 space-y-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
            CraftSure Governance Console
          </span>
          <h1 className="mt-1 font-serif text-2xl font-bold sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-xs text-ivory-300/80">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-gold-400 text-navy-950'
                    : 'bg-navy-900 text-ivory-200 hover:bg-navy-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>
      {children}
    </div>
  );
}
