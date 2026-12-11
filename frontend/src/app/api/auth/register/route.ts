import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '@/lib/db';
import { AUTH_COOKIE_NAME, signAuthToken } from '@/lib/auth';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  workspaceName: z.string().min(2).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { name, email, password, workspaceName } = parsed.data;
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [
      email.toLowerCase(),
    ]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'Email is already registered' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const initials = name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const userRes = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, avatar_url) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, avatar_url`,
      [name, email.toLowerCase(), passwordHash, 'Workspace Owner', initials]
    );
    const user = userRes.rows[0];

    const slug = `${name.toLowerCase().replace(/[a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const wsRes = await pool.query(
      `INSERT INTO workspaces (owner_id, name, slug, plan, billing_email) VALUES ($1, $2, $3, 'Growth', $4) RETURNING id, name, plan`,
      [user.id, workspaceName || `${name.split(' ')[0]}'s Workspace`, slug, user.email]
    );
    const workspace = wsRes.rows[0];

    const token = signAuthToken({
      id: user.id,
      email: user.email,
      name: user.name,
      workspaceId: workspace.id,
    });

    const res = NextResponse.json({ user, workspace, token }, { status: 201 });
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });
    return res;
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 });
  }
}
