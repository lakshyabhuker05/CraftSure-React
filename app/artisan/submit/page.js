'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';

export default function ArtisanSubmitPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Handloom & Textiles');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [materials, setMaterials] = useState('');
  const [techniques, setTechniques] = useState('');
  const [culturalSignificance, setCulturalSignificance] = useState('');
  const [odopDesignated, setOdopDesignated] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!authLoading && (!user || (user.role !== 'artisan' && user.role !== 'admin'))) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <ShieldAlert className="mx-auto h-10 w-10 text-terracotta-500" />
        <h1 className="font-serif text-2xl font-bold text-navy-900">
          Artisan Login Required
        </h1>
        <p className="text-sm text-navy-700/80">
          Sign in as an Artisan or Admin to submit handicraft products for verification.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-gold-300"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('category', category);
      fd.append('district', district);
      fd.append('state', state);
      fd.append('materials', materials);
      fd.append('techniques', techniques);
      fd.append('culturalSignificance', culturalSignificance);
      fd.append('odopDesignated', String(odopDesignated));
      if (imageFile) fd.append('image', imageFile);

      const res = await fetch('/api/products', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Submission failed.');
        setSubmitting(false);
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        router.push(user?.role === 'admin' ? '/admin/products' : '/artisan/dashboard');
      }, 1000);
    } catch {
      setError('Network error submitting product.');
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <Link
          href="/artisan/dashboard"
          className="text-xs font-semibold text-navy-700 hover:text-terracotta-600"
        >
          ← Back to Artisan Hub
        </Link>
        <h1 className="mt-2 font-serif text-3xl font-bold text-navy-900">
          Register Handicraft Product for Verification
        </h1>
        <p className="mt-1 text-sm text-navy-700/80">
          Provide accurate craft origin, materials, and production techniques. Submitted
          products enter the administrator review queue.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-premium sm:p-8 space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Varanasi Kadwa Silk Dupatta"
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">
              Craft Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm"
            >
              <option>Handloom & Textiles</option>
              <option>Woodcraft & Toys</option>
              <option>Folk Painting</option>
              <option>Pottery & Ceramics</option>
              <option>Metal Craft</option>
              <option>Leather Craft</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">
              District *
            </label>
            <input
              type="text"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="e.g., Varanasi"
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1">
              State *
            </label>
            <input
              type="text"
              required
              value={state}
              onChange={(e) => setState(e.target.value)}
              placeholder="e.g., Uttar Pradesh"
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1">
            Traditional Materials (comma-separated) *
          </label>
          <input
            type="text"
            required
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
            placeholder="e.g., Mulberry Silk, Tested Gold Zari"
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1">
            Production Techniques (comma-separated)
          </label>
          <input
            type="text"
            value={techniques}
            onChange={(e) => setTechniques(e.target.value)}
            placeholder="e.g., Pit-Loom Brocade, Kadhua Weave"
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1">
            Cultural Significance & Description
          </label>
          <textarea
            rows={3}
            value={culturalSignificance}
            onChange={(e) => setCulturalSignificance(e.target.value)}
            placeholder="Describe motif heritage, weaving duration, and regional history..."
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            Product Photograph (JPG, PNG, WebP)
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-ivory-300 bg-ivory-50 p-4 hover:border-gold-500">
            <ImagePlus className="h-6 w-6 text-gold-600" />
            <span className="text-xs text-navy-800">
              {imageFile ? imageFile.name : 'Click to attach craft photograph'}
            </span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setImageFile(f);
                  setPreview(URL.createObjectURL(f));
                }
              }}
            />
          </label>
          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="mt-3 h-36 rounded-xl object-cover border border-ivory-300"
            />
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-navy-800">
          <input
            type="checkbox"
            checked={odopDesignated}
            onChange={(e) => setOdopDesignated(e.target.checked)}
          />
          This craft belongs to a district&apos;s ODOP product cluster
        </label>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-terracotta-500/40 bg-terracotta-500/10 p-3 text-xs text-terracotta-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-teal-500/40 bg-teal-500/10 p-3 text-xs text-teal-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Submitted! Redirecting to dashboard...
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-3 text-sm font-semibold text-gold-300 hover:bg-navy-800 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Submitting Product...' : 'Submit Product for Verification'}
        </button>
      </form>
    </div>
  );
}
