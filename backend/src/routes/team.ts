import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

router.get('/', async (req: Request, res: Response) => {
  const result = await pool.query(
    'SELECT * FROM team_members WHERE workspace_id = $1 ORDER BY id ASC',
    [req.user!.workspaceId]
  );
  res.json(result.rows);
});

router.post('/', async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    role: z.string().min(2),
    department: z.string().min(2),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const { name, email, role, department } = parsed.data;
  const initials = name
    .split(' ')
    .map((s) => s[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const result = await pool.query(
    `INSERT INTO team_members (workspace_id, name, email, role, department, status, initials, avatar_bg)
     VALUES ($1, $2, $3, $4, $5, 'Invited', $6, 'bg-indigo-100 text-indigo-700') RETURNING *`,
    [req.user!.workspaceId, name, email, role, department, initials]
  );
  res.status(201).json(result.rows[0]);
});

export default router;