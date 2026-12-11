'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { apiFetch } from '@/lib/api';
import { DashboardOverviewResponse } from '@/types';

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-overview', '12m', 'All', ''],
    queryFn: () =>
      apiFetch<DashboardOverviewResponse>(
        '/dashboard/overview?range=12m&category=All&search='
      ),
  });

  if (isLoading || !data) {
    return <div className="text-sm text-slate-500">Loading cohort analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/70">
          <h2 className="text-base font-bold text-slate-900">
            Active User Expansion (12 Months)
          </h2>
          <p className="text-xs text-slate-400 mb-5">
            Monthly active paying seats across all workspaces
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.metrics}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
                <XAxis dataKey="month_label" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="active_users" fill="#5B5CE6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/70">
          <h2 className="text-base font-bold text-slate-900">
            Trial-to-Paid Conversion vs. Churn (%)
          </h2>
          <p className="text-xs text-slate-400 mb-5">
            Funnel efficiency & net logo retention trend
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.metrics}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
                <XAxis dataKey="month_label" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="conversion_rate"
                  name="Conversion %"
                  stroke="#5B5CE6"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="churn_rate"
                  name="Churn %"
                  stroke="#F43F5E"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pricing Tier Breakdown Table */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/70">
        <h3 className="text-base font-bold text-slate-900 mb-4">
          Subscription Tier Economics
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase">
                <th className="pb-3">Tier</th>
                <th className="pb-3">Monthly Recurring Revenue</th>
                <th className="pb-3">Active Workspaces</th>
                <th className="pb-3">MoM Growth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.topPlans.map((plan) => (
                <tr key={plan.id}>
                  <td className="py-3.5 font-semibold text-slate-900">{plan.plan_name}</td>
                  <td className="py-3.5 font-semibold text-[#5B5CE6]">
                    ${Number(plan.mrr).toLocaleString()}
                  </td>
                  <td className="py-3.5 text-slate-600">{plan.active_customers}</td>
                  <td className="py-3.5 text-emerald-600 font-semibold">
                    +{plan.growth_pct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}