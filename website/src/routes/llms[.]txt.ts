import { createFileRoute } from '@tanstack/react-router';
import { RECIPES, REFERENCES, SKILL_VERSION } from '@/generated/content';

function buildLlmsTxt(): string {
  const lines: string[] = [
    '# Precision Lab UI',
    '',
    `> Obsidian Dark (#09090B) & Crisp Light (#FFFFFF) Swiss editorial design system, object-first Admin Ops UX, 13-rule static UI auditor, and zero-dependency MCP server (v${SKILL_VERSION}).`,
    '',
    '## Routes',
    '',
    '- [Overview](/): System architecture, design tokens, and preset switcher',
    '- [Component Recipes](/recipes): Interactive showcase of 9 Swiss editorial, tactical 3D, parallax, motion, loading, and Admin Ops React + Tailwind v4 recipes',
    '- [Static UI Audit Sandbox](/audit): Live 13-rule static UI auditor running on Cloudflare Workers',
    '- [Documentation](/docs): 6-platform install guide, MCP reference (8 tools, 12 resources, 5 prompts), and 9 canonical specifications',
    ...REFERENCES.map((doc) => `- [${doc.title}](/docs/${doc.slug}): ${doc.summary}`),
    '- [llms.txt](/llms.txt): Machine-readable index of routes, CLI commands, and MCP tools',
    '',
    '## CLI Commands',
    '',
    '- `npx skills add manhquydev/precision-lab-ui`: Install standalone skill + CLI scripts',
    '- `node skills/precision-lab-ui/scripts/init-tokens.mjs --brand "<Name>" --preset a4-duo --out ./src/styles --design-doc ./DESIGN.md`: Generate CSS tokens and DESIGN.md',
    '- `node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format text --strict`: Run 13-rule static UI audit (exit 1 on violations)',
    '- `node skills/precision-lab-ui/scripts/audit-live.mjs http://localhost:3000 --theme both --viewports both --strict`: Run opt-in Playwright live browser audit',
    '',
    '## MCP Tools (node mcp/server.mjs)',
    '',
    '- `get_design_tokens`: Return CSS tokens & theme variables (`preset`, `primary`, `secondary`, `brand`)',
    '- `scaffold_design_system`: Generate `precision-tokens.css`, `precision-modern-ui.css`, and `DESIGN.md`',
    '- `audit_ui_code`: Run 13-rule static audit on a directory (`targetPath`) or inline code (`content` + `filename`, `strict`)',
    '- `get_component_recipe`: Fetch one of 9 React recipes or 9 design references (`kind`: `"recipe" | "reference"`, `name`)',
    '- `audit_live_ui`: Run opt-in Playwright DOM & computed-style audit (`url`, `theme`, `viewports`, `screenshotDir`, `timeout`)',
    '- `audit_ux_surface`: Run focused UX surface diagnostics (`targetPath` or `content` + `filename`, `strict`)',
    '- `scaffold_mobile_qa`: Generate a multi-device Playwright mobile QA script (`baseUrl`, `routes`, `devices`, `outDir`, `dryRun`)',
    '- `get_interaction_blueprint`: Return tactile interaction blueprints (`surface`)',
    '',
    '## MCP Prompts (5)',
    '',
    '- `init-precision-ui`: Guided setup to scaffold Precision Lab UI tokens and DESIGN.md',
    '- `audit-ui-surface`: Run 13-rule static and optional live browser QA and summarize remediations',
    '- `build-admin-ops-view`: Scaffold an object-first Admin Ops view following the 5 UX laws',
    '- `build-tactical-3d-hero`: Build a zero-WebGL 3D Fibonacci canvas or 2.5D parallax hero with Tilt3DCard',
    '- `run-mobile-ux-audit`: Execute mobile viewport, touch-target, and IME safety checks across routes',
    '',
    '## MCP Resources (12)',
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
