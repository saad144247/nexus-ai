import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const { id } = await context.params;
  const { status, progress } = await req.json();
  const result = await pool.query(
    `UPDATE projects SET status = COALESCE($1, status), progress = COALESCE($2, progress) WHERE id = $3 AND workspace_id = $4 RETURNING *`,
    [status, progress, id, authUser.workspaceId]
  );
  return NextResponse.json(result.rows[0]);
}
