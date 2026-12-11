'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, FileSpreadsheet } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { ReportItem } from '@/types';
import { useDashboardStore } from '@/store/useDashboardStore';

export default function ReportsPage() {
  const { openModal } = useDashboardStore();
  const { data: reports = [] } = useQuery({
    queryKey: ['reports'],
    queryFn: () => apiFetch<ReportItem[]>('/reports'),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Saved Revenue & AI Forecast Reports
          </h2>
          <p className="text-xs text-slate-400">
            Persisted snapshots generated from your live PostgreSQL warehouse
          </p>
        </div>

        <button
          onClick={() => openModal('report')}
          className="px-4 py-2.5 rounded-xl bg-[#5B5CE6] text-white text-xs font-semibold hover:bg-indigo-600 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> New Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reports.map((r) => (
          <div
            key={r.id}
            className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#5B5CE6]">
                  {r.report_type}
                </span>
                <span className="text-xs text-slate-400">{r.date_range}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#5B5CE6]" />
                {r.title}
              </h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                {r.summary}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400">Projected Target MRR</span>
              <span className="font-bold text-emerald-600">
                ${Number(r.projected_mrr).toLocaleString()}/mo
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}