import { Router, Request, Response } from 'express';
import { requireAuth } from '../middleware/auth';
import { requireSettledPayment } from '../lib/settled-payment';
import { namecheapService } from '../services/namecheap';
import { db } from '@oneallhost/db';
import { CATALOG } from '../catalog/plans';
import { whmClient } from '../services/whm';

export const ordersRouter = Router();
ordersRouter.use(requireAuth);

ordersRouter.post('/fulfill', async (req: Request, res: Response) => {
  const user = (req as any).user;
  const { paymentReference, promoCode, items = [] } = req.body || {};
  const pay = await requireSettledPayment(user.id, paymentReference);
  if (!pay.ok) return res.status(402).json({ error: pay.error });

  if (promoCode) {
    const promo = await db.promosRepo.findByCode(String(promoCode));
    if (promo) {
      await db.promosRepo.update(promo.id, { redemptions: (promo.redemptions || 0) + 1 });
    }
  }

  const results: any[] = [];
  for (const item of items) {
    const kind = String(item.kind || item.type || '');
    if (kind === 'domain' && item.domainName) {
      const years = Math.max(1, Number(item.years) || 1);
      const nc = await namecheapService.register(item.domainName, years, item.contact);
      if (nc.success) {
        const domain = await db.domainsRepo.create({
          userId: user.id,
          name: String(item.domainName).toLowerCase(),
          registrar: 'Oneallhost / Namecheap',
          expiresAt: new Date(Date.now() + years * 365 * 86400000).toISOString().split('T')[0],
          status: 'active',
          whoisPrivacy: item.whoisPrivacy ?? true,
          transferLock: true,
          autoRenew: true,
          nameservers: ['ns1.oneallhost.com', 'ns2.oneallhost.com'],
        });
        results.push({ kind, ok: true, domain, registrar: nc });
      } else {
        results.push({ kind, ok: false, error: nc.error });
      }
    } else if (kind === 'renew' && item.domainName) {
      const years = Math.max(1, Number(item.years) || 1);
      const nc = await namecheapService.renew(item.domainName, years);
      if (nc.success) {
        const existing = (await db.domainsRepo.list(user.id)).find(
          (d) => d.name.toLowerCase() === String(item.domainName).toLowerCase()
        );
        if (existing) {
          const baseMs = Math.max(Date.now(), new Date(existing.expiresAt).getTime());
          const nextExpiry = new Date(baseMs + years * 365 * 86400000).toISOString().split('T')[0];
          await db.domainsRepo.update(existing.id, { expiresAt: nextExpiry, status: 'active' });
        }
        results.push({ kind, ok: true, registrar: nc });
      } else {
        results.push({ kind, ok: false, error: nc.error });
      }
    } else if (kind === 'transfer' && item.domainName) {
      if (!item.authCode || !String(item.authCode).trim()) {
        results.push({ kind, ok: false, error: 'EPP authorization code is required for domain transfer' });
        continue;
      }
      const years = Math.max(1, Number(item.years) || 1);
      const nc = await namecheapService.transfer(item.domainName, String(item.authCode).trim(), years);
      if (nc.success) {
        const domain = await db.domainsRepo.create({
          userId: user.id,
          name: String(item.domainName).toLowerCase(),
          registrar: 'Oneallhost / Namecheap',
          expiresAt: new Date(Date.now() + years * 365 * 86400000).toISOString().split('T')[0],
          status: 'active',
          whoisPrivacy: item.whoisPrivacy ?? true,
          transferLock: true,
          autoRenew: true,
          nameservers: ['ns1.oneallhost.com', 'ns2.oneallhost.com'],
        });
        results.push({ kind, ok: true, domain, registrar: nc });
      } else {
        results.push({ kind, ok: false, error: nc.error });
      }
    } else if (kind === 'hosting' && item.planId && item.domain) {
      const plan = CATALOG.find((p) => p.id === item.planId);
      if (!plan) {
        results.push({ kind, ok: false, error: 'Unknown plan' });
        continue;
      }
      const username = String(item.domain).replace(/[^a-z0-9]/gi, '').slice(0, 8).toLowerCase() || 'site';
      const whm = await whmClient.createAccount({
        domain: String(item.domain).toLowerCase(),
        username,
        password: `OnH${Math.random().toString(36).slice(2, 10)}!1A`,
        contactEmail: user.email,
        package: plan.whmPackage || 'onh_starter',
      });
      const account = await db.hostingRepo.create({
        userId: user.id,
        domain: String(item.domain).toLowerCase(),
        planId: plan.id,
        planName: plan.name,
        tier: plan.family || 'hosting',
        whmUsername: username,
        status: whm.success ? 'active' : 'pending_whm',
        monthlyPriceUsd: plan.priceUsd,
        paymentReference,
      });
      results.push({ kind, ok: whm.success, queued: !whm.success, plan: plan.id, account, message: whm.message });
    } else if (kind === 'rental' && item.subdomain) {
      results.push({ kind, ok: false, error: 'Use POST /rentals/create with the same paymentReference' });
    } else {
      results.push({ kind: kind || 'unknown', ok: false, error: 'Unsupported cart item' });
    }
  }

  await db.auditLogsRepo.log('ORDER_FULFILL', user.email, paymentReference, { count: results.length, promoCode });
  return res.json({ success: results.every((r) => r.ok), paymentReference, results });
});
