export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar_url: string;
  notify_weekly_digest?: boolean;
  notify_failed_payments?: boolean;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  plan: string;
  billing_email: string;
}

export interface MetricPoint {
  id: string;
  month_label: string;
  month_order: number;
  quarter: string;
  revenue: number;
  arr: number;
  active_users: number;
  conversion_rate: string;
  churn_rate: string;
}

export interface TrafficSource {
  name: string;
  value: number;
  color: string;
}

export interface PlanSubscription {
  id: string;
  plan_name: string;
  mrr: number;
  active_customers: number;
  growth_pct: string;
  status: string;
  billing_cycle: string;
  next_invoice_date: string;
}

export interface ActivityItem {
  id: string;
  user_name: string;
  user_initials: string;
  avatar_color: string;
  action: string;
  category: 'Billing' | 'Product';
  plan: string;
  event_date: string;
  status: string;
}

export interface ClientItem {
  id: string;
  name: string;
  contact_email: string;
  plan: string;
  mrr: number;
  avatar_initials: string;
  avatar_bg: string;
  status: string;
}

export interface DashboardOverviewResponse {
  kpis: {
    revenue: number;
    revenueDelta: string;
    activeUsers: number;
    activeUsersDelta: string;
    conversionRate: number;
    conversionDelta: string;
    churnRate: number;
    churnDelta: string;
  };
  metrics: MetricPoint[];
  trafficSources: TrafficSource[];
  topPlans: PlanSubscription[];
  activities: ActivityItem[];
  clients: ClientItem[];
  liveStream: {
    checkout: number;
    trial: number;
    chargeback: number;
  };
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  owner_name: string;
  status: string;
  progress: number;
  arr_impact: number;
  due_date: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: string;
  initials: string;
  avatar_bg: string;
  joined_at: string;
}

export interface ReportItem {
  id: string;
  title: string;
  report_type: string;
  date_range: string;
  summary: string;
  projected_mrr: number;
  created_at: string;
}