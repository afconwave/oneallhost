import dns from 'dns';
import { db, type AgentTaskRecord, type AgentTaskStep } from '@oneallhost/db';

export type AgentTaskType = AgentTaskRecord['taskType'];

export function inferTaskType(prompt: string, explicitType?: string): AgentTaskType {
  if (
    explicitType === 'domain_audit' ||
    explicitType === 'dns_diagnostics' ||
    explicitType === 'expiry_watch' ||
    explicitType === 'billing_summary' ||
    explicitType === 'general_assist'
  ) {
    return explicitType;
  }
  const p = prompt.toLowerCase();
  if (p.includes('dns') || p.includes('nameserver') || p.includes('mx') || p.includes('propagat')) {
    return 'dns_diagnostics';
  }
  if (p.includes('expir') || p.includes('renew')) {
    return 'expiry_watch';
  }
  if (p.includes('bill') || p.includes('wallet') || p.includes('invoice') || p.includes('promo') || p.includes('rebate')) {
    return 'billing_summary';
  }
  if (p.includes('domain') || p.includes('whois') || p.includes('lock') || p.includes('ssl')) {
    return 'domain_audit';
  }
  return 'general_assist';
}

function extractDomainMention(prompt: string): string | undefined {
  const match = /\b([a-z0-9-]{2,63}\.(?:com|cm|org|net|io|co|africa|app|dev|store|tech|ai|online|site))\b/i.exec(prompt);
  return match ? match[1].toLowerCase() : undefined;
}

class BackgroundAgentRunner {
  private activeSet: Set<string> = new Set();
  private loopTimer: ReturnType<typeof setInterval> | null = null;

  public startBackgroundLoop() {
    if (this.loopTimer) return;
    this.loopTimer = setInterval(() => {
      this.sweepQueuedTasks().catch((err) => console.error('[AgentRunner sweep error]', err));
    }, 30_000);
  }

  public enqueue(taskId: string) {
    setImmediate(() => {
      this.runTask(taskId).catch((err) => console.error('[AgentRunner task error]', taskId, err));
    });
  }

  private async sweepQueuedTasks() {
    const all = await db.agentTasksRepo.list();
    for (const t of all) {
      if (t.status === 'queued' && !this.activeSet.has(t.id)) {
        await this.runTask(t.id);
      }
    }
  }

  public async runTask(taskId: string) {
    if (this.activeSet.has(taskId)) return;
    this.activeSet.add(taskId);

    const task = await db.agentTasksRepo.getById(taskId);
    if (!task) {
      this.activeSet.delete(taskId);
      return;
    }

    const steps: AgentTaskStep[] = [...(task.steps || [])];
    const actionsTaken: string[] = [...(task.actionsTaken || [])];

    const pushStep = async (label: string, status: AgentTaskStep['status'], detail?: string) => {
      steps.push({ label, status, detail, timestamp: new Date().toISOString() });
      await db.agentTasksRepo.update(taskId, { steps });
    };

    try {
      await db.agentTasksRepo.update(taskId, {
        status: 'running',
        startedAt: new Date().toISOString(),
      });

      await pushStep('Loading live account portfolio & billing state', 'done');
      const [user, domains, rentals, hostingPlans, payments, activePromoState] = await Promise.all([
        db.usersRepo.findById(task.userId),
        db.domainsRepo.list(task.userId),
        db.rentalsRepo.list(task.userId),
        db.hostingRepo.list(task.userId),
        db.paymentsRepo.list(task.userId),
        db.promosRepo.getActive(),
      ]);

      const promptLower = task.prompt.toLowerCase();
      const targetDomain = task.targetDomain || extractDomainMention(task.prompt) || domains[0]?.name;

      let dnsSnapshot: {
        domain: string;
        ns: string[];
        a: string[];
        mx: string[];
        txt: string[];
      } | null = null;

      if (targetDomain && (task.taskType === 'dns_diagnostics' || task.taskType === 'domain_audit' || task.taskType === 'general_assist')) {
        const [nsRes, aRes, mxRes, txtRes] = await Promise.allSettled([
          dns.promises.resolveNs(targetDomain),
          dns.promises.resolve4(targetDomain),
          dns.promises.resolveMx(targetDomain),
          dns.promises.resolveTxt(targetDomain),
        ]);
        dnsSnapshot = {
          domain: targetDomain,
          ns: nsRes.status === 'fulfilled' ? nsRes.value : [],
          a: aRes.status === 'fulfilled' ? aRes.value : [],
          mx: mxRes.status === 'fulfilled' ? mxRes.value.map((m) => `${m.priority} ${m.exchange}`) : [],
          txt: txtRes.status === 'fulfilled' ? txtRes.value.map((arr) => arr.join('')) : [],
        };
        await pushStep(
          `Inspected live DNS records for ${targetDomain}`,
          'done',
          `NS: ${dnsSnapshot.ns.length}, A: ${dnsSnapshot.a.length}, MX: ${dnsSnapshot.mx.length}`
        );
      }

      // Permitted autonomous user actions when requested in prompt
      const shouldMutate = task.autoApply !== false;
      if (shouldMutate && targetDomain) {
        const owned = domains.find((d) => d.name.toLowerCase() === targetDomain.toLowerCase());
        if (owned) {
          if (promptLower.includes('enable auto-renew') || promptLower.includes('enable autorenew')) {
            await db.domainsRepo.update(owned.id, { autoRenew: true });
            actionsTaken.push(`Enabled auto-renewal on ${owned.name}`);
          }
          if (promptLower.includes('enable whois privacy') || promptLower.includes('protect whois')) {
            await db.domainsRepo.update(owned.id, { whoisPrivacy: true });
            actionsTaken.push(`Enabled WHOIS privacy protection on ${owned.name}`);
          }
          if (promptLower.includes('lock domain') || promptLower.includes('enable transfer lock')) {
            await db.domainsRepo.update(owned.id, { transferLock: true });
            actionsTaken.push(`Enabled registrar transfer lock on ${owned.name}`);
          }
        }
      }

      if (shouldMutate && (promptLower.includes('open ticket') || promptLower.includes('create ticket') || promptLower.includes('escalate to support'))) {
        const ticket = await db.ticketsRepo.create({
          user_id: task.userId,
          subject: `Assistant Escalation: ${task.title}`,
          category: task.taskType === 'billing_summary' ? 'billing' : 'technical',
          priority: 'medium',
          messages: [
            {
              sender_id: task.userId,
              sender_name: user?.name || 'Client',
              sender_role: 'client',
              message: `Submitted via Onepanel Background AI Agent:\n\n${task.prompt}`,
            },
          ],
        });
        actionsTaken.push(`Opened support ticket ${ticket.id}`);
        await pushStep(`Created support ticket ${ticket.id}`, 'done');
      }

      const nowMs = Date.now();
      const soonDomains = domains.filter((d) => {
        const diffDays = (new Date(d.expiresAt).getTime() - nowMs) / 86400000;
        return diffDays >= 0 && diffDays <= 30;
      });
      const totalRebateUsd = rentals.reduce((acc, r) => acc + Number(r.rebateCreditUsd || 0), 0);
      const pendingPayments = payments.filter((p) => p.status === 'pending');

      const contextPayload = {
        walletUsd: user?.balanceUsd ?? 0,
        walletXaf: user?.balanceXaf ?? 0,
        domainsCount: domains.length,
        expiringWithin30Days: soonDomains.map((d) => ({ name: d.name, expiresAt: d.expiresAt, autoRenew: d.autoRenew })),
        hostingPlansCount: hostingPlans.length,
        activeRentalsCount: rentals.filter((r) => r.status === 'active').length,
        stagingRebateCreditUsd: Number(totalRebateUsd.toFixed(2)),
        pendingPaymentsCount: pendingPayments.length,
        activePromoCode: activePromoState.bannerPromo?.code || activePromoState.promos[0]?.code || null,
        dnsSnapshot,
        actionsTaken,
      };

      const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
      let summary = '';

      if (geminiKey) {
        try {
          const llmRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: AbortSignal.timeout(12000),
              body: JSON.stringify({
                contents: [
                  {
                    role: 'user',
                    parts: [
                      {
                        text: `You are Onepanel Background Assistant for Oneallhost. Respond concisely and factually using ONLY this verified account snapshot (never invent fields).\n\nUser request: ${task.prompt}\n\nVerified data:\n${JSON.stringify(contextPayload, null, 2)}`,
                      },
                    ],
                  },
                ],
              }),
            }
          );
          if (llmRes.ok) {
            const llmJson: any = await llmRes.json();
            summary = llmJson?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
            if (summary) await pushStep('Synthesized actionable report via Gemini model', 'done');
          }
        } catch {
          // Deterministic report below will be used if external LLM call fails or times out
        }
      }

      if (!summary) {
        const lines: string[] = [];
        lines.push(`Portfolio scan complete: ${domains.length} domain(s), ${hostingPlans.length} hosting service(s), ${rentals.length} staging lease(s).`);
        lines.push(`Wallet balance: $${contextPayload.walletUsd.toFixed(2)} USD (${contextPayload.walletXaf.toLocaleString()} XAF) | Accrued staging rebate: $${contextPayload.stagingRebateCreditUsd.toFixed(2)} USD.`);
        if (soonDomains.length > 0) {
          lines.push(
            `Expiring within 30 days: ${soonDomains.map((d) => `${d.name} (${d.expiresAt}, auto-renew ${d.autoRenew ? 'ON' : 'OFF'})`).join('; ')}.`
          );
        }
        if (dnsSnapshot) {
          lines.push(
            `Live DNS (${dnsSnapshot.domain}): NS=[${dnsSnapshot.ns.join(', ') || 'none'}], A=[${dnsSnapshot.a.join(', ') || 'none'}], MX=[${dnsSnapshot.mx.join(', ') || 'none'}].`
          );
        }
        if (pendingPayments.length > 0) {
          lines.push(`Pending payments awaiting settlement: ${pendingPayments.length}.`);
        }
        if (contextPayload.activePromoCode) {
          lines.push(`Active promo available: ${contextPayload.activePromoCode}.`);
        }
        if (actionsTaken.length > 0) {
          lines.push(`Completed background actions: ${actionsTaken.join('; ')}.`);
        }
        summary = lines.join(' ');
        await pushStep('Generated verified diagnostic report', 'done');
      }

      await db.agentTasksRepo.update(taskId, {
        status: 'completed',
        steps,
        actionsTaken,
        resultSummary: summary,
        completedAt: new Date().toISOString(),
      });
      await db.auditLogsRepo.log('AGENT_TASK_COMPLETED', user?.email || task.userId, task.title, {
        taskId,
        actionsTakenCount: actionsTaken.length,
      });
    } catch (err: any) {
      await pushStep('Background execution encountered an error', 'failed', err?.message || 'Unknown error');
      await db.agentTasksRepo.update(taskId, {
        status: 'failed',
        steps,
        actionsTaken,
        error: err?.message || 'Background agent execution failed',
        completedAt: new Date().toISOString(),
      });
    } finally {
      this.activeSet.delete(taskId);
    }
  }
}

export const agentRunner = new BackgroundAgentRunner();

