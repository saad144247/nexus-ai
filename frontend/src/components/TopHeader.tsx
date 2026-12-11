'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  Bell,
  ChevronDown,
  Sparkles,
  LogOut,
  Settings,
  Menu,
} from 'lucide-react';
import { useDashboardStore } from '@/store/useDashboardStore';
import { User } from '@/types';
import { apiFetch } from '@/lib/api';

const titleMap: Record<string, { crumb: string; title: string }> = {
  '/dashboard': { crumb: 'Home > Dashboard', title: 'Revenue overview' },
  '/analytics': { crumb: 'Home > Analytics', title: 'Cohort & funnel analytics' },
  '/projects': { crumb: 'Home > Projects', title: 'Growth initiatives' },
  '/team': { crumb: 'Home > Team', title: 'Workspace members' },
  '/billing': { crumb: 'Home > Billing', title: 'Subscriptions & invoices' },
  '/reports': { crumb: 'Home > Reports', title: 'Executive & AI reports' },
  '/settings': { crumb: 'Home > Settings', title: 'Workspace settings' },
};

export function TopHeader({
  user,
  alertCount = 6,
}: {
  user?: User;
  alertCount?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { searchQuery, setSearchQuery } = useDashboardStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const meta = titleMap[pathname] || {
    crumb: 'Home > Dashboard',
    title: 'Revenue overview',
  };

  const handleOpenMobileSidebar = () => {
    window.dispatchEvent(new Event('nexus:open-sidebar'));
  };

  const handleLogout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  return (
    <header className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#F5F6FA] border-b border-slate-200/70 flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={handleOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="mt-0.5 sm:mt-0 p-2.5 bg-white border border-slate-200/90 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors shrink-0 lg:hidden"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400 truncate">{meta.crumb}</p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5 truncate">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3.5 w-full md:w-auto">
        <div className="relative flex-1 sm:flex-initial sm:w-64 md:w-72 lg:w-80 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search workspace..."
            className="w-full pl-10 pr-3.5 py-2 bg-white border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5B5CE6]/25 focus:border-[#5B5CE6]"
          />
        </div>

        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className="relative p-2.5 bg-white border border-slate-200/90 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0"
          title="Realtime notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#5B5CE6] text-white text-[10px] font-bold flex items-center justify-center">
            {alertCount}
          </span>
        </button>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 sm:gap-2.5 bg-white border border-slate-200/90 px-2.5 sm:px-3 py-1.5 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-[#5B5CE6] font-bold text-xs flex items-center justify-center shrink-0">
              {user?.avatar_url || 'AC'}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-semibold text-slate-900 leading-tight max-w-[120px] truncate">
                {user?.name || 'Alex Carter'}
              </p>
              <p className="text-[11px] text-slate-400 leading-tight max-w-[120px] truncate">
                {user?.role || 'VP of Revenue'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-lg border border-slate-200/80 py-1.5 z-50">
              <div className="px-3.5 py-2 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-900 truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  router.push('/settings');
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <Settings className="w-3.5 h-3.5" /> Workspace Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  router.push('/billing');
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#5B5CE6]" /> Scale Plan Active
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-3.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-slate-100"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}