import { Router, Request, Response } from 'express';
import dns from 'dns';
import { namecheapService } from '../services/namecheap';
import { db } from '@oneallhost/db';

export const domainRouter = Router();

domainRouter.get('/provider-status', (_req: Request, res: Response) => {
  return res.json({
    success: true,
    registrar: 'namecheap-xml',
    namecheapConfigured: namecheapService.configured(),
  });
});

const dnsRecordsStore: Map<string, Array<{ id: string; type: string; host: string; value: string; ttl: number; priority?: number }>> = new Map();

async function ownedDomain(req: Request, domainId: string) {
  const user = (req as any).user;
  const list = await db.domainsRepo.list(user?.isStaff ? undefined : user?.id);
  return list.find((d) => d.id === domainId);
}

domainRouter.get('/dns/probe', async (_req: Request, res: Response) => {
  const host = process.env.NS1_HOSTNAME || 'ns1.oneallhost.com';
  const started = Date.now();
  try {
    const addresses = await dns.promises.resolve4(host);
    return res.json({
      nameserver: host,
      resolvedIp: addresses[0] || null,
      latencyMs: Date.now() - started,
      invented: false,
    });
  } catch (err: any) {
    return res.status(502).json({
      nameserver: host,
      error: err.message || 'NS lookup failed',
      invented: false,
    });
  }
});

domainRouter.get('/search', async (req: Request, res: Response) => {
  const query = (req.query.q as string || '').toLowerCase().trim();
  if (!query) return res.status(400).json({ error: 'Query parameter q is required' });
  const results = await namecheapService.searchAvailability(query);
  return res.json({ query, results });
});

domainRouter.get('/whois', async (req: Request, res: Response) => {
  const rawDomain = (req.query.domain as string || '').toLowerCase().trim().replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/.*$/, '');
  if (!rawDomain) return res.status(400).json({ error: 'domain query parameter is required' });

  const dnsPromises = dns.promises;
  let nameservers: string[] = [];
  let aRecords: string[] = [];
  let aaaaRecords: string[] = [];
  let mxRecords: any[] = [];
  let txtRecords: string[][] = [];
  let soaRecord: any = null;

  const [nsRes, aRes, aaaaRes, mxRes, txtRes, soaRes] = await Promise.allSettled([
    dnsPromises.resolveNs(rawDomain),
    dnsPromises.resolve4(rawDomain),
    dnsPromises.resolve6(rawDomain),
    dnsPromises.resolveMx(rawDomain),
    dnsPromises.resolveTxt(rawDomain),
    dnsPromises.resolveSoa(rawDomain),
  ]);

  if (nsRes.status === 'fulfilled') nameservers = nsRes.value;
  if (aRes.status === 'fulfilled') aRecords = aRes.value;
  if (aaaaRes.status === 'fulfilled') aaaaRecords = aaaaRes.value;
  if (mxRes.status === 'fulfilled') mxRecords = mxRes.value;
  if (txtRes.status === 'fulfilled') txtRecords = txtRes.value;
  if (soaRes.status === 'fulfilled') soaRecord = soaRes.value;

  const isDnsRegistered = nameservers.length > 0 || aRecords.length > 0 || soaRecord !== null;
  let isRegistered = isDnsRegistered;
  let rdapRegistrar: string | null = null;
  let rdapCreationDate: string | null = null;
  let rdapExpiryDate: string | null = null;
  let rdapUpdatedDate: string | null = null;
  let rdapStatus: string[] = [];

  try {
    const rdapRes = await fetch(`https://rdap.org/domain/${rawDomain}`, {
      method: 'GET',
      headers: { Accept: 'application/rdap+json,application/json' },
      signal: AbortSignal.timeout(4000),
    });
    if (rdapRes.ok) {
      isRegistered = true;
      const rdapData: any = await rdapRes.json();
      if (Array.isArray(rdapData.status)) rdapStatus = rdapData.status;
      if (Array.isArray(rdapData.events)) {
        for (const ev of rdapData.events) {
          if (ev.eventAction === 'registration') rdapCreationDate = ev.eventDate?.split('T')[0];
          if (ev.eventAction === 'expiration') rdapExpiryDate = ev.eventDate?.split('T')[0];
          if (ev.eventAction === 'last changed' || ev.eventAction === 'last update') rdapUpdatedDate = ev.eventDate?.split('T')[0];
        }
      }
      if (Array.isArray(rdapData.entities)) {
        for (const ent of rdapData.entities) {
          if (ent.roles?.includes('registrar') && ent.vcardArray?.[1]) {
            for (const prop of ent.vcardArray[1]) {
              if (prop[0] === 'fn' && prop[3]) {
                rdapRegistrar = prop[3];
                break;
              }
            }
          }
        }
      }
      if (nameservers.length === 0 && Array.isArray(rdapData.nameservers)) {
        nameservers = rdapData.nameservers.map((n: any) => n.ldhName || n.handle).filter(Boolean);
      }
    } else if (rdapRes.status === 404 && !isDnsRegistered) {
      isRegistered = false;
    }
  } catch {
    /* DNS-only fallback */
  }

  return res.json({
    success: true,
    domain: rawDomain,
    isRegistered,
    status: isRegistered ? (rdapStatus.join(', ') || 'registered') : 'available',
    registrar: isRegistered ? (rdapRegistrar || null) : null,
    nameservers,
    ipAddresses: aRecords,
    dns: { a: aRecords, aaaa: aaaaRecords, ns: nameservers, mx: mxRecords, txt: txtRecords, soa: soaRecord },
    whois: {
      creationDate: rdapCreationDate,
      expiryDate: rdapExpiryDate,
      updatedDate: rdapUpdatedDate,
    },
  });
});

domainRouter.get('/:id/dns', async (req: Request, res: Response) => {
  const domain = await ownedDomain(req, String(req.params.id));
  if (!domain) return res.status(404).json({ error: 'Domain not found' });

  const localRecords = dnsRecordsStore.get(domain.id) || [];
  if (namecheapService.configured()) {
    const live = await namecheapService.getDnsHosts(domain.name);
    if (live.success) {
      dnsRecordsStore.set(domain.id, live.hosts);
      return res.json({ success: true, domainId: domain.id, source: 'namecheap-live', records: live.hosts });
    }
    return res.json({
      success: true,
      domainId: domain.id,
      source: 'local-cache',
      registrarNote: live.error,
      records: localRecords,
    });
  }
  return res.json({ success: true, domainId: domain.id, source: 'local-cache', records: localRecords });
});

domainRouter.post('/:id/dns', async (req: Request, res: Response) => {
  const domain = await ownedDomain(req, String(req.params.id));
  if (!domain) return res.status(404).json({ error: 'Domain not found' });
  const { type, host, value, ttl = 1800, priority } = req.body || {};
  if (!type || !host || !value) return res.status(400).json({ error: 'type, host, and value are required' });

  const record = {
    id: `rec-${Date.now()}`,
    type: String(type).toUpperCase(),
    host: String(host).trim(),
    value: String(value).trim(),
    ttl: Number(ttl),
    priority: priority ? Number(priority) : undefined,
  };

  let baseRecords = dnsRecordsStore.get(domain.id) || [];
  if (namecheapService.configured() && baseRecords.length === 0) {
    const live = await namecheapService.getDnsHosts(domain.name);
    if (live.success) baseRecords = live.hosts;
  }

  const nextRecords = [...baseRecords, record];
  dnsRecordsStore.set(domain.id, nextRecords);

  let registrarSynced = false;
  let note = 'Stored in zone cache.';
  if (namecheapService.configured()) {
    const sync = await namecheapService.setDnsHosts(domain.name, nextRecords);
    registrarSynced = sync.success;
    note = sync.success ? 'Published to Namecheap live Anycast DNS.' : `Cached locally (Namecheap: ${sync.error})`;
  }

  await db.auditLogsRepo.log('DNS_RECORD_ADDED', (req as any).user.email, `${domain.name} ${record.type} ${record.host}`, {
    registrarSynced,
  });
  return res.status(201).json({ success: true, registrarSynced, note, record, records: nextRecords });
});

domainRouter.delete('/:id/dns/:recId', async (req: Request, res: Response) => {
  const domain = await ownedDomain(req, String(req.params.id));
  if (!domain) return res.status(404).json({ error: 'Domain not found' });

  const existing = dnsRecordsStore.get(domain.id) || [];
  const filtered = existing.filter((r) => r.id !== String(req.params.recId));
  dnsRecordsStore.set(domain.id, filtered);

  let registrarSynced = false;
  if (namecheapService.configured() && filtered.length > 0) {
    const sync = await namecheapService.setDnsHosts(domain.name, filtered);
    registrarSynced = sync.success;
  }

  await db.auditLogsRepo.log('DNS_RECORD_REMOVED', (req as any).user.email, `${domain.name} ${req.params.recId}`);
  return res.json({ success: true, registrarSynced, records: filtered });
});

domainRouter.put('/:id/nameservers', async (req: Request, res: Response) => {
  const domain = await ownedDomain(req, String(req.params.id));
  if (!domain) return res.status(404).json({ error: 'Domain not found' });

  const incoming: string[] = Array.isArray(req.body?.nameservers)
    ? req.body.nameservers.map((s: any) => String(s).trim()).filter(Boolean)
    : [];
  if (incoming.length < 2) {
    return res.status(400).json({ error: 'At least 2 nameservers are required' });
  }

  const sync = namecheapService.configured()
    ? await namecheapService.setCustomNameservers(domain.name, incoming)
    : { success: false, error: 'Namecheap API not configured' };

  const updated = await db.domainsRepo.update(domain.id, { nameservers: incoming });
  await db.auditLogsRepo.log('DOMAIN_NS_UPDATED', (req as any).user.email, domain.name, {
    nameservers: incoming,
    registrarSynced: sync.success,
  });
  return res.json({
    success: true,
    registrarSynced: sync.success,
    note: sync.success ? 'Nameservers synced to Namecheap.' : sync.error,
    domain: updated,
  });
});

domainRouter.put('/:id/whois', async (req: Request, res: Response) => {
  const domain = await ownedDomain(req, String(req.params.id));
  if (!domain) return res.status(404).json({ error: 'Domain not found' });
  const updated = await db.domainsRepo.update(domain.id, { whoisPrivacy: Boolean(req.body?.enabled) });
  return res.json({ success: true, domain: updated });
});

domainRouter.put('/:id/lock', async (req: Request, res: Response) => {
  const domain = await ownedDomain(req, String(req.params.id));
  if (!domain) return res.status(404).json({ error: 'Domain not found' });
  const enabled = Boolean(req.body?.enabled);

  const sync = namecheapService.configured()
    ? await namecheapService.setRegistrarLock(domain.name, enabled)
    : { success: false, error: 'Namecheap API not configured' };

  const updated = await db.domainsRepo.update(domain.id, { transferLock: enabled });
  await db.auditLogsRepo.log('DOMAIN_LOCK_UPDATED', (req as any).user.email, domain.name, {
    enabled,
    registrarSynced: sync.success,
  });
  return res.json({
    success: true,
    registrarSynced: sync.success,
    note: sync.success ? `Registrar lock ${enabled ? 'enabled' : 'disabled'} on Namecheap.` : sync.error,
    domain: updated,
  });
});

domainRouter.post('/:id/epp', async (req: Request, res: Response) => {
  const domain = await ownedDomain(req, String(req.params.id));
  if (!domain) return res.status(404).json({ error: 'Domain not found' });

  const info = await namecheapService.getDomainInfo(domain.name);
  if (!info.success) {
    return res.status(400).json({
      success: false,
      error: info.error || 'Could not query registrar domain info for EPP status',
      domainId: domain.id,
    });
  }
  return res.json({
    success: true,
    domain: domain.name,
    registrarStatus: info.status,
    expires: info.expires,
    note: 'Namecheap sends EPP auth codes directly to the verified registrant email upon domain unlock.',
  });
});
