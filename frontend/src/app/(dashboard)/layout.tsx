'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Sidebar } from '@/components/Sidebar';
import { TopHeader } from '@/components/TopHeader';
import { QuickActionModal } from '@/components/QuickActionModal';
import { useDashboardStore } from '@/store/useDashboardStore';
import { apiFetch } from '@/lib/api';
import { User, Workspace } from '@/types';

export default function ProtectedDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toastMessage } = useDashboardStore();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => apiFetch<{ user: User; workspace: Workspace }>('/auth/me'),
    retry: false,
  });

  useEffect(() => {
    if (isError) {
      router.replace('/login');
    }
  }, [isError, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F6FA] flex items-center justify-center px-4">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-600">
          <div className="w-5 h-5 border-2 border-[#5B5CE6] border-t-transparent rounded-full animate-spin shrink-0" />
          <span>Loading Nexus AI workspace...</span>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return null;
  }

  return (
    <div className="min-h-screen flex bg-[#F5F6FA] overflow-x-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader user={data.user} />
        <main className="flex-1 p-4 sm:p-6 min-w-0">{children}</main>
      </div>

      <QuickActionModal
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['dashboard-overview'] });
          queryClient.invalidateQueries({ queryKey: ['reports'] });
        }}
      />

      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-lg border border-slate-700 text-center sm:text-left">
          {toastMessage}
        </div>
      )}
    </div>
  );
}