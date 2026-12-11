'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { MetricPoint } from '@/types';
import { DateRangeFilter, useDashboardStore } from '@/store/useDashboardStore';

export function RevenueGrowthChart({ data }: { data: MetricPoint[] }) {
  const { dateRange, setDateRange } = useDashboardStore();

  const filters: { key: DateRangeFilter; label: string }[] = [
    { key: '12m', label: 'Last 12 months' },
    { key: 'quarter', label: 'Quarter' },
    { key: 'custom', label: 'Custom' },
  ];

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/70 shadow-xs flex flex-col justify-between h-full min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">Revenue growth</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Month-over-month ARR trend
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#F5F6FA] p-1 rounded-xl overflow-x-auto max-w-full">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setDateRange(f.key)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                dateRange === f.key
                  ? 'bg-[#5B5CE6] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-56 sm:h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="nexusRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#5B5CE6" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#5B5CE6" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
            <XAxis
              dataKey="month_label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1E1B4B',
                border: 'none',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '12px',
              }}
              formatter={(value: number) => [`$${value.toLocaleString()} MRR`, 'Revenue']}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#5B5CE6"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#nexusRevenueGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}