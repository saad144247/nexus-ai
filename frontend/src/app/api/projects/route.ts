import { NextResponse } from 'next/server';
import { z } from 'zod';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

const createSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(4),
  owner_name: z.string().min(2),
  arr_impact: z.coerce.number().min(0),
  due_date: z.string().min(2),
});

export async function GET(req: Request) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const result = await pool.query('SELECT * FROM projects WHERE workspace_id = $1 ORDER BY created_at DESC', [authUser.workspaceId]);
  return NextResponse.json(result.rows);
}

export async function POST(req: Request) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { name, description, owner_name, arr_impact, due_date } = parsed.data;
  const result = await pool.query(
    `INSERT INTO projects (workspace_id, name, description, owner_name, status, progress, arr_impact, due_date) VALUES ($1, $2, $3, $4, 'In Progress', 25, $5, $6) RETURNING *`,
    [authUser.workspaceId, name, description, owner_name, arr_impact, due_date]
  );
  return NextResponse.json(result.rows[0], { status: 201 });
}
