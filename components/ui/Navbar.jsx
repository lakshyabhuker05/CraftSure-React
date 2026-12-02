'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Compass,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/analyze', label: 'AI Analyzer', icon: ScanSearch },
    { href: '/explore', label: 'ODOP Explorer', icon: Compass },
    { href: '/map', label: 'India Map', icon: MapPin },
    { href: '/artisans', label: 'Artisans', icon: Users },
    { href: '/history', label: 'History', icon: History },
    { href: '/about', label: 'About', icon: Sparkles },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push('/');
    router.refresh();
  };

  const dashboardHref =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'artisan'
      ? '/artisan/dashboard'
      : '/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-ivory-300/80 bg-navy-950/95 text-ivory-50 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 to-terracotta-500 text-navy-950 shadow-goldGlow transition-transform group-hover:scale-105">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="font-serif text-lg font-bold tracking-tight text-ivory-50">
              CraftSure <span className="text-gold-400">AI</span>
            </span>
            <p className="hidden text-[10px] uppercase tracking-widest text-ivory-300/80 sm:block">
              ODOP Craft Authenticity Assistant
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname?.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-gold-400/15 text-gold-300'
                    : 'text-ivory-200 hover:bg-navy-800 hover:text-ivory-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth / Role Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="flex items-center gap-1.5 rounded-lg border border-gold-400/35 bg-navy-800 px-3 py-1.5 text-sm font-medium text-gold-300 transition hover:bg-navy-700"
              >
                <LayoutDashboard className="h-4 w-4" />
                {user.role === 'admin'
                  ? 'Admin Panel'
                  : user.role === 'artisan'
                  ? 'Artisan Hub'
                  : 'Dashboard'}
              </Link>
              <div className="flex items-center gap-2 rounded-lg bg-navy-900 px-2.5 py-1.5 text-xs text-ivory-200 border border-navy-700">
                <UserCheck className="h-3.5 w-3.5 text-teal-400" />
                <span className="max-w-[110px] truncate font-medium">{user.name}</span>
                <span className="rounded bg-navy-700 px-1.5 py-0.5 text-[10px] uppercase text-gold-300">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="rounded-lg p-2 text-ivory-300 transition hover:bg-navy-800 hover:text-terracotta-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-ivory-200 transition hover:bg-navy-800 hover:text-ivory-50"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-gradient-to-r from-gold-400 to-gold-500 px-4 py-2 text-sm font-semibold text-navy-950 shadow-sm transition hover:brightness-105"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-ivory-200 hover:bg-navy-800 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-navy-800 bg-navy-950 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ivory-100 hover:bg-navy-800"
                >
                  <Icon className="h-4 w-4 text-gold-400" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/faq"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ivory-100 hover:bg-navy-800"
            >
              <Sparkles className="h-4 w-4 text-gold-400" />
              Help & FAQ
            </Link>
            <div className="mt-3 border-t border-navy-800 pt-3 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-gold-400 px-4 py-2.5 text-center text-sm font-semibold text-navy-950"
                  >
                    Open {user.role === 'admin' ? 'Admin Panel' : user.role === 'artisan' ? 'Artisan Hub' : 'Dashboard'}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="rounded-lg border border-navy-700 px-4 py-2 text-sm text-terracotta-400"
                  >
                    Sign Out ({user.name})
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-navy-700 py-2.5 text-center text-sm font-medium text-ivory-100"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-gold-400 py-2.5 text-center text-sm font-semibold text-navy-950"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
