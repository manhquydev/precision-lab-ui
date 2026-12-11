import { createFileRoute } from '@tanstack/react-router';
import { RECIPES, REFERENCES, SKILL_VERSION } from '@/generated/content';

function buildLlmsTxt(): string {
  const lines: string[] = [
    '# Precision Lab UI',
    '',
    `> Obsidian Dark (#09090B) & Crisp Light (#FFFFFF) Swiss editorial design system, object-first Admin Ops UX, 8-rule static UI auditor, and zero-dependency MCP server (v${SKILL_VERSION}).`,
    '',
    '## Routes',
    '',
    '- [Overview](/): System architecture, design tokens, and preset switcher',
    '- [Component Recipes](/recipes): Interactive showcase of Swiss editorial, motion, loading, and Admin Ops React + Tailwind v4 recipes',
    '- [Static UI Audit Sandbox](/audit): Live 8-rule static UI auditor running on Cloudflare Workers',
    '- [Documentation](/docs): 6-platform install guide, MCP reference, and canonical specifications',
    ...REFERENCES.map((doc) => `- [${doc.title}](/docs/${doc.slug}): ${doc.summary}`),
    '- [llms.txt](/llms.txt): Machine-readable index of routes, CLI commands, and MCP tools',
    '',
    '## CLI Commands',
    '',
    '- `npx skills add manhquydev/precision-lab-ui`: Install standalone skill + CLI scripts',
    '- `node skills/precision-lab-ui/scripts/init-tokens.mjs --brand "<Name>" --preset a4-duo --out ./src/styles --design-doc ./DESIGN.md`: Generate CSS tokens and DESIGN.md',
    '- `node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format text --strict`: Run 8-rule static UI audit (exit 1 on violations)',
    '- `node skills/precision-lab-ui/scripts/audit-live.mjs http://localhost:3000 --theme both --viewports both --strict`: Run opt-in Playwright live browser audit',
    '',
    '## MCP Tools (node mcp/server.mjs)',
    '',
    '- `get_design_tokens`: Return CSS tokens & theme variables (`preset`, `primary`, `secondary`, `brand`)',
    '- `scaffold_design_system`: Generate `precision-tokens.css`, `precision-modern-ui.css`, and `DESIGN.md`',
    '- `audit_ui_code`: Run 8-rule static audit on a directory (`targetPath`) or inline code (`content` + `filename`, `strict`)',
    '- `get_component_recipe`: Fetch a React recipe or design reference (`kind`: `"recipe" | "reference"`, `name`)',
    '- `audit_live_ui`: Run opt-in Playwright DOM & computed-style audit (`url`, `theme`, `viewports`, `screenshotDir`, `timeout`)',
    '',
    '## MCP Resources',
    '',
    '- `precision-lab://tokens/css`',
    '- `precision-lab://modern-ui/css`',
    '- `precision-lab://design-template/md`',
    ...REFERENCES.map((doc) => `- \`precision-lab://references/${doc.slug}\``),
    '',
    '## Component Recipes',
    '',
    ...RECIPES.map((recipe) => `- \`${recipe.slug}\` (${recipe.filename}): ${recipe.description}`),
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
