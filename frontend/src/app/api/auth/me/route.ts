import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const userRes = await pool.query(
      'SELECT id, name, email, role, avatar_url, notify_weekly_digest, notify_failed_payments FROM users WHERE id = $1',
      [authUser.id]
    );
    if (userRes.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const wsRes = await pool.query(
      'SELECT id, name, slug, plan, billing_email FROM workspaces WHERE id = $1',
      [authUser.workspaceId]
    );

    return NextResponse.json({
      user: userRes.rows[0],
      workspace: wsRes.rows[0],
    });
  } catch (error) {
    console.error('/me error:', error);
    return NextResponse.json({ error: 'Failed to load user profile' }, { status: 500 });
  }
}
