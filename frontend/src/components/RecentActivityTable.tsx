'use client';

import React from 'react';
import { ActivityItem } from '@/types';
import {
  ActivityCategoryFilter,
  useDashboardStore,
} from '@/store/useDashboardStore';

const statusBadgeStyles: Record<string, string> = {
  Completed: 'bg-emerald-50 text-emerald-700',
  Active: 'bg-indigo-50 text-[#5B5CE6]',
  'Requires attention': 'bg-amber-50 text-amber-700',
  Churned: 'bg-rose-50 text-rose-700',
};

export function RecentActivityTable({
  activities,
}: {
  activities: ActivityItem[];
}) {
  const { activityCategory, setActivityCategory } = useDashboardStore();
  const tabs: ActivityCategoryFilter[] = ['All', 'Billing', 'Product'];

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/70 shadow-xs min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-5">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900">Recent activity</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Latest user and billing events
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[#F5F6FA] p-1 rounded-xl overflow-x-auto max-w-full">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActivityCategory(tab)}
              className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                activityCategory === tab
                  ? 'bg-[#5B5CE6] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[540px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <th className="pb-3 pr-3 sm:pr-4">User</th>
              <th className="pb-3 px-3 sm:px-4">Action</th>
              <th className="pb-3 px-3 sm:px-4">Plan</th>
              <th className="pb-3 px-3 sm:px-4">Date</th>
              <th className="pb-3 pl-3 sm:pl-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {activities.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                  No matching activity events found.
                </td>
              </tr>
            ) : (
              activities.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 sm:py-3.5 pr-3 sm:pr-4">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <div
                        className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${item.avatar_color}`}
                      >
                        {item.user_initials}
                      </div>
                      <span className="font-semibold text-slate-800 whitespace-nowrap">
                        {item.user_name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 sm:py-3.5 px-3 sm:px-4 text-slate-600 whitespace-nowrap">
                    {item.action}
                  </td>
                  <td className="py-3 sm:py-3.5 px-3 sm:px-4">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 whitespace-nowrap">
                      {item.plan}
                    </span>
                  </td>
                  <td className="py-3 sm:py-3.5 px-3 sm:px-4 text-xs text-slate-400 whitespace-nowrap">
                    {item.event_date}
                  </td>
                  <td className="py-3 sm:py-3.5 pl-3 sm:pl-4 text-right whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                        statusBadgeStyles[item.status] ||
                        'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}