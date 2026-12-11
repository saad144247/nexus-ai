import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

router.patch('/', async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(2),
    role: z.string().min(2),
    workspaceName: z.string().min(2),
    billingEmail: z.string().email(),
    notifyWeeklyDigest: z.boolean(),
    notifyFailedPayments: z.boolean(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }

  const {
    name,
    role,
    workspaceName,
    billingEmail,
    notifyWeeklyDigest,
    notifyFailedPayments,
  } = parsed.data;

  await pool.query(
    `UPDATE users SET name = $1, role = $2, notify_weekly_digest = $3, notify_failed_payments = $4
     WHERE id = $5`,
    [name, role, notifyWeeklyDigest, notifyFailedPayments, req.user!.id]
  );

  await pool.query(
    `UPDATE workspaces SET name = $1, billing_email = $2 WHERE id = $3`,
    [workspaceName, billingEmail, req.user!.workspaceId]
  );

  res.json({ message: 'Workspace and profile settings saved' });
});

export default router;