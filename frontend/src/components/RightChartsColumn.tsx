'use client';

import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from 'recharts';
import { PlanSubscription, TrafficSource } from '@/types';

export function RightChartsColumn({
  trafficSources,
  topPlans,
}: {
  trafficSources: TrafficSource[];
  topPlans: PlanSubscription[];
}) {
  const barData = topPlans.map((p) => ({
    name: p.plan_name,
    mrr: Number(p.mrr),
  }));

  return (
    <div className="space-y-4 min-w-0">
      {/* Top Card: Traffic Sources Donut */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 shadow-xs min-w-0">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 truncate">Traffic sources</h3>
            <p className="text-xs text-slate-400 truncate">Sessions by channel</p>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-[#5B5CE6] shrink-0">
            This week
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-32 h-32 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={trafficSources}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={38}
                  outerRadius={54}
                  paddingAngle={4}
                  stroke="none"
                >
                  {trafficSources.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-base font-bold text-slate-900">62%</span>
              <span className="text-[10px] font-medium text-slate-400">Organic</span>
            </div>
          </div>

          <div className="space-y-2 flex-1 w-full min-w-0">
            {trafficSources.map((src) => (
              <div key={src.name} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: src.color }}
                  />
                  <span className="text-slate-600 truncate">{src.name}</span>
                </div>
                <span className="font-semibold text-slate-900 shrink-0">({src.value}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Card: Top Plans Vertical Bar Chart */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 shadow-xs min-w-0">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 truncate">Top plans</h3>
            <p className="text-xs text-slate-400 truncate">MRR by pricing tier</p>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 shrink-0">
            This month
          </span>
        </div>

        <div className="h-36 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 11 }}
              />
              <Tooltip
                cursor={{ fill: '#F5F6FA' }}
                contentStyle={{
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: '#1E1B4B',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'MRR']}
              />
              <Bar dataKey="mrr" fill="#5B5CE6" radius={[8, 8, 8, 8]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}