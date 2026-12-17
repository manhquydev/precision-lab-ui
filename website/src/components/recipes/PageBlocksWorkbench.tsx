import { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Monitor,
  Send,
  Smartphone,
  Sparkles,
  Tablet,
  X,
} from 'lucide-react';
import { ADAPTED_BLOCKS_DATA, PAGE_BLOCKS } from '@/generated/content';
import { useI18n } from '@/lib/i18n';
import type { TargetFramework } from '@/server/edge-mcp';
import { RECIPES_COPY } from './recipes-copy';
import { AccessibleChartAndTelemetryDemo } from './AccessibleChartAndTelemetryDemo';
import { AccessibleKanbanAndBoardDemo } from './AccessibleKanbanAndBoardDemo';

type StageWidth = 'full' | 'tablet' | 'mobile';

interface PageBlocksWorkbenchProps {
  framework: TargetFramework;
  onJumpToRecipe?: (slug: string) => void;
}

const STAGE_WIDTH_CLASSES: Record<StageWidth, string> = {
  full: 'w-full',
  tablet: 'w-full max-w-[768px] mx-auto',
  mobile: 'w-full max-w-[375px] mx-auto',
};

function AiChatStudioPreview() {
  const sessions = [
    { id: 's1', title: 'Token Audit & Contrast', model: 'claude-sonnet' },
    { id: 's2', title: 'Checkout Flow Refactor', model: 'gpt-4o' },
    { id: 's3', title: 'Mobile Nav Touch Targets', model: 'gemini-2.5' },
  ];
  const [activeSessionId, setActiveSessionId] = useState('s1');
  const [diffStatus, setDiffStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [draft, setDraft] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [messages, setMessages] = useState<Array<{ id: string; role: 'user' | 'assistant'; text: string }>>([
    {
      id: 'm1',
      role: 'user',
      text: 'Replace hardcoded hex colors in Header.tsx with semantic OKLCH tokens.',
    },
    {
      id: 'm2',
      role: 'assistant',
      text: 'Prepared patch using var(--surface-elevated) and var(--border-hairline). Ready for review.',
    },
  ]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? sessions[0];

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, role: 'user', text: trimmed },
      {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        text: `Queued "${trimmed}" in ${activeSession.title}.`,
      },
    ]);
    setDraft('');
  };

  return (
    <div
      role="region"
      aria-label="AI Chat Studio preview"
      className="grid min-w-0 grid-cols-1 gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 md:grid-cols-[200px_1fr]"
    >
      <aside className="min-w-0 space-y-2 border-b border-[var(--border-hairline)] pb-3 md:border-b-0 md:border-r md:pb-0 md:pr-3">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Sessions
        </div>
        <div className="flex flex-col gap-1.5">
          {sessions.map((s) => {
            const isActive = s.id === activeSessionId;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveSessionId(s.id)}
                className={`flex min-h-11 touch-manipulation flex-col items-start justify-center rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors ${
                  isActive
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)] hover:border-[var(--brand-primary)]'
                }`}
              >
                <span className="line-clamp-1 font-medium">{s.title}</span>
                <span className="font-mono text-[10px] opacity-80">{s.model}</span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col justify-between gap-3">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2">
            <span className="text-xs font-semibold text-[var(--text-primary)]">{activeSession.title}</span>
            <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
              {activeSession.model}
            </span>
          </div>

          <div className="space-y-2">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'border-[var(--brand-primary)]/40 bg-[var(--surface-elevated)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-muted)]'
                }`}
              >
                <span className="mr-1.5 font-mono text-[10px] uppercase text-[var(--brand-primary)]">
                  {msg.role}
                </span>
                {msg.text}
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-[var(--text-primary)]">
                src/components/Header.tsx
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Status: {diffStatus}
              </span>
            </div>
            <pre className="mt-2 overflow-x-auto rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-2 font-mono text-[11px] text-[var(--text-primary)]">
              {'- bg-[#111318] border-[#262a34]\n+ bg-[var(--surface-elevated)] border-[var(--border-hairline)]'}
            </pre>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={diffStatus === 'approved'}
                onClick={() => setDiffStatus('approved')}
                className={`inline-flex min-h-11 touch-manipulation items-center rounded-md px-3 text-xs font-medium transition-colors ${
                  diffStatus === 'approved'
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                Approve Diff
              </button>
              <button
                type="button"
                aria-pressed={diffStatus === 'rejected'}
                onClick={() => setDiffStatus('rejected')}
                className={`inline-flex min-h-11 touch-manipulation items-center rounded-md px-3 text-xs font-medium transition-colors ${
                  diffStatus === 'rejected'
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                    : 'border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
                }`}
              >
                Request Revision
              </button>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isComposing) handleSend();
          }}
          className="flex min-w-0 items-center gap-2 border-t border-[var(--border-hairline)] pt-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing && !isComposing) {
                e.preventDefault();
                handleSend();
              }
            }}
            aria-label="Prompt composer"
            placeholder="Ask agent to refine tokens..."
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 md:text-sm"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}

function SaasLandingPreview() {
  const [annual, setAnnual] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<'starter' | 'pro'>('pro');

  const tiers = [
    { id: 'starter' as const, name: 'Starter', monthly: 19, annual: 15, quota: '10k audits / mo' },
    { id: 'pro' as const, name: 'Pro Studio', monthly: 49, annual: 39, quota: 'Unlimited audits' },
  ];

  return (
    <div
      role="region"
      aria-label="SaaS Landing preview"
      className="min-w-0 space-y-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4"
    >
      <div className="space-y-2 border-b border-[var(--border-hairline)] pb-4">
        <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--brand-primary)]">
          Precision Lab Release
        </span>
        <h4 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
          Ship deterministic UI systems with zero token drift
        </h4>
        <p className="max-w-xl text-xs leading-relaxed text-[var(--text-muted)]">
          Composable bento surfaces, verified contrast budgets, and multi-framework registry blocks.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 sm:col-span-2">
          <div className="font-mono text-[11px] uppercase text-[var(--brand-primary)]">Bento Feature 01</div>
          <div className="mt-1 text-sm font-semibold text-[var(--text-primary)]">Asymmetric Grid Architecture</div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Collapses cleanly to a single column at 375px without horizontal overflow.
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
          <div className="font-mono text-[11px] uppercase text-[var(--brand-primary)]">Telemetry</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[var(--text-primary)]">99.98%</div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">WCAG AA contrast compliance</p>
        </div>
      </div>

      <div className="space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text-primary)]">Pricing & Billing Cycle</span>
          <div role="group" aria-label="Billing cycle" className="flex gap-1.5">
            <button
              type="button"
              aria-pressed={!annual}
              onClick={() => setAnnual(false)}
              className={`min-h-11 touch-manipulation rounded-md border px-3 text-xs font-medium transition-colors ${
                !annual
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              aria-pressed={annual}
              onClick={() => setAnnual(true)}
              className={`min-h-11 touch-manipulation rounded-md border px-3 text-xs font-medium transition-colors ${
                annual
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
              }`}
            >
              Annual (-20%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {tiers.map((tier) => {
            const isSelected = selectedPlan === tier.id;
            const price = annual ? tier.annual : tier.monthly;
            return (
              <button
                key={tier.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedPlan(tier.id)}
                className={`flex min-h-11 touch-manipulation flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] hover:border-[var(--brand-primary)]'
                }`}
              >
                <span className="text-xs font-semibold text-[var(--text-primary)]">{tier.name}</span>
                <span className="font-mono text-lg font-bold tabular-nums text-[var(--brand-primary)]">
                  ${price}/mo
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">{tier.quota}</span>
              </button>
            );
          })}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-muted)]">
        <span>Precision Lab Systems</span>
        <span className="font-mono">Selected: {selectedPlan} ({annual ? 'annual' : 'monthly'})</span>
      </footer>
    </div>
  );
}

function AdminOpsConsolePreview() {
  const rows = [
    { id: 'edge-us-east', region: 'us-east-1', status: 'Healthy', latency: '18ms', owner: 'Platform' },
    { id: 'edge-eu-west', region: 'eu-west-1', status: 'Degraded', latency: '142ms', owner: 'Edge Proxy' },
    { id: 'edge-ap-south', region: 'ap-southeast-1', status: 'Healthy', latency: '24ms', owner: 'Core API' },
  ];
  const [filter, setFilter] = useState<'All' | 'Healthy' | 'Degraded'>('All');
  const [drawerRowId, setDrawerRowId] = useState<string | null>(null);

  const visibleRows = useMemo(
    () => (filter === 'All' ? rows : rows.filter((r) => r.status === filter)),
    [filter]
  );
  const drawerRow = rows.find((r) => r.id === drawerRowId) ?? null;

  return (
    <div
      role="region"
      aria-label="Admin Ops Console preview"
      className="min-w-0 space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4"
    >
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
          <div className="text-[11px] text-[var(--text-muted)]">Active Nodes</div>
          <div className="font-mono text-lg font-bold tabular-nums text-[var(--text-primary)]">48 / 48</div>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
          <div className="text-[11px] text-[var(--text-muted)]">P95 Latency</div>
          <div className="font-mono text-lg font-bold tabular-nums text-[var(--text-primary)]">24ms</div>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
          <div className="text-[11px] text-[var(--text-muted)]">Open Incidents</div>
          <div className="font-mono text-lg font-bold tabular-nums text-[var(--brand-primary)]">1</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Healthy', 'Degraded'] as const).map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={filter === status}
            onClick={() => setFilter(status)}
            className={`min-h-11 touch-manipulation rounded-lg border px-3 text-xs font-medium transition-colors ${
              filter === status
                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)]">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)]">
              <th className="px-3 py-2 font-mono font-medium">Node</th>
              <th className="px-3 py-2 font-mono font-medium">Region</th>
              <th className="px-3 py-2 font-mono font-medium">Status</th>
              <th className="px-3 py-2 font-mono font-medium">Latency</th>
              <th className="px-3 py-2 font-mono font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.id} className="border-b border-[var(--border-hairline)] last:border-b-0">
                <td className="px-3 py-2 font-mono text-[var(--text-primary)]">{row.id}</td>
                <td className="px-3 py-2 text-[var(--text-muted)]">{row.region}</td>
                <td className="px-3 py-2 text-[var(--text-primary)]">{row.status}</td>
                <td className="px-3 py-2 font-mono tabular-nums text-[var(--text-muted)]">{row.latency}</td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setDrawerRowId(row.id)}
                    className="min-h-11 touch-manipulation rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
                  >
                    Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {drawerRow && (
        <div
          role="region"
          aria-label="Node detail drawer"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--brand-primary)] bg-[var(--surface-elevated)] p-3"
        >
          <div className="space-y-0.5 text-xs">
            <div className="font-mono font-semibold text-[var(--text-primary)]">{drawerRow.id}</div>
            <div className="text-[var(--text-muted)]">
              Owner: {drawerRow.owner} · Region: {drawerRow.region} · Latency: {drawerRow.latency}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerRowId(null)}
            aria-label="Close detail drawer"
            className="inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

function SettingsAndBillingPreview() {
  const [workspaceName, setWorkspaceName] = useState('Precision Lab Core');
  const [savedNotice, setSavedNotice] = useState(false);
  const [plan, setPlan] = useState<'starter' | 'pro' | 'enterprise'>('pro');

  const quotaPct = plan === 'starter' ? 84 : plan === 'pro' ? 42 : 12;

  return (
    <div
      role="region"
      aria-label="Settings and Billing preview"
      className="min-w-0 space-y-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSavedNotice(true);
          window.setTimeout(() => setSavedNotice(false), 1800);
        }}
        className="space-y-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3"
      >
        <label htmlFor="block-workspace-name" className="block text-xs font-semibold text-[var(--text-primary)]">
          Workspace Profile Name
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="block-workspace-name"
            type="text"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 text-base text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]/40 md:text-sm"
          />
          <button
            type="submit"
            className="min-h-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90"
          >
            {savedNotice ? 'Saved' : 'Save Changes'}
          </button>
        </div>
      </form>

      <div className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--text-primary)]">Monthly API Quota</span>
          <span className="font-mono tabular-nums text-[var(--text-muted)]">{quotaPct}% used</span>
        </div>
        <div
          role="meter"
          aria-label="Monthly API quota"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={quotaPct}
          className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-canvas)]"
        >
          <div
            className="h-full rounded-full bg-[var(--brand-primary)] transition-[width]"
            style={{ width: `${quotaPct}%` }}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-[var(--text-primary)]">Plan Tier</div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(['starter', 'pro', 'enterprise'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              aria-pressed={plan === tier}
              onClick={() => setPlan(tier)}
              className={`min-h-11 touch-manipulation rounded-lg border px-3 text-xs font-medium capitalize transition-colors ${
                plan === tier
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function OpsTriageWorkbenchPreview() {
  const [filter, setFilter] = useState<'all' | 'urgent' | 'needs-review'>('all');
  const [selectedId, setSelectedId] = useState('TRG-4018');
  const [approvedIds, setApprovedIds] = useState<string[]>([]);

  const items = [
    {
      id: 'TRG-4018',
      title: 'Checkout VAT exemption mismatch',
      priority: 'urgent' as const,
      requester: 'Linh Nguyen',
      timestamp: '09:42 UTC',
    },
    {
      id: 'TRG-4017',
      title: 'Role permission boundary review',
      priority: 'needs-review' as const,
      requester: 'Kenji Sato',
      timestamp: '09:15 UTC',
    },
    {
      id: 'TRG-4015',
      title: 'Catalog rate-limit burst threshold',
      priority: 'urgent' as const,
      requester: 'Elena Vance',
      timestamp: '08:30 UTC',
    },
  ];

  const visible = items.filter((item) => filter === 'all' || item.priority === filter);
  const active = visible.find((item) => item.id === selectedId) ?? visible[0];

  return (
    <div className="min-w-0 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Operations Triage Workbench
        </span>
        <div role="tablist" aria-label="Queue filter" className="inline-flex flex-wrap gap-1">
          {(['all', 'urgent', 'needs-review'] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`min-h-11 touch-manipulation rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                filter === f
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
              }`}
            >
              {f === 'needs-review' ? 'Needs Review' : f === 'urgent' ? 'Urgent' : 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div role="listbox" aria-label="Triage queue" className="min-w-0 space-y-2 lg:col-span-7">
          {visible.map((item) => {
            const isSelected = active?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => setSelectedId(item.id)}
                className={`flex min-h-11 w-full touch-manipulation flex-col gap-1 rounded-lg border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-[var(--brand-primary)] bg-[var(--surface-elevated)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--brand-primary)]">{item.id}</span>
                  <span>{item.timestamp}</span>
                </div>
                <div className="line-clamp-1 text-xs font-medium text-[var(--text-primary)]">
                  {item.title}
                </div>
              </button>
            );
          })}
        </div>

        {active ? (
          <aside className="min-w-0 space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3.5 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--brand-primary)]">
                {active.id}
              </span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {approvedIds.includes(active.id) ? 'Approved' : 'Open'}
              </span>
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{active.title}</div>
            <div className="text-xs text-[var(--text-muted)]">Requester: {active.requester}</div>
            <button
              type="button"
              onClick={() =>
                setApprovedIds((prev) => (prev.includes(active.id) ? prev : [...prev, active.id]))
              }
              className="min-h-11 w-full touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90"
            >
              {approvedIds.includes(active.id) ? 'Approved' : 'Approve Item'}
            </button>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

function BookingAndOnboardingFlowPreview() {
  return (
    <div
      data-block="block-booking-and-onboarding-flow"
      className="grid grid-cols-1 gap-3 lg:grid-cols-12"
    >
      <div className="space-y-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3.5 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--brand-primary)]">
            Step 1 of 3
          </span>
          <span className="rounded border border-[var(--border-hairline)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
            Double-Submit Guarded
          </span>
        </div>
        <div className="text-xs font-semibold text-[var(--text-primary)]">
          1. Select Slot/Tier -&gt; 2. Details &amp; Validation -&gt; 3. Confirmation
        </div>
        <div className="space-y-1.5 text-[11px] text-[var(--text-muted)]">
          <div className="rounded border border-[var(--brand-primary)] bg-[var(--surface-elevated)] px-2.5 py-2 text-[var(--text-primary)]">
            Architecture Review — Wed 14:30 UTC ($120)
          </div>
          <div className="rounded border border-[var(--border-hairline)] px-2.5 py-2">
            Starter Onboarding — Tue 10:00 UTC (Included)
          </div>
        </div>
      </div>
      <aside className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3.5 lg:col-span-5">
        <div className="text-xs font-semibold text-[var(--text-primary)]">
          Trust &amp; SLA Guarantees
        </div>
        <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
          44px touch targets, text-base md:text-sm IME-safe inputs, autoComplete, and aria-invalid inline errors.
        </p>
      </aside>
    </div>
  );
}

function AsyncAnalyticsWorkbenchPreview() {
  const [lifecycle, setLifecycle] = useState<'populated' | 'loading' | 'empty' | 'error'>('populated');
  const rows = [
    { id: 'dep-901', service: 'edge-router-v4', region: 'iad-01', p95: 24 },
    { id: 'dep-902', service: 'token-compiler-api', region: 'fra-02', p95: 31 },
  ];

  return (
    <div className="min-w-0 space-y-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold">Async Analytics &amp; Lifecycle Workbench</span>
        <div role="tablist" aria-label="Block preview lifecycle" className="flex flex-wrap gap-1.5">
          {(['populated', 'loading', 'empty', 'error'] as const).map((st) => (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={lifecycle === st}
              onClick={() => setLifecycle(st)}
              className={`min-h-11 min-w-11 touch-manipulation rounded-lg border px-2.5 text-xs font-medium capitalize ${
                lifecycle === st
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>
      {lifecycle === 'loading' ? (
        <div aria-busy="true" className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
          <div className="h-8 animate-pulse rounded bg-[var(--surface-canvas)] motion-reduce:animate-none" />
        </div>
      ) : lifecycle === 'error' ? (
        <div role="alert" className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
          <span>Telemetry stream timed out (req_84f1c20a)</span>
          <button
            type="button"
            onClick={() => setLifecycle('populated')}
            className="min-h-11 min-w-11 touch-manipulation rounded-lg bg-[var(--brand-primary)] px-3 text-xs font-semibold text-[var(--brand-foreground)]"
          >
            Retry
          </button>
        </div>
      ) : lifecycle === 'empty' ? (
        <div className="rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 text-center">
          <p className="text-[var(--text-muted)]">No matching deployments</p>
          <button
            type="button"
            onClick={() => setLifecycle('populated')}
            className="mt-2 min-h-11 min-w-11 touch-manipulation rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-semibold"
          >
            Reset
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="px-3 py-2">Service</th>
                <th className="px-3 py-2">Region</th>
                <th className="px-3 py-2 text-right">p95</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-[var(--border-hairline)] last:border-b-0">
                  <td className="px-3 py-2 font-mono">{r.service}</td>
                  <td className="px-3 py-2 font-mono">{r.region}</td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">{r.p95} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ProductAnalyticsAndKanbanPreview() {
  return (
    <div
      data-block="block-product-analytics-and-kanban"
      className="min-w-0 space-y-4 overflow-x-clip rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 text-[var(--text-primary)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Editorial &amp; Ops Workbench
          </p>
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            Product Analytics &amp; Kanban Operations
          </h4>
        </div>
      </div>
      <AccessibleChartAndTelemetryDemo />
      <AccessibleKanbanAndBoardDemo />
    </div>
  );
}

export function PageBlocksWorkbench({ framework, onJumpToRecipe }: PageBlocksWorkbenchProps) {
  const { locale } = useI18n();
  const copy = RECIPES_COPY[locale].blocksSection;
  const [activeBlockSlug, setActiveBlockSlug] = useState<string>(
    PAGE_BLOCKS[0]?.slug ?? 'block-ai-chat-studio'
  );
  const [stageWidth, setStageWidth] = useState<StageWidth>('full');
  const [showSource, setShowSource] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const activeBlock =
    PAGE_BLOCKS.find((b) => b.slug === activeBlockSlug) ?? PAGE_BLOCKS[0];

  const adapted = ADAPTED_BLOCKS_DATA[activeBlock.slug]?.[framework];
  const activeCode = adapted?.code ?? '';
  const activePrompt = adapted?.promptAddendum
    ? `${activeBlock.agentPrompt}\n\n${adapted.promptAddendum}`
    : activeBlock.agentPrompt;

  const registryJsonPath =
    framework === 'react'
      ? `/r/${activeBlock.slug}.json`
      : `/r/${activeBlock.slug}.json?framework=${framework}`;
  const cliCommand = `npx shadcn@latest add https://precision-lab-ui.manhquydev.workers.dev${registryJsonPath}`;

  const handleCopy = (text: string, setFlag: (val: boolean) => void) => {
    if (!text) return;
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setFlag(true);
    window.setTimeout(() => setFlag(false), 1800);
  };

  const renderPreview = () => {
    switch (activeBlock.slug) {
      case 'block-ai-chat-studio':
        return <AiChatStudioPreview />;
      case 'block-saas-landing':
        return <SaasLandingPreview />;
      case 'block-admin-ops-console':
        return <AdminOpsConsolePreview />;
      case 'block-settings-and-billing':
        return <SettingsAndBillingPreview />;
      case 'block-ops-triage-workbench':
        return <OpsTriageWorkbenchPreview />;
      case 'block-async-analytics-workbench':
        return <AsyncAnalyticsWorkbenchPreview />;
      case 'block-booking-and-onboarding-flow':
        return <BookingAndOnboardingFlowPreview />;
      case 'block-product-analytics-and-kanban':
        return <ProductAnalyticsAndKanbanPreview />;
      default:
        return <AiChatStudioPreview />;
    }
  };

  return (
    <div className="min-w-0 space-y-5">
      {/* Block Selector Tabs */}
      <div
        role="tablist"
        aria-label={copy.title}
        className="flex flex-wrap gap-2"
      >
        {PAGE_BLOCKS.map((block) => {
          const isSelected = block.slug === activeBlock.slug;
          return (
            <button
              key={block.slug}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveBlockSlug(block.slug)}
              className={`inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors ${
                isSelected
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <span>{block.name}</span>
            </button>
          );
        })}
      </div>

      {/* Active Block Workbench Card */}
      <article className="min-w-0 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
        <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-[var(--brand-primary)]">{activeBlock.slug}</span>
              <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                {activeBlock.type}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">{activeBlock.name}</h3>
            <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-muted)]">
              {activeBlock.description}
            </p>
          </div>

          {/* Viewport Stage Width Switcher */}
          <div role="group" aria-label={copy.previewLabel} className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={stageWidth === 'full'}
              onClick={() => setStageWidth('full')}
              className={`inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                stageWidth === 'full'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.viewportFull}</span>
            </button>
            <button
              type="button"
              aria-pressed={stageWidth === 'tablet'}
              onClick={() => setStageWidth('tablet')}
              className={`inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                stageWidth === 'tablet'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <Tablet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.viewportTablet}</span>
            </button>
            <button
              type="button"
              aria-pressed={stageWidth === 'mobile'}
              onClick={() => setStageWidth('mobile')}
              className={`inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                stageWidth === 'mobile'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-foreground)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-canvas)] text-[var(--text-primary)] hover:border-[var(--brand-primary)]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.viewportMobile}</span>
            </button>
          </div>
        </div>

        {/* Interactive Stage */}
        <div className="min-w-0 overflow-x-clip rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
          <div className={`min-w-0 overflow-x-clip ${STAGE_WIDTH_CLASSES[stageWidth]}`}>
            {renderPreview()}
          </div>
        </div>

        {/* Clickable registryDependencies Chips */}
        <div className="min-w-0 space-y-1.5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {copy.depsLabel}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {activeBlock.registryDependencies.map((dep) => (
              <button
                key={dep}
                type="button"
                onClick={() => onJumpToRecipe?.(dep)}
                className="inline-flex min-h-11 touch-manipulation items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
              >
                {dep}
              </button>
            ))}
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3">
          <button
            type="button"
            onClick={() => handleCopy(cliCommand, setCopiedCli)}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-[var(--brand-foreground)] transition-opacity hover:opacity-90"
          >
            {copiedCli ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{copiedCli ? copy.copiedCliLabel : copy.copyCliLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => handleCopy(activeCode, setCopiedCode)}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {copiedCode ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Code2 className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{copiedCode ? copy.copiedCodeLabel : copy.copyCodeLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => handleCopy(activePrompt, setCopiedPrompt)}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {copiedPrompt ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{copiedPrompt ? copy.copiedPromptLabel : copy.copyPromptLabel}</span>
          </button>
          <button
            type="button"
            aria-expanded={showSource}
            onClick={() => setShowSource((v) => !v)}
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            {showSource ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{showSource ? copy.hideSourceLabel : copy.sourceLabel}</span>
          </button>
          <a
            href={registryJsonPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.openJsonLabel}</span>
          </a>
        </div>

        {/* Multi-Framework Source & Prompt Inspector */}
        {showSource && (
          <div className="min-w-0 space-y-3 border-t border-[var(--border-hairline)] pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {adapted?.filename ?? `${activeBlock.slug}.tsx`} ({framework})
              </span>
            </div>
            <pre className="max-h-96 overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
              <code>{activeCode}</code>
            </pre>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3">
              <div className="mb-1 font-mono text-[11px] uppercase tracking-wider text-[var(--brand-primary)]">
                Agent Prompt
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">{activePrompt}</p>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
