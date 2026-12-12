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
  const lines: string[] = [
    '# Precision Lab UI',
    '',
    `> Obsidian Dark (#09090B) & Crisp Light (#FFFFFF) Swiss editorial design system, object-first Admin Ops UX, ${SYSTEM_COUNTS.staticRules}-rule static UI auditor, ${SYSTEM_COUNTS.liveChecks}-check live Playwright auditor, and zero-dependency MCP server (v${SKILL_VERSION}).`,
    '',
    '## Routes',
    '',
    '- [Overview](/): System architecture, design tokens, and preset switcher',
    `- [Component Recipes](/recipes): Interactive workbench of ${SYSTEM_COUNTS.recipes} Swiss editorial, AI/Agent, tactile control, 3D, parallax, motion, and Admin Ops React + Tailwind v4 recipes`,
    `- [Static UI Audit Sandbox](/audit): Live ${SYSTEM_COUNTS.staticRules}-rule static UI auditor running on Cloudflare Workers`,
    `- [Documentation](/docs): 6-platform install guide, MCP reference (${SYSTEM_COUNTS.mcpTools} tools, ${SYSTEM_COUNTS.mcpResources} resources, ${SYSTEM_COUNTS.mcpPrompts} prompts), and ${SYSTEM_COUNTS.references} canonical specifications`,
    ...REFERENCES.map((doc) => `- [${doc.title}](/docs/${doc.slug}): ${doc.summary}`),
    '- [Edge MCP Endpoint](/mcp): Streamable HTTP JSON-RPC 2.0 MCP server (GET discovery, POST JSON-RPC)',
    '- [shadcn Registry Index](/r/registry.json): Public shadcn-compatible registry index of all component recipes',
    '- [shadcn Registry Item](/r/{slug}.json): Individual shadcn registry item JSON (?framework=react|vue|svelte|web-components) with component code, dependencies, and agentPrompt',
    '- [llms.txt](/llms.txt): Machine-readable index of routes, CLI commands, and MCP tools',
    '',
    '## CLI Commands',
    '',
    '- `npx skills add manhquydev/precision-lab-ui`: Install standalone skill + CLI scripts',
    '- `node skills/precision-lab-ui/scripts/init-tokens.mjs --brand "<Name>" --preset a4-duo --out ./src/styles --design-doc ./DESIGN.md`: Generate CSS tokens and DESIGN.md',
    `- \`node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format text --strict\`: Run ${SYSTEM_COUNTS.staticRules}-rule static UI audit (exit 1 on violations)`,
    `- \`node skills/precision-lab-ui/scripts/audit-live.mjs http://localhost:3000 --theme both --viewports both --strict\`: Run ${SYSTEM_COUNTS.liveChecks}-check opt-in Playwright live browser audit`,
    '',
    `## MCP Tools (${SYSTEM_COUNTS.mcpTools} — node mcp/server.mjs)`,
    '',
    ...MCP_TOOLS_META.map((tool) => {
      const args = tool.inputSchemaKeys.length > 0 ? ` (${tool.inputSchemaKeys.map((k) => `\`${k}\``).join(', ')})` : '';
      return `- \`${tool.name}\`: ${tool.description}${args}`;
    }),
    ...(MCP_TOOLS_META.some((tool) => tool.name === 'compile_dtcg_tokens')
      ? []
      : [
          '- `compile_dtcg_tokens`: Pure TypeScript bidirectional compiler between W3C Design Tokens (DTCG JSON), Tailwind v4 CSS, and DESIGN.md with WCAG/APCA contrast report (`sourceFormat`, `targetFormat`, `dtcgTokens`, `css`, `designMd`, `brand`)',
        ]),
    '',
    `## MCP Prompts (${SYSTEM_COUNTS.mcpPrompts})`,
    '',
    ...MCP_PROMPTS_META.map((prompt) => `- \`${prompt.name}\`: ${prompt.description}`),
    '',
    `## MCP Resources (${SYSTEM_COUNTS.mcpResources})`,
    '',
    ...MCP_RESOURCES_META.map((res) => `- \`${res.uri}\`: ${res.description}`),
    '',
    `## Component Recipes (${SYSTEM_COUNTS.recipes})`,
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
