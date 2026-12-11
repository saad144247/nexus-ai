import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

router.get('/overview', async (req: Request, res: Response) => {
  try {
    const workspaceId = req.user!.workspaceId;
    const range = (req.query.range as string) || '12m';
    const category = (req.query.category as string) || 'All';
    const search = ((req.query.search as string) || '').trim().toLowerCase();

    // 1. Metrics
    let metricsQuery =
      'SELECT * FROM metrics WHERE workspace_id = $1 ORDER BY month_order ASC';
    const metricsRes = await pool.query(metricsQuery, [workspaceId]);
    let metrics = metricsRes.rows;

    if (range === 'quarter') {
      metrics = metrics.filter((m) => ['Q2', 'Q3'].includes(m.quarter));
    } else if (range === 'custom') {
      metrics = metrics.slice(0, 8); // Jan - Aug spotlight
    }

    // Current snapshot KPI (August baseline or latest active)
    const augMetric =
      metricsRes.rows.find((m) => m.month_label === 'Aug') ||
      metricsRes.rows[metricsRes.rows.length - 1];

    // 2. Subscriptions (Top Plans)
    const plansRes = await pool.query(
      'SELECT * FROM subscriptions WHERE workspace_id = $1 ORDER BY mrr DESC',
      [workspaceId]
    );

    // 3. Activities (Filtered by category + search)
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

    // 4. Clients (Filtered by search)
    const clientParams: unknown[] = [workspaceId];
    let clientSql = 'SELECT * FROM clients WHERE workspace_id = $1';
    if (search) {
      clientParams.push(`%${search}%`);
      clientSql += ` AND (LOWER(name) LIKE $${clientParams.length} OR LOWER(plan) LIKE $${clientParams.length})`;
    }
    clientSql += ' ORDER BY id ASC';
    const clientsRes = await pool.query(clientSql, clientParams);

    // 5. Realtime Notifications summary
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

    res.json({
      kpis: {
        revenue: augMetric ? Number(augMetric.revenue) : 124900,
        revenueDelta: '+18.0%',
        activeUsers: augMetric ? Number(augMetric.active_users) : 18204,
        activeUsersDelta: '+5.8%',
        conversionRate: augMetric ? Number(augMetric.conversion_rate) : 4.8,
        conversionDelta: '+0.9%',
        churnRate: augMetric ? Number(augMetric.churn_rate) : 2.3,
        churnDelta: '-0.4 pts',
      },
      metrics,
      trafficSources: [
        { name: 'Organic search', value: 62, color: '#5B5CE6' },
        { name: 'Paid campaigns', value: 24, color: '#8B5CF6' },
        { name: 'Referrals & other', value: 14, color: '#38BDF8' },
      ],
      topPlans: plansRes.rows,
      activities: activitiesRes.rows,
      clients: clientsRes.rows,
      liveStream: counts,
    });
  } catch (error) {
    console.error('Overview error:', error);
    res.status(500).json({ error: 'Failed to load dashboard overview' });
  }
});

router.post('/live-event', async (req: Request, res: Response) => {
  try {
    const workspaceId = req.user!.workspaceId;
    const schema = z.object({
      eventType: z.enum(['checkout', 'trial', 'chargeback']).default('checkout'),
    });
    const { eventType } = schema.parse(req.body || {});

    const labelMap = {
      checkout: '+ 1 new checkout ($99/mo Growth)',
      trial: '+ 1 new trial started',
      chargeback: '+ 1 dispute logged',
    };

    await pool.query(
      'INSERT INTO notifications (workspace_id, event_type, label) VALUES ($1, $2, $3)',
      [workspaceId, eventType, labelMap[eventType]]
    );

    if (eventType === 'checkout') {
      await pool.query(
        `UPDATE metrics SET revenue = revenue + 299, arr = arr + 3588, active_users = active_users + 1
         WHERE workspace_id = $1 AND month_label = 'Aug'`,
        [workspaceId]
      );
      await pool.query(
        `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status)
         VALUES ($1, 'Liam Vance', 'LV', 'bg-indigo-100 text-indigo-700', 'Completed live checkout', 'Billing', 'Scale', 'Just now • Live', 'Completed')`,
        [workspaceId]
      );
    }

    res.status(201).json({ message: 'Live stream event recorded', eventType });
  } catch (error) {
    console.error('Live event error:', error);
    res.status(500).json({ error: 'Failed to record live event' });
  }
});

router.post('/ai-action', async (req: Request, res: Response) => {
  try {
    const workspaceId = req.user!.workspaceId;
    const schema = z.object({
      actionType: z.enum(['retarget_churned', 'increase_growth_pricing']),
    });
    const { actionType } = schema.parse(req.body);

    if (actionType === 'retarget_churned') {
      await pool.query(
        `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status)
         VALUES ($1, 'AI Automation', 'AI', 'bg-purple-100 text-purple-700', 'Launched win-back campaign to 18 churned accounts', 'Product', 'Scale', 'Just now • AI', 'Active')`,
        [workspaceId]
      );
      res.json({
        message: 'Win-back sequence triggered for 18 churned accounts (+$4,200 estimated recovery).',
      });
      return;
    }

    // Increase Growth pricing by 5%
    await pool.query(
      `UPDATE subscriptions SET mrr = ROUND(mrr * 1.05) WHERE workspace_id = $1 AND plan_name = 'Growth'`,
      [workspaceId]
    );
    await pool.query(
      `UPDATE metrics SET revenue = ROUND(revenue * 1.02) WHERE workspace_id = $1 AND month_label = 'Aug'`,
      [workspaceId]
    );
    await pool.query(
      `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status)
       VALUES ($1, $2, 'AC', 'bg-indigo-100 text-indigo-700', 'Applied +5% pricing lift to Growth tier', 'Billing', 'Growth', 'Just now • AI', 'Completed')`,
      [workspaceId, req.user!.name]
    );

    res.json({
      message: 'Growth tier MRR updated (+5% pricing lift applied across Growth plan).',
    });
  } catch (error) {
    console.error('AI action error:', error);
    res.status(500).json({ error: 'Failed to execute AI recommendation' });
  }
});

router.post('/import-data', async (req: Request, res: Response) => {
  try {
    const workspaceId = req.user!.workspaceId;
    const schema = z.object({
      clientName: z.string().min(2),
      plan: z.enum(['Starter', 'Growth', 'Scale', 'Enterprise']),
      mrr: z.coerce.number().min(29),
    });
    const { clientName, plan, mrr } = schema.parse(req.body);

    const initials = clientName
      .split(' ')
      .map((s) => s[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    await pool.query(
      `INSERT INTO clients (workspace_id, name, contact_email, plan, mrr, avatar_initials, avatar_bg)
       VALUES ($1, $2, $3, $4, $5, $6, 'bg-indigo-100 text-indigo-700')`,
      [
        workspaceId,
        clientName,
        `billing@${clientName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        plan,
        mrr,
        initials,
      ]
    );

    await pool.query(
      `UPDATE metrics SET revenue = revenue + $1, arr = arr + ($1 * 12)
       WHERE workspace_id = $2 AND month_label = 'Aug'`,
      [mrr, workspaceId]
    );

    await pool.query(
      `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status)
       VALUES ($1, $2, $3, 'bg-emerald-100 text-emerald-700', 'Imported Stripe customer record', 'Billing', $4, 'Just now • Import', 'Completed')`,
      [workspaceId, clientName, initials, plan]
    );

    res.status(201).json({ message: `Imported ${clientName} (+$${mrr.toLocaleString()} MRR)` });
  } catch (error) {
    console.error('Import error:', error);
    res.status(400).json({ error: 'Invalid import payload' });
  }
});

export default router;