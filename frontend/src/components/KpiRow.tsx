'use client';

import React from 'react';
import { DashboardOverviewResponse } from '@/types';

interface KpiRowProps {
  kpis: DashboardOverviewResponse['kpis'];
}

export function KpiRow({ kpis }: KpiRowProps) {
  const cards = [
    {
      label: 'REVENUE',
      value: `$${kpis.revenue.toLocaleString()}`,
      subtitle: 'MRR across all plans',
      badge: kpis.revenueDelta,
      badgeStyle: 'bg-emerald-50 text-emerald-600',
      barColor: 'bg-[#5B5CE6]',
      bars: [40, 52, 48, 66, 74, 82, 95],
    },
    {
      label: 'ACTIVE USERS',
      value: kpis.activeUsers.toLocaleString(),
      subtitle: 'Last 30 days',
      badge: kpis.activeUsersDelta,
      badgeStyle: 'bg-sky-50 text-sky-600',
      barColor: 'bg-sky-400',
      bars: [45, 50, 58, 62, 70, 78, 88],
    },
    {
      label: 'CONVERSION RATE',
      value: `${Number(kpis.conversionRate).toFixed(1)}%`,
      subtitle: 'Visitor -> trial -> paid',
      badge: kpis.conversionDelta,
      badgeStyle: 'bg-indigo-50 text-[#5B5CE6]',
      barColor: 'bg-indigo-400',
      bars: [38, 44, 55, 60, 68, 76, 85],
    },
    {
      label: 'CHURN',
      value: `${Number(kpis.churnRate).toFixed(1)}%`,
      subtitle: 'Net logo churn',
      badge: kpis.churnDelta,
      badgeStyle: 'bg-purple-50 text-purple-600',
      barColor: 'bg-purple-400',
      bars: [85, 76, 70, 64, 56, 48, 40],
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 shadow-xs flex flex-col justify-between min-w-0"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase truncate">
              {card.label}
            </span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${card.badgeStyle}`}
            >
              {card.badge}
            </span>
          </div>

          <div className="mt-2.5 min-w-0">
            <div className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
              {card.value}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 truncate">{card.subtitle}</p>
          </div>

          <div className="flex items-end gap-1.5 h-7 mt-4">
            {card.bars.map((height, idx) => (
              <div
                key={idx}
                style={{ height: `${height}%` }}
                className={`flex-1 rounded-full opacity-85 ${card.barColor}`}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}