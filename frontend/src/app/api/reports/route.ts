import { NextResponse } from 'next/server';
import { z } from 'zod';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

const reportSchema = z.object({
  title: z.string().min(2),
  report_type: z.string().min(2),
  date_range: z.string().min(2),
});

export async function GET(req: Request) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const result = await pool.query('SELECT * FROM reports WHERE workspace_id = $1 ORDER BY created_at DESC', [authUser.workspaceId]);
  return NextResponse.json(result.rows);
}

export async function POST(req: Request) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const parsed = reportSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { title, report_type, date_range } = parsed.data;
  const result = await pool.query(`INSERT INTO reports (workspace_id, title, report_type, date_range, file_format) VALUES ($1, $2, $3, $4, 'CSV') RETURNING *`, [authUser.workspaceId, title, report_type, date_range]);
  return NextResponse.json(result.rows[0], { status: 201 });
}
