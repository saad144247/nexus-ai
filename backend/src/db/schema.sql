CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS activities CASCADE;
DROP TABLE IF EXISTS metrics CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS team_members CASCADE;
DROP TABLE IF EXISTS reports CASCADE;
DROP TABLE IF EXISTS workspaces CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(60) NOT NULL DEFAULT 'Founder & CEO',
  avatar_url TEXT,
  notify_weekly_digest BOOLEAN NOT NULL DEFAULT TRUE,
  notify_failed_payments BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(140) NOT NULL,
  slug VARCHAR(140) UNIQUE NOT NULL,
  plan VARCHAR(40) NOT NULL DEFAULT 'Scale',
  billing_email VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  plan_name VARCHAR(60) NOT NULL,
  mrr INTEGER NOT NULL,
  active_customers INTEGER NOT NULL,
  growth_pct NUMERIC(5,2) NOT NULL DEFAULT 12.5,
  status VARCHAR(40) NOT NULL DEFAULT 'Active',
  billing_cycle VARCHAR(30) NOT NULL DEFAULT 'Monthly',
  next_invoice_date VARCHAR(40) NOT NULL DEFAULT 'Nov 01, 2026',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  month_label VARCHAR(12) NOT NULL,
  month_order INTEGER NOT NULL,
  quarter VARCHAR(8) NOT NULL,
  revenue INTEGER NOT NULL,
  arr INTEGER NOT NULL,
  active_users INTEGER NOT NULL,
  conversion_rate NUMERIC(4,2) NOT NULL,
  churn_rate NUMERIC(4,2) NOT NULL,
  organic_pct INTEGER NOT NULL DEFAULT 62,
  paid_pct INTEGER NOT NULL DEFAULT 24,
  referral_pct INTEGER NOT NULL DEFAULT 14
);

CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name VARCHAR(140) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  plan VARCHAR(40) NOT NULL,
  mrr INTEGER NOT NULL,
  avatar_initials VARCHAR(8) NOT NULL,
  avatar_bg VARCHAR(80) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_name VARCHAR(120) NOT NULL,
  user_initials VARCHAR(8) NOT NULL,
  avatar_color VARCHAR(80) NOT NULL,
  action VARCHAR(200) NOT NULL,
  category VARCHAR(30) NOT NULL CHECK (category IN ('Billing', 'Product')),
  plan VARCHAR(60) NOT NULL,
  event_date VARCHAR(60) NOT NULL,
  status VARCHAR(40) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  event_type VARCHAR(40) NOT NULL CHECK (event_type IN ('checkout', 'trial', 'chargeback')),
  label VARCHAR(160) NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name VARCHAR(140) NOT NULL,
  description TEXT NOT NULL,
  owner_name VARCHAR(120) NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'In Progress',
  progress INTEGER NOT NULL DEFAULT 50,
  arr_impact INTEGER NOT NULL DEFAULT 0,
  due_date VARCHAR(40) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(60) NOT NULL,
  department VARCHAR(60) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  initials VARCHAR(8) NOT NULL,
  avatar_bg VARCHAR(80) NOT NULL,
  joined_at VARCHAR(40) NOT NULL DEFAULT 'Jan 2025'
);

CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  report_type VARCHAR(60) NOT NULL,
  date_range VARCHAR(60) NOT NULL,
  summary TEXT NOT NULL,
  projected_mrr INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);