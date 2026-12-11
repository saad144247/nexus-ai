import { NextResponse } from 'next/server';
import { z } from 'zod';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

const schema = z.object({
  clientName: z.string().min(2),
  plan: z.enum(['Starter', 'Growth', 'Scale', 'Enterprise']),
  mrr: z.coerce.number().min(29),
});

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const { clientName, plan, mrr } = schema.parse(await req.json());
    const initials = clientName.split(' ').map((s) => s[0]).join('').toUpperCase().slice(0, 2);
    await pool.query(
      `INSERT INTO clients (workspace_id, name, contact_email, plan, mrr, avatar_initials, avatar_bg) VALUES ($1, $2, $3, $4, $5, $6, 'bg-indigo-100 text-indigo-700')`,
      [authUser.workspaceId, clientName, `billing@${clientName.toLowerCase().replace(/[a-z0-9]/g, '')}.com`, plan, mrr, initials]
    );
    await pool.query(
      `UPDATE metrics SET revenue = revenue + $1, arr = arr + ($1 * 12) WHERE workspace_id = $2 AND month_label = 'Aug'`,
      [mrr, authUser.workspaceId]
    );
    await pool.query(
      `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status) VALUES ($1, $2, $3, 'bg-emerald-100 text-emerald-700', 'Imported Stripe customer record', 'Billing', $4, 'Just now - Import', 'Completed')`,
      [authUser.workspaceId, clientName, initials, plan]
    );
    return NextResponse.json({ message: `Imported ${clientName} (+$${mrr.toLocaleString()} MRR)` }, { status: 201 });
  } catch (error) {
    console.error('Import error:', error);
    return NextResponse.json({ error: 'Invalid import payload' }, { status: 400 });
  }
}
