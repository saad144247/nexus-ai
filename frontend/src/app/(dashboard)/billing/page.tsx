'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { ClientItem, PlanSubscription, Workspace } from '@/types';
import { useDashboardStore } from '@/store/useDashboardStore';

export default function BillingPage() {
  const { showToast } = useDashboardStore();
  const { data, refetch } = useQuery({
    queryKey: ['billing'],
    queryFn: () =>
      apiFetch<{
        workspace: Workspace;
        subscriptions: PlanSubscription[];
        clients: ClientItem[];
      }>('/billing'),
  });

  const switchPlan = async (plan: string) => {
    await apiFetch('/billing/plan', {
      method: 'PATCH',
      body: JSON.stringify({ plan }),
    });
    showToast(`Workspace subscription updated to ${plan}`);
    refetch();
  };

  if (!data) return <div className="text-sm text-slate-500">Loading billing...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#5B5CE6]">
            Current Workspace Plan
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-1">
            Nexus AI {data.workspace.plan} Edition
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Billing contact: {data.workspace.billing_email} • Next invoice Nov 01, 2026
          </p>
        </div>

        <div className="flex gap-2">
          {['Growth', 'Scale', 'Enterprise'].map((tier) => (
            <button
              key={tier}
              onClick={() => switchPlan(tier)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                data.workspace.plan === tier
                  ? 'bg-[#5B5CE6] text-white'
                  : 'bg-[#F5F6FA] text-slate-700 hover:bg-slate-200'
              }`}
            >
              {data.workspace.plan === tier ? `${tier} (Active)` : `Switch to ${tier}`}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Invoices */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70">
        <h3 className="text-base font-bold text-slate-900 mb-4">
          Enterprise & Scale Customer Accounts
        </h3>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase">
              <th className="pb-3">Client</th>
              <th className="pb-3">Billing Email</th>
              <th className="pb-3">Tier</th>
              <th className="pb-3 text-right">Monthly MRR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.clients.map((c) => (
              <tr key={c.id}>
                <td className="py-3.5 font-semibold text-slate-900">{c.name}</td>
                <td className="py-3.5 text-slate-500">{c.contact_email}</td>
                <td className="py-3.5">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-[#5B5CE6] text-xs font-semibold">
                    {c.plan}
                  </span>
                </td>
                <td className="py-3.5 text-right font-bold text-slate-900">
                  ${Number(c.mrr).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}