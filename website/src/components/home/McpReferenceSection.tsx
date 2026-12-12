import { useMemo, useState } from 'react';
import { BookOpen, Cpu, MessageSquareCode, Wrench } from 'lucide-react';
import {
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  MCP_TOOLS_META,
} from '@/generated/content';
import { useI18n, type Locale } from '@/lib/i18n';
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

const REMOTE_MCP_SNIPPET = `{
  "mcpServers": {
    "precision-lab-ui-remote": {
      "type": "http",
      "url": "https://precision-lab-ui.manhquydev.workers.dev/mcp"
    }
  }
}`;

const REGISTRY_URL = 'https://precision-lab-ui.manhquydev.workers.dev/r/registry.json';

const MCP_EXTRA_COPY: Record<
  Locale,
  {
    stdioNote: string;
    remoteTitle: string;
    registryTitle: string;
    registryFrameworkNote: string;
  }
> = {
  en: {
    stdioNote: 'Run from repo root or use an absolute path to mcp/server.mjs',
    remoteTitle: 'Remote Streamable HTTP MCP',
    registryTitle: 'Public Registry (/r/registry.json)',
    registryFrameworkNote:
      'Supports /r/{slug}.json?framework=vue|svelte|web-components and MCP compile_dtcg_tokens.',
  },
  vi: {
    stdioNote: 'Chạy từ thư mục gốc repo hoặc dùng đường dẫn tuyệt đối tới mcp/server.mjs',
    remoteTitle: 'MCP Remote Streamable HTTP',
    registryTitle: 'Registry công khai (/r/registry.json)',
    registryFrameworkNote:
      'Hỗ trợ /r/{slug}.json?framework=vue|svelte|web-components và công cụ MCP compile_dtcg_tokens.',
  },
  zh: {
    stdioNote: '从仓库根目录运行，或使用 mcp/server.mjs 的绝对路径',
    remoteTitle: '远程 Streamable HTTP MCP',
    registryTitle: '公共注册表 (/r/registry.json)',
    registryFrameworkNote:
      '支持 /r/{slug}.json?framework=vue|svelte|web-components 与 MCP 工具 compile_dtcg_tokens。',
  },
  ja: {
    stdioNote: 'リポジトリルートから実行するか、mcp/server.mjs への絶対パスを指定してください',
    remoteTitle: 'リモート Streamable HTTP MCP',
    registryTitle: '公開レジストリ (/r/registry.json)',
    registryFrameworkNote:
      '/r/{slug}.json?framework=vue|svelte|web-components と MCP ツール compile_dtcg_tokens に対応しています。',
  },
  ko: {
    stdioNote: '저장소 루트에서 실행하거나 mcp/server.mjs의 절대 경로를 사용하세요',
    remoteTitle: '원격 Streamable HTTP MCP',
    registryTitle: '공개 레지스트리 (/r/registry.json)',
    registryFrameworkNote:
      '/r/{slug}.json?framework=vue|svelte|web-components 및 MCP 도구 compile_dtcg_tokens를 지원합니다.',
  },
  es: {
    stdioNote: 'Ejecuta desde la raíz del repo o usa una ruta absoluta a mcp/server.mjs',
    remoteTitle: 'MCP remoto Streamable HTTP',
    registryTitle: 'Registro público (/r/registry.json)',
    registryFrameworkNote:
      'Compatible con /r/{slug}.json?framework=vue|svelte|web-components y la herramienta MCP compile_dtcg_tokens.',
  },
};

export function McpReferenceSection() {
  const { locale, t } = useI18n();
  const copy = HOME_COPY[locale].mcp;
  const extra = MCP_EXTRA_COPY[locale];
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

  const toolsList = useMemo(() => {
    const base = MCP_TOOLS_META.map((tool) => {
      const loc = localizedToolMap.get(tool.name);
      return {
        name: tool.name,
        args: loc?.args ?? tool.inputSchemaKeys.join(', '),
        summary: loc?.summary ?? tool.description,
      };
    });
    if (!base.some((t) => t.name === 'lookup_ui_terminology')) {
      const loc = localizedToolMap.get('lookup_ui_terminology');
      base.push({
        name: 'lookup_ui_terminology',
        args: loc?.args ?? 'query, slug, discipline, category, limit',
        summary:
          loc?.summary ??
          'Reverse-lookup canonical UI component names, design disciplines, and disambiguation tables from casual EN/VI phrases.',
      });
    }
    return base;
  }, [localizedToolMap]);

  const resourcesList = useMemo(() => {
    const base = MCP_RESOURCES_META.map((res) => {
      const loc = localizedResourceMap.get(res.uri);
      return {
        uri: res.uri,
        mime: res.mimeType,
        summary: loc?.summary ?? res.description,
      };
    });
    if (!base.some((r) => r.uri === 'precision-lab://terminology')) {
      const loc = localizedResourceMap.get('precision-lab://terminology');
      base.push({
        uri: 'precision-lab://terminology',
        mime: 'application/json',
        summary:
          loc?.summary ??
          'Canonical Precision Lab terminology taxonomy, 13 design disciplines, EN/VI casual-phrase reverse-lookup index, and disambiguation tables.',
      });
    }
    return base;
  }, [localizedResourceMap]);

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

        <aside className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 lg:col-span-4">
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
                copiedLabel={t.footer.copiedInstall}
              />
            </div>

            <pre className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
              <code>{MCP_CONFIG_SNIPPET}</code>
            </pre>

            <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {extra.remoteTitle}
                </span>
                <CopyMorphButton
                  value={REMOTE_MCP_SNIPPET}
                  label={copy.copyConfig}
                  copiedLabel={t.footer.copiedInstall}
                />
              </div>
              <pre className="overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-[11px] leading-relaxed text-[var(--text-primary)]">
                <code>{REMOTE_MCP_SNIPPET}</code>
              </pre>
            </div>

            <div className="space-y-1.5 border-t border-[var(--border-hairline)] pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {extra.registryTitle}
                </span>
                <CopyMorphButton
                  value={REGISTRY_URL}
                  label={t.footer.copyInstall}
                  copiedLabel={t.footer.copiedInstall}
                />
              </div>
              <code className="block overflow-x-auto whitespace-nowrap rounded border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-primary)]">
                {REGISTRY_URL}
              </code>
              <p className="font-mono text-[11px] leading-relaxed text-[var(--text-muted)]">
                {extra.registryFrameworkNote}
              </p>
            </div>
          </div>

          <p className="font-mono text-[11px] leading-relaxed text-[var(--text-muted)]">
            {extra.stdioNote}
          </p>
        </aside>
      </div>
    </section>
  );
}
