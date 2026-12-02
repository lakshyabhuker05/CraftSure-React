'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  PlusCircle,
  Save,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';
import StatusBadge from '@/components/ui/StatusBadge';

export default function ArtisanDashboardPage() {
  const { user, artisanProfile, loading: authLoading, refreshAuth } = useAuth();
  const [products, setProducts] = useState([]);
  const [workshopName, setWorkshopName] = useState('');
  const [craftSpecialty, setCraftSpecialty] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [experienceYears, setExperienceYears] = useState('10');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    if (artisanProfile) {
      setWorkshopName(artisanProfile.workshopName || '');
      setCraftSpecialty(artisanProfile.craftSpecialty || '');
      setDistrict(artisanProfile.district || '');
      setState(artisanProfile.state || '');
      setExperienceYears(String(artisanProfile.experienceYears || 10));
      setBio(artisanProfile.bio || '');
    }
  }, [artisanProfile]);

  useEffect(() => {
    if (user) {
      fetch('/api/products?mine=true')
        .then((r) => r.json())
        .then((d) => setProducts(d.products || []));
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    const res = await fetch('/api/artisans', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        workshopName,
        craftSpecialty,
        district,
        state,
        experienceYears: Number(experienceYears),
        bio,
      }),
    });
    setSaving(false);
    if (res.ok) {
      await refreshAuth();
      setSavedMsg('Artisan profile saved.');
    }
  };

  if (!authLoading && (!user || (user.role !== 'artisan' && user.role !== 'admin'))) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <ShieldAlert className="mx-auto h-10 w-10 text-terracotta-500" />
        <h1 className="font-serif text-2xl font-bold text-navy-900">
          Artisan / Seller Access Required
        </h1>
        <p className="text-sm text-navy-700/80">
          Please sign in with an Artisan account (e.g.{' '}
          <code className="rounded bg-ivory-200 px-1.5 py-0.5">artisan@craftsure.in</code>)
          or register as an Artisan.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-300"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  const totalViews = products.reduce((sum, p) => sum + (p.views || 0), 0);
  const totalMatches = products.reduce((sum, p) => sum + (p.analysisMatchesCount || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-navy-950 p-7 text-ivory-50 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300">
            <Sparkles className="h-3.5 w-3.5" />
            Artisan & Seller Hub
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold">
            {artisanProfile?.workshopName || user?.name || 'Artisan Workspace'}
          </h1>
          <p className="mt-1 text-xs text-ivory-300/80">
            Manage your craft profile, register new ODOP products, and track verification status.
          </p>
        </div>
        <Link
          href="/artisan/submit"
          className="inline-flex items-center gap-2 rounded-xl bg-gold-400 px-5 py-2.5 text-sm font-bold text-navy-950"
        >
          <PlusCircle className="h-4 w-4" />
          Submit New Product
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">Submitted Products</p>
          <p className="mt-2 font-serif text-3xl font-bold text-navy-900">{products.length}</p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">Total Explorer Views</p>
          <p className="mt-2 font-serif text-3xl font-bold text-teal-600">{totalViews}</p>
        </div>
        <div className="rounded-2xl border border-ivory-300 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-navy-700/70">AI Reference Matches</p>
          <p className="mt-2 font-serif text-3xl font-bold text-gold-600">{totalMatches}</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Artisan Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="font-serif text-xl font-bold text-navy-900">
            Artisan Profile Settings
          </h2>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">Workshop Name</label>
            <input
              type="text"
              value={workshopName}
              onChange={(e) => setWorkshopName(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">Craft Specialty</label>
            <input
              type="text"
              value={craftSpecialty}
              onChange={(e) => setCraftSpecialty(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1">District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1">State</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">Years of Experience</label>
            <input
              type="number"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">Craft Heritage Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
            />
          </div>
          {savedMsg && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-600">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-gold-300"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Submitted Products List */}
        <div className="lg:col-span-7 rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-navy-900">
              Your Craft Submissions
            </h2>
            <Link
              href="/artisan/submit"
              className="text-xs font-semibold text-terracotta-600 hover:underline"
            >
              + Add Craft
            </Link>
          </div>
          {products.length === 0 ? (
            <p className="py-10 text-center text-sm text-navy-700/75">
              You have not submitted any products yet.
            </p>
          ) : (
            <div className="space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-ivory-200 bg-ivory-50/70 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-14 w-14 rounded-xl object-cover border border-ivory-300"
                    />
                    <div>
                      <Link
                        href={`/explore/${p.slug}`}
                        className="font-serif text-base font-bold text-navy-900 hover:text-terracotta-600"
                      >
                        {p.name}
                      </Link>
                      <p className="text-xs text-navy-700/75">
                        {p.district}, {p.state} • {p.category}
                      </p>
                      <p className="mt-0.5 flex items-center gap-3 text-[11px] text-navy-700/70">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3 w-3" /> {p.views || 0} views
                        </span>
                        <span>{p.analysisMatchesCount || 0} AI matches</span>
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={p.verificationStatus} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
