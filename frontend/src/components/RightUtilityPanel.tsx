'use client';

import React, { useState } from 'react';
import {
  Zap,
  Plus,
  TrendingUp,
  Upload,
  Sparkles,
  ArrowUpRight,
  Radio,
} from 'lucide-react';
import { ClientItem } from '@/types';
import { useDashboardStore } from '@/store/useDashboardStore';
import { apiFetch } from '@/lib/api';

interface RightUtilityPanelProps {
  liveStream: {
    checkout: number;
    trial: number;
    chargeback: number;
  };
  clients: ClientItem[];
  onRefresh: () => void;
}

export function RightUtilityPanel({
  liveStream,
  clients,
  onRefresh,
}: RightUtilityPanelProps) {
  const { openModal, showToast } = useDashboardStore();
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const handleSimulateLive = async () => {
    try {
      setBusyAction('live');
      await apiFetch('/dashboard/live-event', {
        method: 'POST',
        body: JSON.stringify({ eventType: 'checkout' }),
      });
      showToast('Live checkout streamed (+$299 MRR recorded)');
      onRefresh();
    } catch (e: unknown) {
      showToast((e as Error).message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleAiRecommendation = async (
    actionType: 'retarget_churned' | 'increase_growth_pricing'
  ) => {
    try {
      setBusyAction(actionType);
      const res = await apiFetch<{ message: string }>('/dashboard/ai-action', {
        method: 'POST',
        body: JSON.stringify({ actionType }),
      });
      showToast(res.message);
      onRefresh();
    } catch (e: unknown) {
      showToast((e as Error).message);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <aside className="w-full xl:w-80 shrink-0 space-y-4 min-w-0">
      {/* 1. Live Notifications */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 shadow-xs min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <h3 className="text-sm font-bold text-slate-900 truncate">
              Live notifications
            </h3>
          </div>
          <button
            type="button"
            onClick={handleSimulateLive}
            disabled={busyAction === 'live'}
            className="text-[11px] font-semibold text-[#5B5CE6] hover:underline flex items-center gap-1 shrink-0"
          >
            <Radio className="w-3 h-3" />
            {busyAction === 'live' ? 'Streaming...' : '+ Simulate'}
          </button>
        </div>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Realtime stream • Trailing 60 seconds
        </p>

        <div className="flex flex-wrap gap-2 mt-3.5">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
            + {liveStream.checkout} new checkouts
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-[#5B5CE6]">
            {liveStream.trial} trials started
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
            {liveStream.chargeback} chargeback
          </span>
        </div>
      </div>

      {/* 2. Quick Actions */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 shadow-xs min-w-0">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Quick actions</h3>
            <p className="text-[11px] text-slate-400">Ship faster</p>
          </div>
          <Zap className="w-4 h-4 text-[#5B5CE6]" />
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => openModal('report')}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#5B5CE6] text-white text-xs font-semibold hover:bg-indigo-600 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Plus className="w-4 h-4 shrink-0" /> New report
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => openModal('forecast')}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] text-slate-800 text-xs font-semibold hover:bg-slate-200/70 transition-colors"
          >
            <span className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#5B5CE6] shrink-0" /> Generate forecast
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => openModal('import')}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F5F6FA] text-slate-800 text-xs font-semibold hover:bg-slate-200/70 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#5B5CE6] shrink-0" /> Import data
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        </div>
      </div>

      {/* 3. AI Insights */}
      <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#5B5CE6] via-[#6366F1] to-purple-600 text-white shadow-md shadow-indigo-500/20 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          <h3 className="text-sm font-bold">AI insights</h3>
        </div>
        <p className="text-xs leading-relaxed text-indigo-50">
          Revenue increased 12% this week. Driven primarily by upgrades on the
          Growth plan. Trial-to-paid conversion improved by 0.9 percentage points
          compared to last week.
        </p>

        <div className="mt-4 pt-3.5 border-t border-white/15">
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-2">
            Next best action
          </p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => handleAiRecommendation('retarget_churned')}
              disabled={busyAction === 'retarget_churned'}
              className="w-full text-left px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
            >
              {busyAction === 'retarget_churned'
                ? 'Launching campaign...'
                : 'Retarget cancelled users'}
            </button>
            <button
              type="button"
              onClick={() => handleAiRecommendation('increase_growth_pricing')}
              disabled={busyAction === 'increase_growth_pricing'}
              className="w-full text-left px-3 py-2 rounded-xl bg-white text-[#5B5CE6] hover:bg-indigo-50 text-xs font-semibold transition-colors"
            >
              {busyAction === 'increase_growth_pricing'
                ? 'Applying pricing lift...'
                : 'Increase Growth pricing 5%'}
            </button>
          </div>
        </div>
      </div>

      {/* 4. Top Clients */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/70 shadow-xs min-w-0">
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-sm font-bold text-slate-900">Top Clients</h3>
          <span className="text-xs text-slate-400">MRR</span>
        </div>

        <div className="space-y-3">
          {clients.slice(0, 3).map((client) => (
            <div
              key={client.id}
              className="flex items-center justify-between gap-2 p-2 rounded-xl hover:bg-slate-50 transition-colors min-w-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${client.avatar_bg}`}
                >
                  {client.avatar_initials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {client.name}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">{client.plan}</p>
                </div>
              </div>
              <span className="text-xs font-bold text-slate-900 shrink-0">
                ${Number(client.mrr).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}