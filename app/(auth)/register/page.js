'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AlertCircle, Loader2, UserPlus } from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshAuth } = useAuth();

  const [role, setRole] = useState('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [workshopName, setWorkshopName] = useState('');
  const [craftSpecialty, setCraftSpecialty] = useState('');
  const [experienceYears, setExperienceYears] = useState('8');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          name,
          email,
          password,
          district,
          state,
          workshopName,
          craftSpecialty,
          experienceYears,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create account.');
        setLoading(false);
        return;
      }
      await refreshAuth();
      router.push(role === 'artisan' ? '/artisan/dashboard' : '/dashboard');
      router.refresh();
    } catch {
      setError('Network error during registration.');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="text-center mb-8">
        <h1 className="font-serif text-3xl font-bold text-navy-900">
          Create Your CraftSure AI Account
        </h1>
        <p className="mt-2 text-sm text-navy-700/80">
          Register as a Buyer/Researcher to save verification history or as an Artisan to
          showcase and submit regional crafts.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-premium sm:p-8 space-y-5"
      >
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-navy-700 mb-2">
            Account Role
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'buyer', title: 'Public User / Buyer', desc: 'Analyze images & track history' },
              { id: 'artisan', title: 'Artisan / Seller', desc: 'Submit crafts & manage studio' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRole(opt.id)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  role === opt.id
                    ? 'border-gold-500 bg-gold-400/10'
                    : 'border-ivory-300 bg-ivory-50 hover:bg-ivory-100'
                }`}
              >
                <p className="text-sm font-bold text-navy-900">{opt.title}</p>
                <p className="text-xs text-navy-700/75">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Priya Nair"
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
            />
          </div>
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
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              Password (min 6 chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              District
            </label>
            <input
              type="text"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="e.g., Varanasi"
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              State
            </label>
            <input
              type="text"
              required
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="e.g., Uttar Pradesh"
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
            />
          </div>
        </div>

        {role === 'artisan' && (
          <div className="grid gap-4 rounded-xl border border-gold-400/40 bg-ivory-50 p-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1">
                Workshop / Guild Name
              </label>
              <input
                type="text"
                value={workshopName}
                onChange={(e) => setWorkshopName(e.target.value)}
                placeholder="e.g., Kashi Looms"
                className="w-full rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1">
                Craft Specialty
              </label>
              <input
                type="text"
                value={craftSpecialty}
                onChange={(e) => setCraftSpecialty(e.target.value)}
                placeholder="e.g., Silk Zari Weaving"
                className="w-full rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1">
                Experience (Years)
              </label>
              <input
                type="number"
                min={1}
                max={75}
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="w-full rounded-lg border border-ivory-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-terracotta-500/40 bg-terracotta-500/10 p-3 text-xs text-terracotta-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-navy-900 to-navy-800 py-3 text-sm font-semibold text-gold-300 hover:brightness-110 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>

        <p className="text-center text-xs text-navy-700/80">
          Already registered?{' '}
          <Link href="/login" className="font-semibold text-terracotta-600 hover:underline">
            Sign in here
          </Link>
        </p>
      </form>
    </div>
  );
}
