'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { TeamMember } from '@/types';
import { useDashboardStore } from '@/store/useDashboardStore';

export default function TeamPage() {
  const { showToast } = useDashboardStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Revenue Analyst');
  const [department, setDepartment] = useState('Finance');

  const { data: members = [], refetch } = useQuery({
    queryKey: ['team'],
    queryFn: () => apiFetch<TeamMember[]>('/team'),
  });

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/team', {
      method: 'POST',
      body: JSON.stringify({ name, email, role, department }),
    });
    setName('');
    setEmail('');
    showToast(`Invitation sent to ${email}`);
    refetch();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/70">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          Active Workspace Members ({members.length})
        </h2>
        <div className="divide-y divide-slate-100">
          {members.map((m) => (
            <div key={m.id} className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center ${m.avatar_bg}`}
                >
                  {m.initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{m.name}</p>
                  <p className="text-xs text-slate-400">{m.email}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-700">{m.role}</p>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    m.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {m.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 h-fit">
        <h3 className="text-base font-bold text-slate-900 mb-1">Invite Teammate</h3>
        <p className="text-xs text-slate-400 mb-4">
          Grant workspace access to revenue & product leads
        </p>
        <form onSubmit={handleInvite} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Priya Nair"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="priya@nexusai.io"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Role
            </label>
            <input
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Department
            </label>
            <input
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#5B5CE6] text-white text-xs font-semibold hover:bg-indigo-600 flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" /> Send Workspace Invite
          </button>
        </form>
      </div>
    </div>
  );
}