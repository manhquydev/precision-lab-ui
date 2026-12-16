import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, BookOpen, Check, Copy, Globe, Terminal, Wrench } from 'lucide-react';
import { REFERENCES, SKILL_VERSION, SYSTEM_COUNTS } from '@/generated/content';
import { useI18n, type Locale } from '@/lib/i18n';
import {
  getDocsCopy,
  getLocalizedReference,
  getProjectDocs,
  MCP_PROMPTS,
  MCP_RESOURCES,
  MCP_TOOLS,
  PLATFORM_INSTALLS,
} from './docs-data';

const MCP_CONFIG_SNIPPET = `{
  "mcpServers": {
    "precision-lab-ui": {
      "command": "node",
      "args": ["mcp/server.mjs", "--plugin-cwd"],
      "cwd": "./"
    }
  }
}`;

const REMOTE_MCP_SNIPPET = `{
  "mcpServers": {
    "precision-lab-ui-remote": {
      "type": "streamable-http",
      "url": "https://precision-lab-ui.manhquydev.workers.dev/mcp"
    }
  }
}`;

const REGISTRY_URL = 'https://precision-lab-ui.manhquydev.workers.dev/r/registry.json';

const DOCS_OVERVIEW_EXTRA: Record<
  Locale,
  {
    stdioNote: string;
    remoteLabel: string;
    remoteNote: string;
    registryLabel: string;
    registryNote: string;
    llmsLabel: string;
    llmsNote: string;
    llmsIndexLink: string;
    llmsFullLink: string;
    governanceHeading: string;
    governanceDesc: string;
    readDocLabel: string;
  }
> = {
  en: {
    stdioNote:
      'Run from the cloned repository root, or replace "mcp/server.mjs" with the absolute path to your local checkout.',
    remoteLabel: 'Remote Streamable HTTP MCP',
    remoteNote: 'Zero-install hosted MCP endpoint (Streamable HTTP) ready for Claude, Cursor, and Codex.',
    registryLabel: 'Public Registry URL (/r/registry.json)',
    registryNote:
      `Shadcn-compatible JSON pattern registry for all ${SYSTEM_COUNTS.recipes} recipes. Append ?framework=vue|svelte|web-components on /r/{slug}.json and use compile_dtcg_tokens for W3C DTCG compilation.`,
    llmsLabel: 'AI Context Surfaces (/llms.txt & /llms-full.txt)',
    llmsNote: 'Machine-readable index and full-context bundle (v6 contract, 14 specs, 10 blueprints, 20 recipes).',
    llmsIndexLink: 'Open /llms.txt',
    llmsFullLink: 'Open /llms-full.txt',
    governanceHeading: '02b / Project Governance & Pilot Playbook',
    governanceDesc: 'Architecture philosophy, product roadmap, and 5-user pilot operations playbook.',
    readDocLabel: 'Read document',
  },
  vi: {
    stdioNote:
      'Chạy từ thư mục gốc của repo đã clone, hoặc thay "mcp/server.mjs" bằng đường dẫn tuyệt đối tới bản cục bộ.',
    remoteLabel: 'MCP Remote Streamable HTTP',
    remoteNote: 'Điểm cuối MCP trực tuyến không cần cài đặt (Streamable HTTP) dùng ngay cho Claude, Cursor và Codex.',
    registryLabel: 'URL Registry Công khai (/r/registry.json)',
    registryNote:
      `Kho chỉ mục JSON tương thích Shadcn cho toàn bộ ${SYSTEM_COUNTS.recipes} mẫu thành phần. Hỗ trợ ?framework=vue|svelte|web-components trên /r/{slug}.json và compile_dtcg_tokens.`,
    llmsLabel: 'Ngữ cảnh AI (/llms.txt & /llms-full.txt)',
    llmsNote: 'Chỉ mục chuẩn máy đọc và gói ngữ cảnh đầy đủ (hợp đồng v6, 14 đặc tả, 10 blueprint, 20 mẫu).',
    llmsIndexLink: 'Mở /llms.txt',
    llmsFullLink: 'Mở /llms-full.txt',
    governanceHeading: '02b / Quản trị Dự án & Cẩm nang Pilot',
    governanceDesc: 'Triết lý kiến trúc, lộ trình phát triển và cẩm nang vận hành pilot 5 người dùng.',
    readDocLabel: 'Đọc tài liệu',
  },
  zh: {
    stdioNote: '请在克隆仓库的根目录运行，或将 "mcp/server.mjs" 替换为本地检出目录的绝对路径。',
    remoteLabel: '远程 Streamable HTTP MCP',
    remoteNote: '免安装的托管 MCP 端点（Streamable HTTP），可直接接入 Claude、Cursor 与 Codex。',
    registryLabel: '公共注册表 URL (/r/registry.json)',
    registryNote:
      `兼容 Shadcn 的 JSON 模式注册表，涵盖全部 ${SYSTEM_COUNTS.recipes} 个组件配方。支持在 /r/{slug}.json 上附加 ?framework=vue|svelte|web-components，并可通过 compile_dtcg_tokens 编译 W3C DTCG。`,
    llmsLabel: 'AI 上下文入口 (/llms.txt & /llms-full.txt)',
    llmsNote: '面向机器的索引与完整上下文包（v6 契约、14 份规范、10 个交互蓝图、20 个配方）。',
    llmsIndexLink: '打开 /llms.txt',
    llmsFullLink: '打开 /llms-full.txt',
    governanceHeading: '02b / 项目治理与试点手册',
    governanceDesc: '架构哲学、产品路线图以及 5 用户试点操作手册。',
    readDocLabel: '阅读文档',
  },
  ja: {
    stdioNote: 'クローンしたリポジトリのルートから実行するか、"mcp/server.mjs" をローカルの絶対パスに置き換えてください。',
    remoteLabel: 'リモート Streamable HTTP MCP',
    remoteNote: 'インストール不要のホステッド MCP エンドポイント（Claude、Cursor、Codex 対応）。',
    registryLabel: '公開レジストリ URL (/r/registry.json)',
    registryNote:
      `全 ${SYSTEM_COUNTS.recipes} レシピを収録した Shadcn 互換 JSON パターンレジストリ。/r/{slug}.json?framework=vue|svelte|web-components および compile_dtcg_tokens に対応。`,
    llmsLabel: 'AI コンテキスト (/llms.txt & /llms-full.txt)',
    llmsNote: '機械可読インデックスと完全コンテキストバンドル（v6 契約、14 仕様、10 ブループリント、20 レシピ）。',
    llmsIndexLink: '/llms.txt を開く',
    llmsFullLink: '/llms-full.txt を開く',
    governanceHeading: '02b / プロジェクトガバナンス & パイロットガイド',
    governanceDesc: '設計哲学、プロダクトロードマップ、5 ユーザーパイロット運用ガイド。',
    readDocLabel: 'ドキュメントを読む',
  },
  ko: {
    stdioNote: '복제한 저장소 루트에서 실행하거나 "mcp/server.mjs"를 로컬 체크아웃의 절대 경로로 바꾸세요.',
    remoteLabel: '원격 Streamable HTTP MCP',
    remoteNote: 'Claude, Cursor, Codex에서 바로 사용할 수 있는 무설치 호스팅 MCP 엔드포인트(Streamable HTTP)입니다.',
    registryLabel: '공개 레지스트리 URL (/r/registry.json)',
    registryNote:
      `${SYSTEM_COUNTS.recipes}개 레시피 전체를 위한 Shadcn 호환 JSON 패턴 레지스트리입니다. /r/{slug}.json?framework=vue|svelte|web-components 및 compile_dtcg_tokens를 지원합니다.`,
    llmsLabel: 'AI 컨텍스트 (/llms.txt & /llms-full.txt)',
    llmsNote: '기계 판독 인덱스 및 전체 컨텍스트 번들(v6 계약, 14개 명세, 10개 블루프린트, 20개 레시피).',
    llmsIndexLink: '/llms.txt 열기',
    llmsFullLink: '/llms-full.txt 열기',
    governanceHeading: '02b / 프로젝트 거버넌스 & 파일럿 플레이북',
    governanceDesc: '아키텍처 철학, 제품 로드맵 및 5인 파일럿 운영 플레이북입니다.',
    readDocLabel: '문서 읽기',
  },
  es: {
    stdioNote: 'Ejecuta desde la raíz del repositorio clonado o reemplaza "mcp/server.mjs" por la ruta absoluta a tu copia local.',
    remoteLabel: 'MCP remoto Streamable HTTP',
    remoteNote: 'Endpoint MCP alojado sin instalación (Streamable HTTP) listo para Claude, Cursor y Codex.',
    registryLabel: 'URL del registro público (/r/registry.json)',
    registryNote:
      `Registro de patrones JSON compatible con Shadcn para las ${SYSTEM_COUNTS.recipes} recetas. Admite ?framework=vue|svelte|web-components en /r/{slug}.json y compile_dtcg_tokens.`,
    llmsLabel: 'Contexto para IA (/llms.txt y /llms-full.txt)',
    llmsNote: 'Índice legible por máquinas y paquete completo (contrato v6, 14 especificaciones, 10 planos, 20 recetas).',
    llmsIndexLink: 'Abrir /llms.txt',
    llmsFullLink: 'Abrir /llms-full.txt',
    governanceHeading: '02b / Gobernanza del proyecto y guía piloto',
    governanceDesc: 'Filosofía de arquitectura, hoja de ruta del producto y guía operativa del piloto de 5 usuarios.',
    readDocLabel: 'Leer documento',
  },
};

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
  const extra = DOCS_OVERVIEW_EXTRA[locale];
  const projectDocs = getProjectDocs(locale);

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
                  {item.notes[locale]}
                </p>
              </div>
              <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-2.5">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-[var(--text-primary)]">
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

        <div className="grid gap-4 md:grid-cols-2">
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
              {extra.stdioNote}
            </p>
          </div>

          <div className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  <Globe className="h-3.5 w-3.5 text-[var(--brand-primary)]" strokeWidth={1.75} />
                  <span>{extra.remoteLabel}</span>
                </span>
                <CopyButton
                  text={REMOTE_MCP_SNIPPET}
                  copyLabel={copy.copyLabel}
                  copiedLabel={copy.copiedLabel}
                />
              </div>
              <pre className="max-w-full overflow-x-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-3 font-mono text-xs text-[var(--text-primary)]">
                <code>{REMOTE_MCP_SNIPPET}</code>
              </pre>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                {extra.remoteNote}
              </p>
            </div>

            <div className="space-y-1.5 border-t border-[var(--border-hairline)] pt-3">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {extra.registryLabel}
              </span>
              <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-2">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-xs text-[var(--text-primary)]">
                  {REGISTRY_URL}
                </code>
                <CopyButton
                  text={REGISTRY_URL}
                  copyLabel={copy.copyLabel}
                  copiedLabel={copy.copiedLabel}
                />
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">{extra.registryNote}</p>
            </div>

            <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {extra.llmsLabel}
              </span>
              <p className="text-[11px] text-[var(--text-muted)]">{extra.llmsNote}</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="/llms.txt"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
                >
                  <span>{extra.llmsIndexLink}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
                <a
                  href="/llms-full.txt"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
                >
                  <span>{extra.llmsFullLink}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              </div>
            </div>
          </div>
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
                      {tool.desc[locale]}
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
                    {prompt.desc[locale]}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {projectDocs.length > 0 && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-site-display text-xl font-semibold tracking-tight">
              {extra.governanceHeading}
            </h2>
            <p className="text-sm text-[var(--text-muted)]">{extra.governanceDesc}</p>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {projectDocs.map((doc) => (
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
                    {doc.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    {doc.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--brand-primary)]">
                  <span>{extra.readDocLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-site-display text-xl font-semibold tracking-tight">
            {copy.specsHeading}
          </h2>
          <p className="text-sm text-[var(--text-muted)]">{copy.specsDesc}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {REFERENCES.map((doc) => {
            const localized = getLocalizedReference(doc.slug, locale, doc.title, doc.summary);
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
                    {localized.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    {localized.summary}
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
