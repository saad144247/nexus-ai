import { NextResponse } from 'next/server';
import { z } from 'zod';
import { pool } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

const planSchema = z.object({ plan: z.enum(['Starter', 'Growth', 'Scale', 'Enterprise']) });

export async function PATCH(req: Request) {
  const authUser = await getAuthUser(req);
  if (!authUser) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  const parsed = planSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const result = await pool.query('UPDATE workspaces SET plan = $1 WHERE id = $2 RETURNING id, name, plan, billing_email', [parsed.data.plan, authUser.workspaceId]);
  return NextResponse.json(result.rows[0]);
}
