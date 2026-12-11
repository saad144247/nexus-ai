import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth } from '../middleware/auth';

const router = Router();
const JWT_SECRET =
  process.env.JWT_SECRET ||
  'nexus_ai_super_secret_jwt_key_change_in_production_2026';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  workspaceName: z.string().min(2).optional(),
});

const loginSchema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});

function setAuthCookie(res: Response, token: string) {
  res.cookie('nexus_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });
}

router.post('/register', async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const { name, email, password, workspaceName } = parsed.data;
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [
      email.toLowerCase(),
    ]);
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'Email is already registered' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const initials = name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const userRes = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, avatar_url)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, avatar_url`,
      [name, email.toLowerCase(), passwordHash, 'Workspace Owner', initials]
    );
    const user = userRes.rows[0];

    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const wsRes = await pool.query(
      `INSERT INTO workspaces (owner_id, name, slug, plan, billing_email)
       VALUES ($1, $2, $3, 'Growth', $4) RETURNING id, name, plan`,
      [user.id, workspaceName || `${name.split(' ')[0]}'s Workspace`, slug, user.email]
    );
    const workspace = wsRes.rows[0];

    // Seed baseline starter metrics & plans for new workspace
    const demoWs = await pool.query(`SELECT id FROM workspaces WHERE slug = 'nexus-ai-hq' LIMIT 1`);
    if (demoWs.rows.length > 0) {
      const srcWsId = demoWs.rows[0].id;
      await pool.query(
        `INSERT INTO metrics (workspace_id, month_label, month_order, quarter, revenue, arr, active_users, conversion_rate, churn_rate)
         SELECT $1, month_label, month_order, quarter, revenue, arr, active_users, conversion_rate, churn_rate
         FROM metrics WHERE workspace_id = $2`,
        [workspace.id, srcWsId]
      );
      await pool.query(
        `INSERT INTO subscriptions (workspace_id, plan_name, mrr, active_customers, growth_pct)
         SELECT $1, plan_name, mrr, active_customers, growth_pct
         FROM subscriptions WHERE workspace_id = $2`,
        [workspace.id, srcWsId]
      );
      await pool.query(
        `INSERT INTO clients (workspace_id, name, contact_email, plan, mrr, avatar_initials, avatar_bg)
         SELECT $1, name, contact_email, plan, mrr, avatar_initials, avatar_bg
         FROM clients WHERE workspace_id = $2`,
        [workspace.id, srcWsId]
      );
      await pool.query(
        `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status)
         SELECT $1, user_name, user_initials, avatar_color, action, category, plan, event_date, status
         FROM activities WHERE workspace_id = $2`,
        [workspace.id, srcWsId]
      );
      await pool.query(
        `INSERT INTO notifications (workspace_id, event_type, label)
         SELECT $1, event_type, label FROM notifications WHERE workspace_id = $2`,
        [workspace.id, srcWsId]
      );
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        workspaceId: workspace.id,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    setAuthCookie(res, token);
    res.status(201).json({ user, workspace, token });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0].message });
      return;
    }

    const { email, password } = parsed.data;
    const userRes = await pool.query(
      'SELECT id, name, email, password_hash, role, avatar_url FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    if (userRes.rows.length === 0) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const user = userRes.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const wsRes = await pool.query(
      'SELECT id, name, plan, billing_email FROM workspaces WHERE owner_id = $1 LIMIT 1',
      [user.id]
    );
    const workspace = wsRes.rows[0];

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        workspaceId: workspace.id,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    setAuthCookie(res, token);
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
      },
      workspace,
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Authentication error' });
  }
});

router.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie('nexus_token', { path: '/' });
  res.json({ message: 'Logged out successfully' });
});

router.get('/me', requireAuth, async (req: Request, res: Response) => {
  try {
    const userRes = await pool.query(
      'SELECT id, name, email, role, avatar_url, notify_weekly_digest, notify_failed_payments FROM users WHERE id = $1',
      [req.user!.id]
    );
    if (userRes.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const wsRes = await pool.query(
      'SELECT id, name, slug, plan, billing_email FROM workspaces WHERE id = $1',
      [req.user!.workspaceId]
    );
    res.json({
      user: userRes.rows[0],
      workspace: wsRes.rows[0],
    });
  } catch (error) {
    console.error('/me error:', error);
    res.status(500).json({ error: 'Failed to load user profile' });
  }
});

export default router;