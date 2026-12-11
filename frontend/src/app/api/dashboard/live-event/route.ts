import { NextResponse } from 'next/server';
import { z } from 'zod';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

const schema = z.object({
  eventType: z.enum(['checkout', 'trial', 'chargeback']).default('checkout'),
});

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const { eventType } = schema.parse(body);
    const labelMap = {
      checkout: '+ 1 new checkout ($99/mo Growth)',
      trial: '+ 1 new trial started',
      chargeback: '+ 1 dispute logged',
    };
    await pool.query(
      'INSERT INTO notifications (workspace_id, event_type, label) VALUES ($1, $2, $3)',
      [authUser.workspaceId, eventType, labelMap[eventType]]
    );
    if (eventType === 'checkout') {
      await pool.query(
        `UPDATE metrics SET revenue = revenue + 299, arr = arr + 3588, active_users = active_users + 1 WHERE workspace_id = $1 AND month_label = 'Aug'`,
        [authUser.workspaceId]
      );
      await pool.query(
        `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status) VALUES ($1, 'Liam Vance', 'LV', 'bg-indigo-100 text-indigo-700', 'Completed live checkout', 'Billing', 'Scale', 'Just now - Live', 'Completed')`,
        [authUser.workspaceId]
      );
    }
    return NextResponse.json({ message: 'Live stream event recorded', eventType }, { status: 201 });
  } catch (error) {
    console.error('Live event error:', error);
    return NextResponse.json({ error: 'Failed to record live event' }, { status: 500 });
  }
}
