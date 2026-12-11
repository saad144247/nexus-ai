import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

router.get('/', async (req: Request, res: Response) => {
  const result = await pool.query(
    'SELECT * FROM projects WHERE workspace_id = $1 ORDER BY created_at DESC',
    [req.user!.workspaceId]
  );
  res.json(result.rows);
});

router.post('/', async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(2),
    description: z.string().min(4),
    owner_name: z.string().min(2),
    arr_impact: z.coerce.number().min(0),
    due_date: z.string().min(2),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const { name, description, owner_name, arr_impact, due_date } = parsed.data;
  const result = await pool.query(
    `INSERT INTO projects (workspace_id, name, description, owner_name, status, progress, arr_impact, due_date)
     VALUES ($1, $2, $3, $4, 'In Progress', 25, $5, $6) RETURNING *`,
    [req.user!.workspaceId, name, description, owner_name, arr_impact, due_date]
  );
  res.status(201).json(result.rows[0]);
});

router.patch('/:id', async (req: Request, res: Response) => {
  const { status, progress } = req.body;
  const result = await pool.query(
    `UPDATE projects SET status = COALESCE($1, status), progress = COALESCE($2, progress)
     WHERE id = $3 AND workspace_id = $4 RETURNING *`,
    [status, progress, req.params.id, req.user!.workspaceId]
  );
  res.json(result.rows[0]);
});

export default router;