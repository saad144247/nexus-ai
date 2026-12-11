import { create } from 'zustand';

export type DateRangeFilter = '12m' | 'quarter' | 'custom';
export type ActivityCategoryFilter = 'All' | 'Billing' | 'Product';
export type QuickModalType = 'report' | 'forecast' | 'import' | null;

interface DashboardState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  dateRange: DateRangeFilter;
  setDateRange: (r: DateRangeFilter) => void;
  activityCategory: ActivityCategoryFilter;
  setActivityCategory: (c: ActivityCategoryFilter) => void;
  activeModal: QuickModalType;
  openModal: (type: QuickModalType) => void;
  closeModal: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  searchQuery: '',
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  dateRange: '12m',
  setDateRange: (dateRange) => set({ dateRange }),
  activityCategory: 'All',
  setActivityCategory: (activityCategory) => set({ activityCategory }),
  activeModal: null,
  openModal: (activeModal) => set({ activeModal }),
  closeModal: () => set({ activeModal: null }),
  toastMessage: null,
  showToast: (msg) => {
    set({ toastMessage: msg });
    setTimeout(() => {
      set((state) => (state.toastMessage === msg ? { toastMessage: null } : state));
    }, 4000);
  },
}));