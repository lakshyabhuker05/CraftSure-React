'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminNav';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [artisans, setArtisans] = useState([]);

  const loadAll = async () => {
    const res = await fetch('/api/admin/users');
    if (res.ok) {
      const d = await res.json();
      setUsers(d.users || []);
      setArtisans(d.artisans || []);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleUserStatus = async (u) => {
    await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: u.id,
        status: u.status === 'active' ? 'suspended' : 'active',
      }),
    });
    loadAll();
  };

  const toggleArtisanVerified = async (a) => {
    await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        artisanId: a.id,
        verifiedArtisan: !a.verifiedArtisan,
      }),
    });
    loadAll();
  };

  return (
    <AdminShell
      title="User & Artisan Management"
      subtitle="Manage platform accounts, role status, and regional artisan profile verifications."
    >
      <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm space-y-4">
        <h2 className="font-serif text-xl font-bold text-navy-900">
          Registered Users ({users.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-ivory-200 text-left text-sm">
            <thead className="bg-ivory-100 text-xs font-bold uppercase text-navy-800">
              <tr>
                <th className="px-4 py-2.5">Name / Email</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Location</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900">{u.name}</p>
                    <p className="text-xs text-navy-700/70">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 uppercase text-xs font-bold text-gold-600">
                    {u.role}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {u.district}, {u.state}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    <span
                      className={
                        u.status === 'active' ? 'text-teal-600' : 'text-terracotta-600'
                      }
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleUserStatus(u)}
                      className="rounded-lg border border-ivory-300 px-3 py-1 text-xs font-semibold hover:bg-ivory-100"
                    >
                      {u.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-sm space-y-4">
        <h2 className="font-serif text-xl font-bold text-navy-900">
          Artisan Profiles ({artisans.length})
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {artisans.map((a) => (
            <div
              key={a.id}
              className="rounded-xl border border-ivory-200 bg-ivory-50 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <p className="font-serif text-base font-bold text-navy-900">{a.name}</p>
                <p className="text-xs font-semibold text-terracotta-600">{a.workshopName}</p>
                <p className="text-xs text-navy-700/75 mt-1">
                  {a.district}, {a.state} • {a.craftSpecialty}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleArtisanVerified(a)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  a.verifiedArtisan
                    ? 'bg-teal-600 text-white'
                    : 'border border-gold-500 text-gold-600 bg-white'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {a.verifiedArtisan ? 'Verified Artisan (Click to Revoke)' : 'Verify Artisan'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
