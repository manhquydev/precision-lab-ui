import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, BookOpen, Check, Copy, Terminal, Wrench } from 'lucide-react';
import { REFERENCES, SKILL_VERSION } from '@/generated/content';
import { useI18n } from '@/lib/i18n';
import {
  getDocsCopy,
  MCP_PROMPTS,
  MCP_RESOURCES,
  MCP_TOOLS,
  PLATFORM_INSTALLS,
  REFERENCE_LOCALIZED,
} from './docs-data';

const MCP_CONFIG_SNIPPET = `{
  "mcpServers": {
    "precision-lab-ui": {
      "command": "node",
      "args": ["mcp/server.mjs"]
    }
  }
}`;

function CopyButton({ text, copyLabel, copiedLabel }: { text: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={copied ? copiedLabel : copyLabel}
      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-muted)]"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#10B981]" strokeWidth={1.75} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
      )}
      <span>{copied ? copiedLabel : copyLabel}</span>
    </button>
  );
}

export function DocsOverview() {
  const { locale } = useI18n();
  const copy = getDocsCopy(locale);

  return (
    <div className="space-y-10">
      <header className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            {copy.eyebrow}
          </p>
          <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--brand-primary)]">
            v{SKILL_VERSION}
          </span>
        </div>
        <h1 className="font-site-display text-2xl font-bold tracking-tight sm:text-4xl">
          {copy.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">
          {copy.subtitle}
        </p>
      </header>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-site-display text-xl font-semibold tracking-tight">
            {copy.philosophyHeading}
          </h2>
          <p className="text-sm text-[var(--text-muted)]">{copy.philosophyDesc}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {copy.philosophyPillars.map((pillar) => (
            <div
              key={pillar.index}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
            >
              <span className="font-mono text-xs font-semibold text-[var(--brand-primary)] tabular-nums">
                {pillar.index}
              </span>
              <h3 className="mt-1.5 font-site-display text-sm font-semibold text-[var(--text-primary)]">
                {pillar.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                {pillar.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-site-display text-xl font-semibold tracking-tight">
            {copy.installHeading}
          </h2>
          <p className="text-sm text-[var(--text-muted)]">{copy.installDesc}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {PLATFORM_INSTALLS.map((item) => (
            <div
              key={item.id}
              className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" strokeWidth={1.75} />
                  <h3 className="font-site-display text-sm font-semibold">{item.platform}</h3>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  {locale === 'vi' ? item.noteVi : item.noteEn}
                </p>
              </div>
              <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-2.5">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-[var(--text-primary)]">
                  {item.command}
                </code>
                <CopyButton
                  text={item.command}
                  copyLabel={copy.copyLabel}
                  copiedLabel={copy.copiedLabel}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-site-display text-xl font-semibold tracking-tight">
            {copy.mcpHeading}
          </h2>
          <p className="text-sm text-[var(--text-muted)]">{copy.mcpDesc}</p>
        </div>

        <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              {copy.mcpConfigLabel}
            </span>
            <CopyButton
              text={MCP_CONFIG_SNIPPET}
              copyLabel={copy.copyLabel}
              copiedLabel={copy.copiedLabel}
            />
          </div>
          <pre className="max-w-full overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs text-[var(--text-primary)]">
            <code>{MCP_CONFIG_SNIPPET}</code>
          </pre>
          <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
            {locale === 'vi'
              ? 'Chạy từ thư mục gốc của repo đã clone, hoặc thay "mcp/server.mjs" bằng đường dẫn tuyệt đối tới bản cục bộ.'
              : 'Run from the cloned repository root, or replace "mcp/server.mjs" with the absolute path to your local checkout.'}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            <Wrench className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{copy.mcpToolsLabel}</span>
          </h3>
          <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-muted)]">
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wider">Tool</th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wider">Arguments</th>
                  <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wider">Description</th>
                </tr>
              </thead>
              <tbody>
                {MCP_TOOLS.map((tool) => (
                  <tr
                    key={tool.name}
                    className="border-b border-[var(--border-hairline)] last:border-b-0"
                  >
                    <td className="px-4 py-3 font-mono font-medium text-[var(--text-primary)]">
                      {tool.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-[var(--text-muted)]">{tool.args}</td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">
                      {locale === 'vi' ? tool.descVi : tool.descEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              {copy.mcpResourcesLabel}
            </h3>
            <ul className="space-y-1.5 font-mono text-xs text-[var(--text-primary)]">
              {MCP_RESOURCES.map((uri) => (
                <li key={uri} className="truncate rounded bg-[var(--surface-canvas)] px-2.5 py-1.5">
                  {uri}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              {copy.mcpPromptsLabel}
            </h3>
            <ul className="space-y-2.5">
              {MCP_PROMPTS.map((prompt) => (
                <li
                  key={prompt.name}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3"
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <code className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {prompt.name}
                    </code>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {prompt.args}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {locale === 'vi' ? prompt.descVi : prompt.descEn}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-site-display text-xl font-semibold tracking-tight">
            {copy.specsHeading}
          </h2>
          <p className="text-sm text-[var(--text-muted)]">{copy.specsDesc}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {REFERENCES.map((doc) => {
            const vi = REFERENCE_LOCALIZED[doc.slug];
            return (
              <Link
                key={doc.slug}
                to="/docs/$slug"
                params={{ slug: doc.slug }}
                className="group flex min-h-11 min-w-0 flex-col justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 transition-colors hover:border-[var(--brand-primary)]"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                      <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>{doc.filename}</span>
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                      {doc.lineCount} {copy.linesLabel}
                    </span>
                  </div>
                  <h3 className="font-site-display text-base font-semibold text-[var(--text-primary)]">
                    {locale === 'vi' && vi ? vi.titleVi : doc.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    {locale === 'vi' && vi ? vi.summaryVi : doc.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--brand-primary)]">
                  <span>{copy.readSpecLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
