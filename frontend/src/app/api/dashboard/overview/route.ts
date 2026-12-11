import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const workspaceId = authUser.workspaceId;
    const { searchParams } = new URL(req.url);
    const range = searchParams.get('range') || '12m';
    const category = searchParams.get('category') || 'All';
    const search = (searchParams.get('search') || '').trim().toLowerCase();

    const metricsRes = await pool.query(
      'SELECT * FROM metrics WHERE workspace_id = $1 ORDER BY month_order ASC',
      [workspaceId]
    );
    let metrics = metricsRes.rows;

    if (range === 'quarter') {
      metrics = metrics.filter((m) => ['Q2', 'Q3'].includes(m.quarter));
    } else if (range === 'custom') {
      metrics = metrics.slice(0, 8);
    }

    const augMetric =
      metricsRes.rows.find((m) => m.month_label === 'Aug') ||
      metricsRes.rows[metricsRes.rows.length - 1];

    const plansRes = await pool.query(
      'SELECT * FROM subscriptions WHERE workspace_id = $1 ORDER BY mrr DESC',
      [workspaceId]
    );

    const actParams: unknown[] = [workspaceId];
    let actSql = 'SELECT * FROM activities WHERE workspace_id = $1';
    if (category === 'Billing' || category === 'Product') {
      actParams.push(category);
      actSql += ` AND category = $${actParams.length}`;
    }
    if (search) {
      actParams.push(`%${search}%`);
      actSql += ` AND (LOWER(user_name) LIKE $${actParams.length} OR LOWER(action) LIKE $${actParams.length} OR LOWER(plan) LIKE $${actParams.length})`;
    }
    actSql += ' ORDER BY created_at DESC LIMIT 25';
    const activitiesRes = await pool.query(actSql, actParams);

    const clientParams: unknown[] = [workspaceId];
    let clientSql = 'SELECT * FROM clients WHERE workspace_id = $1';
    if (search) {
      clientParams.push(`%${search}%`);
      clientSql += ` AND (LOWER(name) LIKE $${clientParams.length} OR LOWER(plan) LIKE $${clientParams.length})`;
    }
    clientSql += ' ORDER BY id ASC';
    const clientsRes = await pool.query(clientSql, clientParams);

    const notifRes = await pool.query(
      'SELECT event_type, COUNT(*)::int AS count FROM notifications WHERE workspace_id = $1 GROUP BY event_type',
      [workspaceId]
    );
    const counts = { checkout: 3, trial: 2, chargeback: 1 };
    for (const row of notifRes.rows) {
      if (row.event_type === 'checkout') counts.checkout = row.count;
      if (row.event_type === 'trial') counts.trial = row.count;
      if (row.event_type === 'chargeback') counts.chargeback = row.count;
    }

    const organic = 'Organic search';
    const paid = 'Paid campaigns';
    const referrals = 'Referrals and other';

    return NextResponse.json({
      kpis: {
        revenue: augMetric ? Number(augMetric.revenue) : 124900,
        revenueDelta: '+18.0%%',
        activeUsers: augMetric ? Number(augMetric.active_users) : 18204,
        activeUsersDelta: '+5.8%%',
        conversionRate: augMetric ? Number(augMetric.conversion_rate) : 4.8,
        conversionDelta: '+0.9%%',
        churnRate: augMetric ? Number(augMetric.churn_rate) : 2.3,
        churnDelta: '-0.4 pts',
      },
      metrics,
      trafficSources: [
        { name: organic, value: 62, color: '#5B5CE6' },
        { name: paid, value: 24, color: '#8B5CF6' },
        { name: referrals, value: 14, color: '#38BDF8' },
      ],
      topPlans: plansRes.rows,
      activities: activitiesRes.rows,
      clients: clientsRes.rows,
      liveStream: counts,
    });
  } catch (error) {
    console.error('Overview error:', error);
    return NextResponse.json({ error: 'Failed to load dashboard overview' }, { status: 500 });
  }
}
