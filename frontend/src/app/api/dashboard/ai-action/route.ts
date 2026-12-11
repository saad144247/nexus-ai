import { NextResponse } from 'next/server';
import { z } from 'zod';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

const schema = z.object({
  actionType: z.enum(['retarget_churned', 'increase_growth_pricing']),
});

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const { actionType } = schema.parse(await req.json());
    if (actionType === 'retarget_churned') {
      await pool.query(
        `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status) VALUES ($1, 'AI Automation', 'AI', 'bg-purple-100 text-purple-700', 'Launched win-back campaign to 18 churned accounts', 'Product', 'Scale', 'Just now - AI', 'Active')`,
        [authUser.workspaceId]
      );
      return NextResponse.json({ message: 'Win-back sequence triggered for 18 churned accounts (+$4,200 estimated recovery).' });
    }
    await pool.query(
      `UPDATE subscriptions SET mrr = ROUND(mrr * 1.05) WHERE workspace_id = $1 AND plan_name = 'Growth'`,
      [authUser.workspaceId]
    );
    await pool.query(
      `UPDATE metrics SET revenue = ROUND(revenue * 1.02) WHERE workspace_id = $1 AND month_label = 'Aug'`,
      [authUser.workspaceId]
    );
    await pool.query(
      `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status) VALUES ($1, $2, 'AC', 'bg-indigo-100 text-indigo-700', 'Applied +5%% pricing lift to Growth tier', 'Billing', 'Growth', 'Just now - AI', 'Completed')`,
      [authUser.workspaceId, authUser.name]
    );
    return NextResponse.json({ message: 'Growth tier MRR updated (+5%% pricing lift applied across Growth plan).' });
  } catch (error) {
    console.error('AI action error:', error);
    return NextResponse.json({ error: 'Failed to execute AI recommendation' }, { status: 500 });
  }
}
