'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AlertCircle, KeyRound, Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';

const DEMO_ACCOUNTS = [
  { label: 'Public Buyer', email: 'buyer@craftsure.in', pass: 'Buyer@2026', role: 'buyer' },
  { label: 'Artisan / Seller', email: 'artisan@craftsure.in', pass: 'Artisan@2026', role: 'artisan' },
  { label: 'Administrator', email: 'admin@craftsure.in', pass: 'Admin@2026', role: 'admin' },
];

export default function LoginPage() {
  const router = useRouter();
  const { refreshAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid credentials.');
        setLoading(false);
        return;
      }
      await refreshAuth();
      const role = data.user?.role;
      if (role === 'admin') router.push('/admin');
      else if (role === 'artisan') router.push('/artisan/dashboard');
      else router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Unable to reach authentication service.');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 lg:grid lg:grid-cols-12 lg:items-center lg:py-16">
      <div className="lg:col-span-6 space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-3.5 py-1 text-xs font-semibold text-gold-300">
          <ShieldCheck className="h-4 w-4" />
          Role-Based Access Control
        </div>
        <h1 className="font-serif text-3xl font-bold text-navy-900 sm:text-4xl">
          Sign in to CraftSure AI
        </h1>
        <p className="text-sm leading-relaxed text-navy-700/80">
          Access your verification history, submit artisan handicrafts for cluster review,
          or manage ODOP and GI reference datasets in the administrator center.
        </p>

        <div className="rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-800">
            <KeyRound className="h-4 w-4 text-gold-500" />
            Quick Fill Demonstration Credentials
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {DEMO_ACCOUNTS.map((demo) => (
              <button
                key={demo.email}
                type="button"
                onClick={() => {
                  setEmail(demo.email);
                  setPassword(demo.pass);
                  setError('');
                }}
                className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-left transition hover:border-gold-400 hover:bg-gold-400/10"
              >
                <p className="text-xs font-bold text-navy-900">{demo.label}</p>
                <p className="truncate text-[11px] text-navy-700/70">{demo.email}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lg:col-span-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-premium sm:p-8 space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-terracotta-500/40 bg-terracotta-500/10 p-3 text-xs text-terracotta-600">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-semibold text-gold-300 transition hover:bg-navy-800 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
            {loading ? 'Signing In...' : 'Sign In'}
          </button>

          <p className="text-center text-xs text-navy-700/80">
            New to CraftSure AI?{' '}
            <Link href="/register" className="font-semibold text-terracotta-600 hover:underline">
              Create Buyer or Artisan Account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
