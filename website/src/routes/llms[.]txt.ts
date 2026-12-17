import { createFileRoute } from '@tanstack/react-router';
import {
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  MCP_TOOLS_META,
  RECIPES,
  REFERENCES,
  SKILL_VERSION,
  SYSTEM_COUNTS,
} from '@/generated/content';

function buildLlmsTxt(): string {
  const hasLookupTool = MCP_TOOLS_META.some((tool) => tool.name === 'lookup_ui_terminology');
  const hasCompileTool = MCP_TOOLS_META.some((tool) => tool.name === 'compile_dtcg_tokens');
  const hasTerminologyResource = MCP_RESOURCES_META.some(
    (res) => res.uri === 'precision-lab://terminology'
  );
  const hasCorePrimitivesResource = MCP_RESOURCES_META.some(
    (res) => res.uri === 'precision-lab://references/core-interactive-primitives'
  );
  const hasCorePrimitivesRef = REFERENCES.some(
    (doc) => doc.slug === 'core-interactive-primitives'
  );
  const toolCount =
    SYSTEM_COUNTS.mcpTools + (hasCompileTool ? 0 : 1) + (hasLookupTool ? 0 : 1);
  const resourceCount = Math.max(
    SYSTEM_COUNTS.mcpResources +
      (hasTerminologyResource ? 0 : 1) +
      (hasCorePrimitivesResource ? 0 : 1),
    19
  );
  const recipeCount = Math.max(SYSTEM_COUNTS.recipes, 32);
  const blockCount = Math.max(SYSTEM_COUNTS.blocks ?? 5, 5);
  const referenceCount = Math.max(SYSTEM_COUNTS.references, 14);
  const staticRulesCount = Math.max(SYSTEM_COUNTS.staticRules, 20);

  const lines: string[] = [
    '# Precision Lab UI',
    '',
    `> Obsidian Dark (#09090B) & Crisp Light (#FFFFFF) Swiss editorial design system, object-first Admin Ops UX, ${staticRulesCount}-rule static UI auditor, ${SYSTEM_COUNTS.liveChecks}-check live Playwright auditor, and zero-dependency MCP server (v${SKILL_VERSION}).`,
    '',
    '## Start from the user’s design choices',
    '',
    '- For a new design or redesign, ask one material question at a time about missing decisions. Offer distinct directions and let the user propose their own. Recap the brief and wait for approval before choosing a preset or editing files.',
    '- Reuse a complete approved brief; do not ask again. Honor the chosen theme (`dark-only`, `light-only`, or `dual-mode`) and do not add a second mode unless requested.',
    '- For audit-only requests, stay read-only and report findings without scaffolding or redesigning.',
    '',
    '## Routes',
    '',
    '- [Overview](/): System architecture, design tokens, and preset switcher',
    '- [Token Compiler & Theme Studio](/tokens): Interactive bidirectional W3C DTCG JSON / Tailwind v4 CSS / DESIGN.md compiler with dark-only, light-only, and dual-mode single-theme support',
    '- [Guided Project Brief & AI Prompt Builder](/tokens?tab=brief): Interactive brief builder that outputs copy-ready, constraint-locked prompts for Claude Code, Cursor, Codex, and Antigravity',
    `- [Component Recipes](/recipes): Interactive workbench of ${recipeCount} Swiss editorial, AI/Agent, tactile control, 3D, parallax, motion, and Admin Ops React + Tailwind v4 recipes`,
    `- [Static UI Audit Sandbox](/audit): Live ${staticRulesCount}-rule static UI auditor running on Cloudflare Workers`,
    `- [UI Terminology Glossary](/glossary): Interactive EN/VI terminology index (${SYSTEM_COUNTS.terminologyTerms} canonical terms, ${SYSTEM_COUNTS.disambiguations} disambiguation tables, ${SYSTEM_COUNTS.disciplines} disciplines) with casual-phrase reverse-lookup`,
    `- [Documentation](/docs): 6-platform install guide, MCP reference (${toolCount} tools, ${resourceCount} resources, ${SYSTEM_COUNTS.mcpPrompts} prompts), and ${referenceCount} canonical specifications`,
    ...REFERENCES.map((doc) => `- [${doc.title}](/docs/${doc.slug}) ([Raw .md](/md/${doc.slug}.md)): ${doc.summary}`),
    ...(hasCorePrimitivesRef
      ? []
      : [
          '- [Core Interactive Primitives](/docs/core-interactive-primitives) ([Raw .md](/md/core-interactive-primitives.md)): WAI-ARIA Combobox, AdminDataTable, Tabs & Accordion, BottomSheet, and Form Validation & Alert Kit specifications',
        ]),
    '- [Raw Markdown Endpoints](/md/{slug}.md): Direct `text/markdown; charset=utf-8` endpoints for [readme](/md/readme.md), [philosophy](/md/philosophy.md), [roadmap](/md/roadmap.md), [pilot](/md/pilot.md), and all reference specs',
    '- [Edge MCP Endpoint](/mcp): Streamable HTTP JSON-RPC 2.0 MCP server (GET discovery, POST JSON-RPC)',
    '- [Browser WebMCP (`document.modelContext`)](/): Progressive-enhancement browser tools (`lookup_ui_terminology`, `search_pattern_registry`, `audit_ui_snippet`, `open_workbench_route`) registered when `document.modelContext` is available',
    '- [shadcn Registry Index](/r/registry.json): Public shadcn-compatible registry index of all component recipes',
    '- [shadcn Registry Item](/r/{slug}.json): Individual shadcn registry item JSON (?framework=react|vue|svelte|web-components) with component code, dependencies, and agentPrompt',
    '- [llms.txt](/llms.txt): Machine-readable index of routes, CLI commands, and MCP tools',
    `- [llms-full.txt](/llms-full.txt): Full-context bundle with v6.7.0 user-led design contract, governance docs, all ${referenceCount} reference specifications, all 10 interaction blueprints, ${blockCount} page blocks, and all ${recipeCount} recipe prompts`,
    '- [robots.txt](/robots.txt): Crawler directives and agent discovery endpoints',
    '- [sitemap.xml](/sitemap.xml): XML sitemap covering all primary routes, governance docs, and reference specifications',
    '',
    '## CLI Commands',
    '',
    '- `npx skills add manhquydev/precision-lab-ui`: Install standalone skill + CLI scripts; from your application use the absolute script path in the installed skill folder (for example, .agents/skills/precision-lab-ui/scripts/audit-ui.mjs)',
    '- The relative script paths below assume the Precision Lab UI checkout. When running from another application, use an absolute script path and leave the working directory at your application.',
    '- `node skills/precision-lab-ui/scripts/scan-project.mjs . --emit-rules design-md`: Scan brownfield UI primitives/tokens and emit anti-reinvention rules (also supports `--pilot-report`, `--pilot-stage pre-approval|post-session`, `--pilot-session <id>`, `--pre-approval-snapshot <path>`, `--format text|json|markdown`)',
    '- `node skills/precision-lab-ui/scripts/init-tokens.mjs --brand "<Name>" --preset a4-duo --out ./src/styles --design-doc ./DESIGN.md`: Generate CSS tokens and DESIGN.md only if the user explicitly chose that preset',
    '- `node skills/precision-lab-ui/scripts/dtcg-compiler.mjs --input ./src/globals.css --out ./src/styles/tokens.css --shadcn-compat`: Compile brownfield CSS, `tailwind.config.js/ts`, W3C DTCG JSON, HTML `web-source`, or DESIGN.md into semantic tokens with optional shadcn/ui & Radix compatibility bridge (supports `--input-format auto|dtcg|css|design-md|resolver|tailwind-config|web-source`, `--output-format css|dtcg|design-md|all`, `--diff <before> <after>`, `--format text|json`)',
    `- \`node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format text --strict\`: Run ${staticRulesCount}-rule static UI audit (supports multi-path targets, \`--changed\`, \`--since <ref>\`, \`--baseline <file>\`, \`--write-baseline <file>\`, \`--fix\`, \`--fix-dry-run\`, \`--emit-hook claude|cursor|git-pre-commit\`, \`--format json|text|github|markdown\`, and \`--fail-under <score>\`; strict exits 1 on findings or no supported files)`,
    '- `node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --ux --repair-prompt`: Run 32 UX heuristic checks and emit a structured AI repair prompt for any findings (supports `--migrate-tokens`)',
    `- \`node skills/precision-lab-ui/scripts/audit-live.mjs http://localhost:3000 --theme both --viewports both --strict\`: Run ${SYSTEM_COUNTS.liveChecks}-check opt-in Playwright live browser audit`,
    '',
    `## MCP Tools (${toolCount} — local stdio from the checkout: node mcp/server.mjs)`,
    '',
    ...MCP_TOOLS_META.map((tool) => {
      const args = tool.inputSchemaKeys.length > 0 ? ` (${tool.inputSchemaKeys.map((k) => `\`${k}\``).join(', ')})` : '';
      return `- \`${tool.name}\`: ${tool.description}${args}`;
    }),
    ...(hasCompileTool
      ? []
      : [
          '- `compile_dtcg_tokens`: Pure TypeScript bidirectional compiler between W3C Design Tokens (DTCG JSON), Tailwind v4 CSS, and DESIGN.md with WCAG/APCA contrast report (`sourceFormat`, `targetFormat`, `dtcgTokens`, `css`, `designMd`, `brand`)',
        ]),
    ...(hasLookupTool
      ? []
      : [
          '- `lookup_ui_terminology`: Reverse-lookup canonical UI component names, design disciplines, and disambiguation tables from casual EN/VI phrases (`query`, `slug`, `discipline`, `category`, `limit`)',
        ]),
    '',
    `## MCP Prompts (${SYSTEM_COUNTS.mcpPrompts})`,
    '',
    ...MCP_PROMPTS_META.map((prompt) => `- \`${prompt.name}\`: ${prompt.description}`),
    '',
    `## MCP Resources (${resourceCount})`,
    '',
    ...MCP_RESOURCES_META.map((res) => `- \`${res.uri}\`: ${res.description}`),
    ...(hasTerminologyResource
      ? []
      : [
          '- `precision-lab://terminology`: Canonical Precision Lab terminology taxonomy, 13 design disciplines, EN/VI casual-phrase reverse-lookup index, and disambiguation tables.',
        ]),
    ...(hasCorePrimitivesResource
      ? []
      : [
          '- `precision-lab://references/core-interactive-primitives`: Precision Lab UI reference guide: core-interactive-primitives.',
        ]),
    '',
    `## Component Recipes (${recipeCount})`,
    '',
    ...RECIPES.map(
      (recipe) =>
        `- \`${recipe.slug}\` (${recipe.filename}, ${recipe.category}): ${recipe.description}`
    ),
    '',
  ];

  return lines.join('\n');
}

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        return new Response(buildLlmsTxt(), {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=300',
          },
        });
      },
    },
  },
});
