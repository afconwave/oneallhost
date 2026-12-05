import { Router, Request, Response } from 'express';
import { db } from '@oneallhost/db';

export const promosRouter = Router();

/**
 * GET /api/v1/promos/active
 * Returns currently active promos and featured banner campaign with server timestamp for countdown sync.
 */
promosRouter.get('/active', async (_req: Request, res: Response) => {
  const { bannerPromo, promos } = await db.promosRepo.getActive();
  return res.json({
    success: true,
    serverNow: new Date().toISOString(),
    bannerPromo,
    promos,
  });
});

/**
 * POST /api/v1/promos/validate
 * Validates a promo code against active campaigns and calculates order discount in USD.
 */
promosRouter.post('/validate', async (req: Request, res: Response) => {
  const { code, amountUsd = 0 } = req.body || {};
  if (!code || !String(code).trim()) {
    return res.status(400).json({ success: false, error: 'Promo code is required' });
  }
  const result = await db.promosRepo.validateCode(String(code), Number(amountUsd) || 0);
  if (!result.valid) {
    return res.status(400).json({ success: false, error: result.error });
  }
  return res.json({
    success: true,
    promo: result.promo,
    discountUsd: result.discountUsd,
    finalAmountUsd: result.finalAmountUsd,
  });
});

