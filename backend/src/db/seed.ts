import bcrypt from 'bcryptjs';
import { pool } from '../config/db';

export async function seedDatabase(closePool = true) {
  try {
    const passwordHash = await bcrypt.hash('Demo1234!', 10);

    // 1. Seed Demo User
    const userRes = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, avatar_url)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [
        'Alex Carter',
        'alex@nexusai.io',
        passwordHash,
        'VP of Revenue & Ops',
        'AC',
      ]
    );
    const userId = userRes.rows[0].id;

    // 2. Seed Workspace
    const wsRes = await pool.query(
      `INSERT INTO workspaces (owner_id, name, slug, plan, billing_email)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [userId, 'Nexus AI HQ', 'nexus-ai-hq', 'Scale', 'billing@nexusai.io']
    );
    const workspaceId = wsRes.rows[0].id;

    // Clear existing workspace records for clean idempotent seeding
    await pool.query('DELETE FROM subscriptions WHERE workspace_id = $1', [workspaceId]);
    await pool.query('DELETE FROM metrics WHERE workspace_id = $1', [workspaceId]);
    await pool.query('DELETE FROM clients WHERE workspace_id = $1', [workspaceId]);
    await pool.query('DELETE FROM activities WHERE workspace_id = $1', [workspaceId]);
    await pool.query('DELETE FROM notifications WHERE workspace_id = $1', [workspaceId]);
    await pool.query('DELETE FROM projects WHERE workspace_id = $1', [workspaceId]);
    await pool.query('DELETE FROM team_members WHERE workspace_id = $1', [workspaceId]);
    await pool.query('DELETE FROM reports WHERE workspace_id = $1', [workspaceId]);

    // 3. Subscriptions / Top Plans
    const plans = [
      ['Starter', 18400, 634, 8.4],
      ['Growth', 46200, 466, 19.2],
      ['Scale', 38500, 128, 22.8],
      ['Enterprise', 21800, 24, 15.1],
    ];
    for (const [plan_name, mrr, active_customers, growth_pct] of plans) {
      await pool.query(
        `INSERT INTO subscriptions (workspace_id, plan_name, mrr, active_customers, growth_pct)
         VALUES ($1, $2, $3, $4, $5)`,
        [workspaceId, plan_name, mrr, active_customers, growth_pct]
      );
    }

    // 4. Monthly Metrics (Jan - Dec)
    const monthlyMetrics = [
      ['Jan', 1, 'Q1', 68400, 820800, 12450, 3.8, 2.9],
      ['Feb', 2, 'Q1', 73900, 886800, 13120, 4.0, 2.8],
      ['Mar', 3, 'Q1', 81200, 974400, 14080, 4.1, 2.7],
      ['Apr', 4, 'Q2', 88500, 1062000, 14890, 4.3, 2.6],
      ['May', 5, 'Q2', 95400, 1144800, 15640, 4.4, 2.5],
      ['Jun', 6, 'Q2', 103800, 1245600, 16390, 4.6, 2.5],
      ['Jul', 7, 'Q3', 114200, 1370400, 17310, 4.7, 2.4],
      ['Aug', 8, 'Q3', 124900, 1498800, 18204, 4.8, 2.3],
      ['Sep', 9, 'Q3', 131500, 1578000, 18940, 4.9, 2.2],
      ['Oct', 10, 'Q4', 139200, 1670400, 19620, 5.0, 2.2],
      ['Nov', 11, 'Q4', 147800, 1773600, 20410, 5.1, 2.1],
      ['Dec', 12, 'Q4', 158400, 1900800, 21350, 5.3, 2.0],
    ];
    for (const [m, ord, q, rev, arr, users, conv, churn] of monthlyMetrics) {
      await pool.query(
        `INSERT INTO metrics (workspace_id, month_label, month_order, quarter, revenue, arr, active_users, conversion_rate, churn_rate)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [workspaceId, m, ord, q, rev, arr, users, conv, churn]
      );
    }

    // 5. Top Clients
    const clients = [
      ['Acme Corp.', 'finance@acmecorp.io', 'Enterprise', 12400, 'AC', 'bg-indigo-100 text-indigo-700'],
      ['Global Tech', 'ops@globaltech.com', 'Scale', 9250, 'GT', 'bg-emerald-100 text-emerald-700'],
      ['Amon Chodon', 'amon@chodonlabs.ai', 'Enterprise', 12800, 'AC', 'bg-purple-100 text-purple-700'],
      ['Vanguard Cloud', 'billing@vanguardcloud.io', 'Scale', 7900, 'VC', 'bg-sky-100 text-sky-700'],
    ];
    for (const [name, email, plan, mrr, initials, bg] of clients) {
      await pool.query(
        `INSERT INTO clients (workspace_id, name, contact_email, plan, mrr, avatar_initials, avatar_bg)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [workspaceId, name, email, plan, mrr, initials, bg]
      );
    }

    // 6. Recent Activity
    const activities = [
      [
        'Sarah Nolan',
        'SN',
        'bg-indigo-100 text-indigo-700',
        'Upgraded subscription',
        'Billing',
        'Growth → Scale',
        'Oct 24, 2023 • 09:12',
        'Completed',
      ],
      [
        'David Okafor',
        'DO',
        'bg-emerald-100 text-emerald-700',
        'Created new workspace',
        'Product',
        'Starter',
        'Oct 24, 2023 • 08:41',
        'Active',
      ],
      [
        'Mina Park',
        'MP',
        'bg-amber-100 text-amber-700',
        'Payment failed',
        'Billing',
        'Growth',
        'Oct 23, 2023 • 19:06',
        'Requires attention',
      ],
      [
        'Jacob Lee',
        'JL',
        'bg-rose-100 text-rose-700',
        'Cancelled subscription',
        'Billing',
        'Scale',
        'Oct 23, 2023 • 15:22',
        'Churned',
      ],
      [
        'Elena Rostova',
        'ER',
        'bg-sky-100 text-sky-700',
        'Enabled SSO & Audit Logs',
        'Product',
        'Enterprise',
        'Oct 23, 2023 • 11:05',
        'Active',
      ],
    ];
    for (const [uName, uInit, bg, action, cat, plan, date, status] of activities) {
      await pool.query(
        `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [workspaceId, uName, uInit, bg, action, cat, plan, date, status]
      );
    }

    // 7. Realtime Notifications
    const notifs = [
      ['checkout', '+ 3 new checkouts'],
      ['checkout', '+ 3 new checkouts'],
      ['checkout', '+ 3 new checkouts'],
      ['trial', '2 trials started'],
      ['trial', '2 trials started'],
      ['chargeback', '1 chargeback'],
    ];
    for (const [type, label] of notifs) {
      await pool.query(
        `INSERT INTO notifications (workspace_id, event_type, label) VALUES ($1, $2, $3)`,
        [workspaceId, type, label]
      );
    }

    // 8. Projects
    const projects = [
      [
        'Self-Serve Usage Billing Engine',
        'Automated metered seat & API token billing rollout for Growth and Scale tiers.',
        'Alex Carter',
        'In Progress',
        78,
        34000,
        'Nov 18, 2026',
      ],
      [
        'Enterprise SOC2 Type II Portal',
        'Automated security compliance & trust center for Fortune 500 procurement.',
        'Sarah Nolan',
        'Completed',
        100,
        52000,
        'Oct 20, 2026',
      ],
      [
        'AI Churn Prediction Scoring',
        'ML pipeline flagging low-engagement workspaces 14 days prior to renewal.',
        'David Okafor',
        'In Progress',
        62,
        28500,
        'Dec 05, 2026',
      ],
    ];
    for (const [name, desc, owner, status, progress, impact, due] of projects) {
      await pool.query(
        `INSERT INTO projects (workspace_id, name, description, owner_name, status, progress, arr_impact, due_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [workspaceId, name, desc, owner, status, progress, impact, due]
      );
    }

    // 9. Team Members
    const members = [
      ['Alex Carter', 'alex@nexusai.io', 'VP of Revenue & Ops', 'Executive', 'Active', 'AC', 'bg-indigo-100 text-indigo-700'],
      ['Sarah Nolan', 'sarah@nexusai.io', 'Head of Growth', 'Marketing', 'Active', 'SN', 'bg-purple-100 text-purple-700'],
      ['David Okafor', 'david@nexusai.io', 'Staff Data Engineer', 'Engineering', 'Active', 'DO', 'bg-emerald-100 text-emerald-700'],
      ['Mina Park', 'mina@nexusai.io', 'Enterprise AE', 'Sales', 'Invited', 'MP', 'bg-amber-100 text-amber-700'],
    ];
    for (const [name, email, role, dept, status, init, bg] of members) {
      await pool.query(
        `INSERT INTO team_members (workspace_id, name, email, role, department, status, initials, avatar_bg)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [workspaceId, name, email, role, dept, status, init, bg]
      );
    }

    // 10. Reports
    const reports = [
      [
        'Q3 Executive ARR & Retention Brief',
        'Revenue Audit',
        'Jul 2026 – Sep 2026',
        'Net Dollar Retention reached 118.4% driven by Growth-to-Scale upgrades.',
        131500,
      ],
      [
        'Growth Tier +5% Pricing Sensitivity Forecast',
        'AI Forecast',
        'Next 90 Days',
        'Simulated 5% price lift on Growth tier yields +$6,930 incremental MRR with <0.2% churn impact.',
        148430,
      ],
    ];
    for (const [title, type, range, summary, projMrr] of reports) {
      await pool.query(
        `INSERT INTO reports (workspace_id, title, report_type, date_range, summary, projected_mrr)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [workspaceId, title, type, range, summary, projMrr]
      );
    }

    console.log('✅ Seed completed! Demo login: alex@nexusai.io / Demo1234!');
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  } finally {
    if (closePool) {
      await pool.end();
    }
  }
}

if (require.main === module) {
  seedDatabase(true);
}