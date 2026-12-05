import { Router, Request, Response } from 'express';
import { db } from '@oneallhost/db';
import { requireAuth } from '../middleware/auth';
import { agentRunner, inferTaskType } from '../services/agent-runner';

export const agentRouter = Router();
agentRouter.use(requireAuth);

/**
 * GET /api/v1/agent/tasks
 * Lists background assistant tasks belonging to the signed-in user.
 */
agentRouter.get('/tasks', async (req: Request, res: Response) => {
  const user = (req as any).user;
  const tasks = await db.agentTasksRepo.list(user.id);
  return res.json({ success: true, tasks });
});

/**
 * GET /api/v1/agent/tasks/:id
 * Returns details & progress steps for a specific background assistant task.
 */
agentRouter.get('/tasks/:id', async (req: Request, res: Response) => {
  const user = (req as any).user;
  const task = await db.agentTasksRepo.getById(String(req.params.id));
  if (!task || (task.userId !== user.id && !user.isStaff)) {
    return res.status(404).json({ success: false, error: 'Agent task not found' });
  }
  return res.json({ success: true, task });
});

/**
 * POST /api/v1/agent/tasks
 * Queues a background AI assistant task for asynchronous execution.
 */
agentRouter.post('/tasks', async (req: Request, res: Response) => {
  const user = (req as any).user;
  const { title, prompt, taskType, targetDomain, autoApply = true } = req.body || {};

  if (!prompt || !String(prompt).trim()) {
    return res.status(400).json({ success: false, error: 'prompt is required' });
  }

  const cleanPrompt = String(prompt).trim();
  const resolvedType = inferTaskType(cleanPrompt, taskType);
  const resolvedTitle =
    (title && String(title).trim()) ||
    (resolvedType === 'dns_diagnostics'
      ? 'DNS & Nameserver Diagnostics'
      : resolvedType === 'expiry_watch'
        ? 'Domain Expiry & Renewal Check'
        : resolvedType === 'billing_summary'
          ? 'Wallet, Invoices & Promos Summary'
          : resolvedType === 'domain_audit'
            ? 'Domain Portfolio Security Audit'
            : cleanPrompt.slice(0, 60));

  const task = await db.agentTasksRepo.create({
    userId: user.id,
    title: resolvedTitle,
    prompt: cleanPrompt,
    taskType: resolvedType,
    targetDomain: targetDomain ? String(targetDomain).trim().toLowerCase() : undefined,
    autoApply: Boolean(autoApply),
  });

  agentRunner.enqueue(task.id);
  return res.status(202).json({ success: true, task });
});

/**
 * DELETE /api/v1/agent/tasks/:id
 * Removes a user's assistant task entry.
 */
agentRouter.delete('/tasks/:id', async (req: Request, res: Response) => {
  const user = (req as any).user;
  const deleted = await db.agentTasksRepo.delete(String(req.params.id), user.id);
  if (!deleted) {
    return res.status(404).json({ success: false, error: 'Agent task not found' });
  }
  return res.json({ success: true });
});

