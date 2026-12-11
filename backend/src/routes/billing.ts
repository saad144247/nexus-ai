import { Router, Request, Response } from 'express';
import { pool } from '../config/db';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

router.get('/', async (req: Request, res: Response) => {
  const workspaceId = req.user!.workspaceId;
  const wsRes = await pool.query('SELECT * FROM workspaces WHERE id = $1', [workspaceId]);
  const subsRes = await pool.query(
    'SELECT * FROM subscriptions WHERE workspace_id = $1 ORDER BY mrr DESC',
    [workspaceId]
  );
  const clientsRes = await pool.query(
    'SELECT * FROM clients WHERE workspace_id = $1 ORDER BY mrr DESC',
    [workspaceId]
  );
  res.json({
    workspace: wsRes.rows[0],
    subscriptions: subsRes.rows,
    clients: clientsRes.rows,
  });
});

router.patch('/plan', async (req: Request, res: Response) => {
  const { plan } = req.body;
  const result = await pool.query(
    'UPDATE workspaces SET plan = $1 WHERE id = $2 RETURNING *',
    [plan, req.user!.workspaceId]
  );
  res.json(result.rows[0]);
});

export default router;