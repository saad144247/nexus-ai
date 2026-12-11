import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

router.get('/', async (req: Request, res: Response) => {
  const result = await pool.query(
    'SELECT * FROM reports WHERE workspace_id = $1 ORDER BY created_at DESC',
    [req.user!.workspaceId]
  );
  res.json(result.rows);
});

router.post('/', async (req: Request, res: Response) => {
  const schema = z.object({
    title: z.string().min(3),
    report_type: z.string().min(2),
    date_range: z.string().min(2),
    summary: z.string().min(4),
    projected_mrr: z.coerce.number().min(0),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const { title, report_type, date_range, summary, projected_mrr } = parsed.data;
  const result = await pool.query(
    `INSERT INTO reports (workspace_id, title, report_type, date_range, summary, projected_mrr)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [req.user!.workspaceId, title, report_type, date_range, summary, projected_mrr]
  );

  await pool.query(
    `INSERT INTO activities (workspace_id, user_name, user_initials, avatar_color, action, category, plan, event_date, status)
     VALUES ($1, $2, 'AC', 'bg-indigo-100 text-indigo-700', $3, 'Product', 'Scale', 'Just now • Report', 'Completed')`,
    [req.user!.workspaceId, req.user!.name, `Generated report: ${title}`]
  );

  res.status(201).json(result.rows[0]);
});

export default router;