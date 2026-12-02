'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminNav';

export default function AdminGiPage() {
  const [giRecords, setGiRecords] = useState([]);
  const [giName, setGiName] = useState('');
  const [giClass, setGiClass] = useState('');
  const [region, setRegion] = useState('');
  const [registryReferenceNote, setRegistryReferenceNote] = useState('');

  const loadGi = async () => {
    const res = await fetch('/api/gi');
    if (res.ok) {
      const d = await res.json();
      setGiRecords(d.giRecords || []);
    }
  };

  useEffect(() => {
    loadGi();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/gi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ giName, giClass, region, registryReferenceNote }),
    });
    if (res.ok) {
      setGiName('');
      setGiClass('');
      setRegion('');
      setRegistryReferenceNote('');
      loadGi();
    }
  };

  const handleDelete = async (id) => {
    await fetch(`/api/gi/${id}`, { method: 'DELETE' });
    loadGi();
  };

  return (
    <AdminShell
      title="GI Reference Registry Management"
      subtitle="Curate Geographical Indication (GI) reference records linked to ODOP crafts."
    >
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="font-serif text-lg font-bold text-navy-900">
          Add GI Reference Record
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            required
            value={giName}
            onChange={(e) => setGiName(e.target.value)}
            placeholder="GI Reference Name"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          />
          <input
            value={giClass}
            onChange={(e) => setGiClass(e.target.value)}
            placeholder="GI Class (e.g., Class 24 Textiles)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          />
          <input
            required
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="Protected District / State Region"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          />
        </div>
        <input
          value={registryReferenceNote}
          onChange={(e) => setRegistryReferenceNote(e.target.value)}
          placeholder="Verification citation or IP India GI Registry reference note"
          className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-gold-300"
        >
          <Plus className="h-4 w-4" />
          Add GI Reference
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {giRecords.map((gi) => (
          <div
            key={gi.id}
            className="flex flex-col justify-between rounded-2xl border border-ivory-300 bg-white p-5 shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase text-gold-600">
                    {gi.giClass}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-navy-900">
                    {gi.giName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(gi.id)}
                  className="rounded-lg border border-terracotta-400/40 p-1.5 text-terracotta-600 hover:bg-terracotta-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 text-xs font-medium text-navy-700/80">{gi.region}</p>
              <p className="mt-2 text-xs text-navy-700/80">{gi.registryReferenceNote}</p>
            </div>
            <p className="mt-3 text-[11px] font-semibold text-teal-600">{gi.giTagStatus}</p>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
