'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminNav';
import StatusBadge from '@/components/ui/StatusBadge';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Handloom & Textiles');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [materials, setMaterials] = useState('');
  const [culturalSignificance, setCulturalSignificance] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    const res = await fetch('/api/products?includeAll=true');
    if (res.ok) {
      const d = await res.json();
      setProducts(d.products || []);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        category,
        district,
        state,
        materials,
        culturalSignificance,
        odopDesignated: true,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setName('');
      setDistrict('');
      setState('');
      setMaterials('');
      setCulturalSignificance('');
      loadProducts();
    }
  };

  const handleStatus = async (id, verificationStatus) => {
    await fetch(`/api/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verificationStatus }),
    });
    loadProducts();
  };

  const handleDelete = async (id) => {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    loadProducts();
  };

  return (
    <AdminShell
      title="ODOP & Reference Product Management"
      subtitle="Add verified ODOP craft records, review artisan submissions, and curate reference entries."
    >
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm space-y-4"
      >
        <h2 className="font-serif text-lg font-bold text-navy-900">
          Add New ODOP Reference Craft
        </h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Craft Name"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          >
            <option>Handloom & Textiles</option>
            <option>Woodcraft & Toys</option>
            <option>Folk Painting</option>
            <option>Pottery & Ceramics</option>
            <option>Metal Craft</option>
            <option>Leather Craft</option>
          </select>
          <input
            required
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="District"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          />
          <input
            required
            value={state}
            onChange={(e) => setState(e.target.value)}
            placeholder="State"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
            placeholder="Materials (comma-separated, e.g., Cotton, Indigo Dye)"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          />
          <input
            value={culturalSignificance}
            onChange={(e) => setCulturalSignificance(e.target.value)}
            placeholder="Cultural significance summary"
            className="rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-gold-300"
        >
          <Plus className="h-4 w-4" />
          {saving ? 'Adding...' : 'Add Verified ODOP Product'}
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-ivory-300 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-ivory-200 text-left text-sm">
          <thead className="bg-ivory-100 text-xs font-bold uppercase text-navy-800">
            <tr>
              <th className="px-4 py-3">Craft</th>
              <th className="px-4 py-3">District / State</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory-200">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 flex items-center gap-3">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-10 w-10 rounded-lg object-cover border border-ivory-300"
                  />
                  <div>
                    <p className="font-bold text-navy-900">{p.name}</p>
                    <p className="text-xs text-navy-700/70">{p.category}</p>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs">
                  {p.district}, {p.state}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.verificationStatus} />
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  {p.verificationStatus !== 'verified' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(p.id, 'verified')}
                      className="rounded-lg bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white"
                    >
                      Verify
                    </button>
                  )}
                  {p.verificationStatus !== 'flagged' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(p.id, 'flagged')}
                      className="rounded-lg border border-gold-500 px-2.5 py-1 text-xs font-semibold text-gold-600"
                    >
                      Flag
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="inline-flex items-center rounded-lg border border-terracotta-400/50 p-1.5 text-terracotta-600 hover:bg-terracotta-500/10"
                    title="Delete Product"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
