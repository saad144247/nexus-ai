import { NextResponse } from 'next/server';
import { z } from 'zod';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

const inviteSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(['Admin', 'Member', 'Viewer']),
});

export async function GET(req: Request) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const result = await pool.query('SELECT * FROM team_members WHERE workspace_id = $1 ORDER BY id ASC', [authUser.workspaceId]);
  return NextResponse.json(result.rows);
}

export async function POST(req: Request) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const parsed = inviteSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { name, email, role } = parsed.data;
  const result = await pool.query(`INSERT INTO team_members (workspace_id, name, email, role, status) VALUES ($1, $2, $3, $4, 'Active') RETURNING *`, [authUser.workspaceId, name, email, role]);
  return NextResponse.json(result.rows[0], { status: 201 });
}
