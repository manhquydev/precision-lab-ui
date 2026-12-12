import { useMemo, useState } from 'react';
import { BookOpen, Cpu, MessageSquareCode, Wrench } from 'lucide-react';
import {
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  MCP_TOOLS_META,
} from '@/generated/content';
import { useI18n } from '@/lib/i18n';
import { CopyMorphButton, SectionHeader } from './HomePrimitives';
import { HOME_COPY } from './home-copy';

type McpTab = 'tools' | 'resources' | 'prompts';

const MCP_CONFIG_SNIPPET = `{
  "mcpServers": {
    "precision-lab-ui": {
      "command": "node",
      "args": ["mcp/server.mjs"]
    }
  }
}`;

export function McpReferenceSection() {
  const { locale } = useI18n();
  const copy = HOME_COPY[locale].mcp;
  const [activeTab, setActiveTab] = useState<McpTab>('tools');

  const localizedToolMap = useMemo(
    () => new Map(copy.tools.map((t) => [t.name, t])),
    [copy.tools]
  );
  const localizedResourceMap = useMemo(
    () => new Map(copy.resources.map((r) => [r.uri, r])),
    [copy.resources]
  );
  const localizedPromptMap = useMemo(
    () => new Map(copy.prompts.map((p) => [p.name, p])),
    [copy.prompts]
  );

  const toolsList = useMemo(
    () =>
      MCP_TOOLS_META.map((tool) => {
        const loc = localizedToolMap.get(tool.name);
        return {
          name: tool.name,
          args: loc?.args ?? tool.inputSchemaKeys.join(', '),
          summary: loc?.summary ?? tool.description,
        };
      }),
    [localizedToolMap]
  );

  const resourcesList = useMemo(
    () =>
      MCP_RESOURCES_META.map((res) => {
        const loc = localizedResourceMap.get(res.uri);
        return {
          uri: res.uri,
          mime: res.mimeType,
          summary: loc?.summary ?? res.description,
        };
      }),
    [localizedResourceMap]
  );

  const promptsList = useMemo(
    () =>
      MCP_PROMPTS_META.map((prompt) => {
        const loc = localizedPromptMap.get(prompt.name);
        return {
          name: prompt.name,
          args:
            loc?.args ??
            prompt.arguments.map((a) => `${a.name}${a.required ? '' : '?'}`).join(', '),
          summary: loc?.summary ?? prompt.description,
        };
      }),
    [localizedPromptMap]
  );

  return (
    <section aria-labelledby="mcp-heading" className="space-y-6">
      <SectionHeader
        index={copy.index}
        title={copy.title}
        subtitle={copy.subtitle}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            <Wrench className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            <span>{copy.toolsLabel}</span>
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
            {toolsList.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            <BookOpen className="h-4 w-4 text-[var(--brand-secondary)]" strokeWidth={1.75} />
            <span>{copy.resourcesLabel}</span>
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
            {resourcesList.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            <MessageSquareCode className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
            <span>{copy.promptsLabel}</span>
          </div>
          <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
            {promptsList.length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-8">
          <div
            role="tablist"
            aria-label={copy.title}
            className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] pb-4"
          >
            {(
              [
                { id: 'tools', label: `${copy.toolsLabel} (${toolsList.length})` },
                { id: 'resources', label: `${copy.resourcesLabel} (${resourcesList.length})` },
                { id: 'prompts', label: `${copy.promptsLabel} (${promptsList.length})` },
              ] as const
            ).map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`mcp-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`mcp-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-11 min-w-11 items-center rounded-lg border px-4 font-mono text-xs transition-colors ${
                    selected
                      ? 'border-[var(--brand-primary)] bg-[var(--surface-canvas)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`mcp-panel-${activeTab}`}
            aria-labelledby={`mcp-tab-${activeTab}`}
            className="mt-4 divide-y divide-[var(--border-hairline)]"
          >
            {activeTab === 'tools' &&
              toolsList.map((tool) => (
                <div key={tool.name} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
                    <code className="font-mono text-xs font-semibold text-[var(--brand-primary)] sm:text-sm">
                      {tool.name}
                    </code>
                    <code className="font-mono text-[11px] text-[var(--text-muted)]">
                      ({tool.args})
                    </code>
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    {tool.summary}
                  </p>
                </div>
              ))}

            {activeTab === 'resources' &&
              resourcesList.map((res) => (
                <div key={res.uri} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
                    <code className="font-mono text-xs font-medium text-[var(--text-primary)]">
                      {res.uri}
                    </code>
                    <span className="rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                      {res.mime}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {res.summary}
                  </p>
                </div>
              ))}

            {activeTab === 'prompts' &&
              promptsList.map((prompt) => (
                <div key={prompt.name} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
                    <code className="font-mono text-xs font-semibold text-[var(--brand-secondary)] sm:text-sm">
                      {prompt.name}
                    </code>
                    <code className="font-mono text-[11px] text-[var(--text-muted)]">
                      {prompt.args}
                    </code>
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    {prompt.summary}
                  </p>
                </div>
              ))}
          </div>
        </div>

        <aside className="flex min-w-0 flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[var(--brand-primary)]" strokeWidth={1.75} />
                <h3
                  id="mcp-heading"
                  className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
                >
                  {copy.configTitle}
                </h3>
              </div>
              <CopyMorphButton
                value={MCP_CONFIG_SNIPPET}
                label={copy.copyConfig}
                copiedLabel={locale === 'vi' ? 'Đã chép' : 'Copied'}
              />
            </div>

            <pre className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
              <code>{MCP_CONFIG_SNIPPET}</code>
            </pre>
          </div>

          <p className="mt-4 font-mono text-[11px] leading-relaxed text-[var(--text-muted)]">
            {locale === 'vi'
              ? 'Chạy từ thư mục gốc repo hoặc dùng đường dẫn tuyệt đối tới mcp/server.mjs'
              : 'Run from repo root or use an absolute path to mcp/server.mjs'}
          </p>
        </aside>
      </div>
    </section>
  );
}
