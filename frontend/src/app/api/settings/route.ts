import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function PATCH(req: Request) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const { name, workspaceName, notify_weekly_digest, notify_failed_payments } = await req.json();
  if (name) {
    await pool.query('UPDATE users SET name = $1, notify_weekly_digest = COALESCE($2, notify_weekly_digest), notify_failed_payments = COALESCE($3, notify_failed_payments) WHERE id = $4', [name, notify_weekly_digest, notify_failed_payments, authUser.id]);
  }
  if (workspaceName) {
    await pool.query('UPDATE workspaces SET name = $1 WHERE id = $2', [workspaceName, authUser.workspaceId]);
  }
  return NextResponse.json({ message: 'Settings updated' });
}
