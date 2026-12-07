'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Bot, Play, Trash2, CheckCircle2, Clock, AlertCircle, RefreshCw } from 'lucide-react';
import { Button, toast } from '@oneallhost/ui';
import { clientAuthHeaders } from '@/lib/session';

interface AgentStep {
  label: string;
  status: 'done' | 'running' | 'failed';
  detail?: string;
  timestamp: string;
}

interface AgentTask {
  id: string;
  title: string;
  prompt: string;
  taskType: string;
  targetDomain?: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  steps: AgentStep[];
  resultSummary?: string;
  actionsTaken: string[];
  error?: string;
  createdAt: string;
  completedAt?: string;
}

const PRESET_TASKS = [
  {
    title: 'Portfolio & Expiry Audit',
    taskType: 'expiry_watch',
    prompt: 'Audit my domain expirations, auto-renewal settings, wallet balance coverage, and active promos.',
  },
  {
    title: 'Live DNS & Nameserver Check',
    taskType: 'dns_diagnostics',
    prompt: 'Inspect live NS, A, and MX DNS resolution for my primary domain and flag any propagation issues.',
  },
  {
    title: 'Protect Domains Automatically',
    taskType: 'domain_audit',
    prompt: 'Audit my domains and enable auto-renew, enable WHOIS privacy, and lock domain transfer security.',
  },
  {
    title: 'Wallet & Staging Rebates Report',
    taskType: 'billing_summary',
    prompt: 'Summarize my USD/XAF wallet balance, accrued staging rental rebates, and pending invoices.',
  },
];

export const BackgroundAssistantView: React.FC = () => {
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [prompt, setPrompt] = useState('');
  const [targetDomain, setTargetDomain] = useState('');
  const [autoApply, setAutoApply] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const res = await fetch('/api/agent/tasks', { headers: clientAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success && Array.isArray(data.tasks)) {
        setTasks(data.tasks);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    const hasPending = tasks.some((t) => t.status === 'queued' || t.status === 'running');
    if (!hasPending) return;
    const timer = setInterval(loadTasks, 2500);
    return () => clearInterval(timer);
  }, [tasks, loadTasks]);

  const queueTask = async (payload: { title?: string; prompt: string; taskType?: string }) => {
    if (!payload.prompt.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/agent/tasks', {
        method: 'POST',
        headers: clientAuthHeaders(),
        body: JSON.stringify({
          ...payload,
          targetDomain: targetDomain.trim() || undefined,
          autoApply,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.error || 'Could not queue background agent task');
      }
      toast.success('Background assistant task started.');
      setPrompt('');
      await loadTasks();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to launch background task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await queueTask({ prompt });
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/agent/tasks/${id}`, {
        method: 'DELETE',
        headers: clientAuthHeaders(),
      });
      if (res.ok) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
      }
    } catch {}
  };

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h1 className="text-2xl font-extrabold text-[#091F44] tracking-tight flex items-center gap-2.5">
          <Bot className="w-6 h-6 text-[#0D3B85]" />
          <span>Background AI Assistant Agent</span>
        </h1>
        <p className="text-xs text-[#6B6E68] mt-1">
          Delegate domain audits, live DNS diagnostics, portfolio protections, and billing summaries to run asynchronously in the background.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PRESET_TASKS.map((preset) => (
          <button
            key={preset.title}
            type="button"
            disabled={isSubmitting}
            onClick={() => queueTask(preset)}
            className="p-4 rounded-md border border-[#E5E7EB] bg-white hover:border-[#0D3B85] text-left transition-colors space-y-1.5 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#091F44]">{preset.title}</span>
              <Play className="w-3.5 h-3.5 text-[#0D3B85] shrink-0" />
            </div>
            <p className="text-[11px] text-[#6B6E68] line-clamp-2">{preset.prompt}</p>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E5E7EB] rounded-md p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-extrabold text-[#091F44]">Queue a Custom Background Task</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-[#111111] mb-1">Task Instruction</label>
            <input
              type="text"
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Run DNS diagnostics on mydomain.com and enable auto-renew..."
              className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">Target Domain (Optional)</label>
            <input
              type="text"
              value={targetDomain}
              onChange={(e) => setTargetDomain(e.target.value.toLowerCase())}
              placeholder="example.com"
              className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={autoApply}
              onChange={(e) => setAutoApply(e.target.checked)}
              className="border-gray-300 text-[#0D3B85]"
            />
            <span className="text-[#6B6E68]">
              Allow agent to apply requested account actions (auto-renew, WHOIS privacy, transfer lock, tickets)
            </span>
          </label>

          <Button type="submit" variant="primary" disabled={isSubmitting || !prompt.trim()} className="gap-2 rounded-md">
            <Bot className="w-4 h-4" />
            <span>{isSubmitting ? 'Queuing...' : 'Run in Background'}</span>
          </Button>
        </div>
      </form>

      <div className="bg-white border border-[#E5E7EB] rounded-md p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#091F44]">Background Agent Activity ({tasks.length})</h2>
          <button
            type="button"
            onClick={loadTasks}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D3B85] hover:underline cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {isLoading ? (
          <div className="text-xs text-[#6B6E68]">Loading background task history...</div>
        ) : tasks.length === 0 ? (
          <div className="text-xs text-[#6B6E68] py-4">
            No background assistant tasks queued yet. Choose a preset or enter a task above to start.
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div key={task.id} className="p-4 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-[#091F44]">{task.title}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase ${
                          task.status === 'completed'
                            ? 'bg-[#F3F8EC] text-[#4E7525]'
                            : task.status === 'failed'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-[#EFF5FC] text-[#0D3B85]'
                        }`}
                      >
                        {task.status === 'completed' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : task.status === 'failed' ? (
                          <AlertCircle className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3 animate-spin" />
                        )}
                        <span>{task.status}</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6E68] mt-1">{task.prompt}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    className="p-1.5 text-[#6B6E68] hover:text-red-600 cursor-pointer"
                    aria-label="Remove task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {task.resultSummary && (
                  <div className="p-3 bg-white border border-[#E5E7EB] text-xs text-[#111111] leading-relaxed">
                    {task.resultSummary}
                  </div>
                )}

                {task.actionsTaken && task.actionsTaken.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {task.actionsTaken.map((act, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-[#F3F8EC] text-[#4E7525] text-[11px] font-semibold">
                        ✓ {act}
                      </span>
                    ))}
                  </div>
                )}

                {task.steps && task.steps.length > 0 && (
                  <div className="space-y-1 pt-1 border-t border-[#E5E7EB]">
                    {task.steps.map((st, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 text-[11px] text-[#6B6E68]">
                        <span>• {st.label}</span>
                        {st.detail && <span className="font-medium text-[#111111] truncate max-w-xs">{st.detail}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

