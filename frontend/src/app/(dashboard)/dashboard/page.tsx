'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { DashboardOverviewResponse } from '@/types';
import { useDashboardStore } from '@/store/useDashboardStore';
import { KpiRow } from '@/components/KpiRow';
import { RevenueGrowthChart } from '@/components/RevenueGrowthChart';
import { RightChartsColumn } from '@/components/RightChartsColumn';
import { RecentActivityTable } from '@/components/RecentActivityTable';
import { RightUtilityPanel } from '@/components/RightUtilityPanel';

export default function DashboardPage() {
  const { dateRange, activityCategory, searchQuery } = useDashboardStore();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['dashboard-overview', dateRange, activityCategory, searchQuery],
    queryFn: () =>
      apiFetch<DashboardOverviewResponse>(
        `/dashboard/overview?range=${dateRange}&category=${activityCategory}&search=${encodeURIComponent(
          searchQuery
        )}`
      ),
  });

  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200/60" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col xl:flex-row gap-6 items-start">
      {/* Center Main Grid */}
      <div className="flex-1 min-w-0 space-y-6 w-full">
        {/* Row 1: 4 KPI Summary Cards */}
        <KpiRow kpis={data.kpis} />

        {/* Row 2: Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7">
            <RevenueGrowthChart data={data.metrics} />
          </div>
          <div className="lg:col-span-5">
            <RightChartsColumn
              trafficSources={data.trafficSources}
              topPlans={data.topPlans}
            />
          </div>
        </div>

        {/* Row 3: Recent Activity Table */}
        <RecentActivityTable activities={data.activities} />
      </div>

      {/* Right Utility Panel */}
      <RightUtilityPanel
        liveStream={data.liveStream}
        clients={data.clients}
        onRefresh={() => refetch()}
      />
    </div>
  );
}