import { RECIPES, TERMINOLOGY_DATA } from '@/generated/content';
import { auditUxSurfaceContent } from '@/lib/audit-engine';
import { normalizeVietnamese } from '@/lib/i18n';

const MAX_RESPONSE_CHARS = 1500;

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<string>;
}

export interface WebMcpModelContext {
  registerTool: (
    tool: WebMcpToolDefinition,
    options?: { signal?: AbortSignal }
  ) => unknown;
}

function clampResponse(text: string): string {
  if (text.length <= MAX_RESPONSE_CHARS) return text;
  return `${text.slice(0, MAX_RESPONSE_CHARS - 3)}...`;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function getDocumentModelContext(): WebMcpModelContext | undefined {
  if (typeof document === 'undefined') return undefined;
  const candidate = (document as unknown as { modelContext?: unknown }).modelContext;
  if (!candidate || typeof candidate !== 'object') return undefined;
  if (typeof (candidate as WebMcpModelContext).registerTool !== 'function') return undefined;
  return candidate as WebMcpModelContext;
}

const VALID_STATIC_ROUTES = new Set([
  '/',
  '/tokens',
  '/recipes',
  '/audit',
  '/glossary',
  '/docs',
]);

export function registerPrecisionLabWebMcp(
  navigateFn: (path: string) => void,
  modelContextOverride?: WebMcpModelContext
): () => void {
  const modelContext = modelContextOverride ?? getDocumentModelContext();
  if (!modelContext || typeof modelContext.registerTool !== 'function') {
    return () => {};
  }

  const controller = new AbortController();

  const tools: WebMcpToolDefinition[] = [
    {
      name: 'lookup_ui_terminology',
      description:
        'Reverse-lookup canonical UI component names, disciplines, and usage notes from English or Vietnamese phrases.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Casual or canonical UI term phrase' },
          category: { type: 'string', description: 'Optional category filter' },
          discipline: { type: 'string', description: 'Optional discipline id filter' },
          limit: { type: 'number', description: 'Max results (default 5)' },
        },
      },
      execute: async (args) => {
        try {
          const query = normalizeVietnamese(asString(args?.query));
          const category = asString(args?.category).toLowerCase();
          const discipline = asString(args?.discipline).toLowerCase();
          const limit = Math.max(1, Math.min(10, Math.floor(asNumber(args?.limit, 5))));

          const matches = TERMINOLOGY_DATA.terms
            .filter((term) => {
              if (category && term.category.toLowerCase() !== category) return false;
              if (
                discipline &&
                !term.disciplines.some((d) => d.toLowerCase() === discipline)
              ) {
                return false;
              }
              if (!query) return true;
              const haystack = normalizeVietnamese(
                [
                  term.canonicalName,
                  term.slug,
                  term.summary,
                  term.summaryVi,
                  ...term.casualPhrases,
                  ...term.casualPhrasesVi,
                ].join(' ')
              );
              return haystack.includes(query);
            })
            .slice(0, limit);

          if (matches.length === 0) {
            return clampResponse(
              `No terminology matches found (${TERMINOLOGY_DATA.terms.length} terms indexed).`
            );
          }

          const lines = matches.map(
            (term) =>
              `- ${term.canonicalName} (${term.slug}, ${term.category}): ${term.summary} Use: ${term.whenToUse}`
          );
          return clampResponse(lines.join('\n'));
        } catch (err) {
          return clampResponse(
            `lookup_ui_terminology error: ${err instanceof Error ? err.message : 'unknown'}`
          );
        }
      },
    },
    {
      name: 'search_pattern_registry',
      description:
        'Search Precision Lab UI component recipes by keyword, category, or aesthetic archetype.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Keyword or component slug' },
          category: { type: 'string', description: 'Optional recipe category' },
          aesthetic: { type: 'string', description: 'Optional aesthetic archetype' },
          limit: { type: 'number', description: 'Max results (default 5)' },
        },
      },
      execute: async (args) => {
        try {
          const query = normalizeVietnamese(asString(args?.query));
          const category = asString(args?.category).toLowerCase();
          const aesthetic = asString(args?.aesthetic).toLowerCase();
          const limit = Math.max(1, Math.min(10, Math.floor(asNumber(args?.limit, 5))));

          const matches = RECIPES.filter((recipe) => {
            if (category && recipe.category.toLowerCase() !== category) return false;
            if (
              aesthetic &&
              !recipe.aesthetics.some((a) => a.toLowerCase() === aesthetic)
            ) {
              return false;
            }
            if (!query) return true;
            const haystack = normalizeVietnamese(
              `${recipe.slug} ${recipe.name} ${recipe.description} ${recipe.tags.join(' ')}`
            );
            return haystack.includes(query);
          }).slice(0, limit);

          if (matches.length === 0) {
            return clampResponse(`No recipes matched (${RECIPES.length} recipes total).`);
          }

          const lines = matches.map(
            (r) =>
              `- ${r.name} (/r/${r.slug}.json, ${r.category}): ${r.description}`
          );
          return clampResponse(lines.join('\n'));
        } catch (err) {
          return clampResponse(
            `search_pattern_registry error: ${err instanceof Error ? err.message : 'unknown'}`
          );
        }
      },
    },
    {
      name: 'audit_ui_snippet',
      description:
        'Run the Precision Lab 18-rule static UI and UX heuristic auditor on an inline code snippet.',
      inputSchema: {
        type: 'object',
        required: ['code'],
        properties: {
          code: { type: 'string', description: 'Source code snippet to audit' },
          filename: {
            type: 'string',
            description: 'Virtual filename with extension (default snippet.tsx)',
          },
          strict: { type: 'boolean', description: 'Strict mode (default true)' },
          targetAgent: {
            type: 'string',
            description: 'Target AI agent for repair prompt (generic | claude | cursor | codex | antigravity)',
          },
        },
      },
      execute: async (args) => {
        try {
          const code = typeof args?.code === 'string' ? args.code : '';
          if (!code.trim()) {
            return 'audit_ui_snippet: code must be a non-empty string.';
          }
          const filename = asString(args?.filename) || 'snippet.tsx';
          const strict = typeof args?.strict === 'boolean' ? args.strict : true;
          const rawAgent = asString(args?.targetAgent);
          const targetAgent =
            rawAgent === 'claude' ||
            rawAgent === 'cursor' ||
            rawAgent === 'codex' ||
            rawAgent === 'antigravity' ||
            rawAgent === 'generic'
              ? rawAgent
              : 'generic';
          const result = auditUxSurfaceContent(code, filename, strict, targetAgent);
          const topFindings = result.findings
            .slice(0, 6)
            .map((f) => `- [${f.severity}] ${f.rule} (L${f.line}): ${f.message}`);
          const summaryParts = [
            `Verdict: ${result.effectivePassed ? 'PASS' : 'FAIL'} | UX Score: ${result.uxScore}/100 | Errors: ${result.errors} | Warnings: ${result.warnings}`,
            ...topFindings,
          ];
          if (result.repairPrompt) {
            summaryParts.push('', 'Repair Prompt:', result.repairPrompt);
          }
          return clampResponse(summaryParts.join('\n'));
        } catch (err) {
          return clampResponse(
            `audit_ui_snippet error: ${err instanceof Error ? err.message : 'unknown'}`
          );
        }
      },
    },
    {
      name: 'open_workbench_route',
      description:
        'Navigate the Precision Lab UI workbench to /, /tokens, /recipes, /audit, /glossary, /docs, or /docs/<slug>.',
      inputSchema: {
        type: 'object',
        required: ['path'],
        properties: {
          path: { type: 'string', description: 'Target internal route path starting with /' },
        },
      },
      execute: async (args) => {
        try {
          const rawPath = asString(args?.path);
          if (!rawPath.startsWith('/')) {
            return 'open_workbench_route: path must start with "/".';
          }
          const basePath = rawPath.split(/[?#]/)[0] || '/';
          const isValid =
            VALID_STATIC_ROUTES.has(basePath) || basePath.startsWith('/docs/');
          if (!isValid) {
            return `open_workbench_route: unsupported route "${basePath}".`;
          }
          navigateFn(rawPath);
          return clampResponse(`Navigated to ${rawPath}`);
        } catch (err) {
          return clampResponse(
            `open_workbench_route error: ${err instanceof Error ? err.message : 'unknown'}`
          );
        }
      },
    },
  ];

  for (const tool of tools) {
    try {
      Promise.resolve(
        modelContext.registerTool(tool, { signal: controller.signal })
      ).catch(() => {
        // Ignore host registration rejections in progressive enhancement mode
      });
    } catch {
      // Ignore synchronous registration errors
    }
  }

  return () => {
    controller.abort();
  };
}
