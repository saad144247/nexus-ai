'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useDashboardStore } from '@/store/useDashboardStore';
import { apiFetch } from '@/lib/api';

export function QuickActionModal({ onSuccess }: { onSuccess: () => void }) {
  const { activeModal, closeModal, showToast } = useDashboardStore();
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [projectedMrr, setProjectedMrr] = useState('142500');
  const [clientName, setClientName] = useState('');
  const [plan, setPlan] = useState<'Starter' | 'Growth' | 'Scale' | 'Enterprise'>('Scale');
  const [mrr, setMrr] = useState('4500');
  const [submitting, setSubmitting] = useState(false);

  if (!activeModal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (activeModal === 'report' || activeModal === 'forecast') {
        await apiFetch('/reports', {
          method: 'POST',
          body: JSON.stringify({
            title:
              title ||
              (activeModal === 'forecast'
                ? 'Q4 AI ARR Expansion Forecast'
                : 'Board Revenue & Cohort Brief'),
            report_type: activeModal === 'forecast' ? 'AI Forecast' : 'Revenue Audit',
            date_range: 'Next 90 Days',
            summary:
              summary ||
              'Automated PostgreSQL cohort analysis projecting +14.8% net MRR expansion.',
            projected_mrr: Number(projectedMrr),
          }),
        });
        showToast(
          activeModal === 'forecast'
            ? 'AI Forecast generated and saved to Reports!'
            : 'Executive report saved to PostgreSQL!'
        );
      } else if (activeModal === 'import') {
        const res = await apiFetch<{ message: string }>('/dashboard/import-data', {
          method: 'POST',
          body: JSON.stringify({
            clientName,
            plan,
            mrr: Number(mrr),
          }),
        });
        showToast(res.message);
      }
      setTitle('');
      setSummary('');
      setClientName('');
      onSuccess();
      closeModal();
    } catch (err: unknown) {
      showToast((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900">
            {activeModal === 'report' && 'Create Executive Report'}
            {activeModal === 'forecast' && 'Generate AI Revenue Forecast'}
            {activeModal === 'import' && 'Import Customer / Stripe Data'}
          </h3>
          <button
            onClick={closeModal}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {activeModal === 'import' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Account / Company Name
                </label>
                <input
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Hyperion AI"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5B5CE6]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pricing Tier
                  </label>
                  <select
                    value={plan}
                    onChange={(e) =>
                      setPlan(e.target.value as 'Starter' | 'Growth' | 'Scale' | 'Enterprise')
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="Starter">Starter</option>
                    <option value="Growth">Growth</option>
                    <option value="Scale">Scale</option>
                    <option value="Enterprise">Enterprise</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Monthly MRR ($)
                  </label>
                  <input
                    required
                    type="number"
                    value={mrr}
                    onChange={(e) => setMrr(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Report Title
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    activeModal === 'forecast'
                      ? 'Q4 ARR Expansion Simulation'
                      : 'Monthly SaaS Metrics Summary'
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5B5CE6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Projected MRR Target ($)
                </label>
                <input
                  required
                  type="number"
                  value={projectedMrr}
                  onChange={(e) => setProjectedMrr(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Key Insights & Notes
                </label>
                <textarea
                  required
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Highlight upgrade velocity, net dollar retention, and churn drivers..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#5B5CE6]"
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#5B5CE6] text-white hover:bg-indigo-600 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save to Database'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}