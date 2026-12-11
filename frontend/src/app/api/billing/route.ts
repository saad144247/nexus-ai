import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: Request) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const wsRes = await pool.query('SELECT id, name, plan, billing_email FROM workspaces WHERE id = $1', [authUser.workspaceId]);
  const plansRes = await pool.query('SELECT * FROM subscriptions WHERE workspace_id = $1 ORDER BY mrr DESC', [authUser.workspaceId]);
  return NextResponse.json({ workspace: wsRes.rows[0], plans: plansRes.rows });
}
