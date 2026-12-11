'use client';

import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { User, Workspace } from '@/types';
import { useDashboardStore } from '@/store/useDashboardStore';

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useDashboardStore();
  const { data } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => apiFetch<{ user: User; workspace: Workspace }>('/auth/me'),
  });

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [notifyWeeklyDigest, setNotifyWeeklyDigest] = useState(true);
  const [notifyFailedPayments, setNotifyFailedPayments] = useState(true);

  useEffect(() => {
    if (data) {
      setName(data.user.name);
      setRole(data.user.role);
      setWorkspaceName(data.workspace.name);
      setBillingEmail(data.workspace.billing_email);
      setNotifyWeeklyDigest(data.user.notify_weekly_digest ?? true);
      setNotifyFailedPayments(data.user.notify_failed_payments ?? true);
    }
  }, [data]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/settings', {
      method: 'PATCH',
      body: JSON.stringify({
        name,
        role,
        workspaceName,
        billingEmail,
        notifyWeeklyDigest,
        notifyFailedPayments,
      }),
    });
    queryClient.invalidateQueries({ queryKey: ['auth-me'] });
    showToast('Settings saved to PostgreSQL');
  };

  return (
    <div className="max-w-2xl bg-white rounded-2xl p-6 border border-slate-200/70">
      <h2 className="text-base font-bold text-slate-900 mb-1">
        Profile & Workspace Configuration
      </h2>
      <p className="text-xs text-slate-400 mb-6">
        Manage your executive profile, billing contact, and alert thresholds
      </p>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Job Title
            </label>
            <input
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Workspace Name
            </label>
            <input
              required
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Billing Email
            </label>
            <input
              type="email"
              required
              value={billingEmail}
              onChange={(e) => setBillingEmail(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="pt-2 space-y-2.5">
          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={notifyWeeklyDigest}
              onChange={(e) => setNotifyWeeklyDigest(e.target.checked)}
              className="rounded text-[#5B5CE6]"
            />
            Send weekly ARR & cohort digest every Monday at 08:00
          </label>
          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={notifyFailedPayments}
              onChange={(e) => setNotifyFailedPayments(e.target.checked)}
              className="rounded text-[#5B5CE6]"
            />
            Alert immediately on failed Growth/Scale subscription payments
          </label>
        </div>

        <div className="pt-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#5B5CE6] text-white text-xs font-semibold hover:bg-indigo-600"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}