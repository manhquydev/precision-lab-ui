import { createFileRoute } from '@tanstack/react-router';
import {
  INTERACTION_BLUEPRINTS_DATA,
  MCP_PROMPTS_META,
  MCP_RESOURCES_META,
  MCP_TOOLS_META,
  PHILOSOPHY_DOC,
  PILOT_DOC,
  RECIPES,
  REFERENCES,
  ROADMAP_DOC,
  SKILL_VERSION,
  SYSTEM_COUNTS,
} from '@/generated/content';

function buildLlmsFullTxt(): string {
  const staticRulesCount = Math.max(SYSTEM_COUNTS.staticRules, 20);
  const blueprintEntries = Object.entries(INTERACTION_BLUEPRINTS_DATA);

  const lines: string[] = [
    '# Precision Lab UI — Full Context (llms-full.txt)',
    '',
    `> Obsidian Dark (#09090B) & Crisp Light (#FFFFFF) Swiss editorial design system, object-first Admin Ops UX, ${staticRulesCount}-rule static UI auditor, ${SYSTEM_COUNTS.liveChecks}-check live Playwright auditor, and zero-dependency MCP server (v${SKILL_VERSION}).`,
    '',
    '## Start from the user’s design choices',
    '',
    '- For a new design or redesign, ask one material question at a time about missing decisions. Offer distinct directions and let the user propose their own. Recap the brief and wait for approval before choosing a preset or editing files.',
    '- Reuse a complete approved brief; do not ask again. Honor the chosen theme (`dark-only`, `light-only`, or `dual-mode`) and do not add a second mode unless requested.',
    '- For audit-only requests, stay read-only and report findings without scaffolding or redesigning.',
    '',
    '## Discovery & Routes',
    '',
    '- `/`: Overview, system architecture, design tokens, and preset switcher',
    '- `/tokens`: Interactive bidirectional W3C DTCG JSON / Tailwind v4 CSS / DESIGN.md compiler with `dark-only`, `light-only`, and `dual-mode` single-theme support',
    '- `/tokens?tab=brief`: Guided Project Brief & AI Prompt Builder outputting constraint-locked prompts for Claude Code, Cursor, Codex, and Antigravity',
    '- `/recipes`: Component recipes workbench',
    '- `/audit`: Static UI audit sandbox',
    '- `/glossary`: Interactive EN/VI UI terminology index',
    '- `/docs`: Documentation, 6-platform install guide, governance docs, and reference specifications',
    '- `/mcp`: Remote Streamable HTTP JSON-RPC 2.0 MCP endpoint',
    '- `/r/registry.json`: Public shadcn-compatible registry index',
    '- `/llms.txt`: Machine-readable index',
    '- `/llms-full.txt`: Full-context corpus (this file)',
    '- `/robots.txt`: Crawler directives and agent discovery endpoints',
    '- `/sitemap.xml`: XML sitemap covering all primary routes, governance docs, and reference specifications',
    '',
    '## CLI Commands',
    '',
    '- `npx skills add manhquydev/precision-lab-ui`: Install standalone skill + CLI scripts into `.agents/skills/precision-lab-ui/`.',
    '- `node skills/precision-lab-ui/scripts/scan-project.mjs . --emit-rules design-md`: Scan brownfield UI primitives/tokens and emit anti-reinvention rules (also supports `--pilot-report`, `--pilot-stage pre-approval|post-session`, `--pilot-session <id>`, `--pre-approval-snapshot <path>`, `--format text|json|markdown`).',
    '- `node skills/precision-lab-ui/scripts/init-tokens.mjs --brand "<Name>" --preset a4-duo --out ./src/styles --design-doc ./DESIGN.md`: Generate CSS tokens and DESIGN.md only if the user explicitly chose that preset.',
    '- `node skills/precision-lab-ui/scripts/dtcg-compiler.mjs --input ./src/globals.css --out ./src/styles/tokens.css --shadcn-compat`: Compile brownfield CSS, `tailwind.config.js/ts`, W3C DTCG JSON, HTML `web-source`, or DESIGN.md into semantic tokens with optional shadcn/ui & Radix compatibility bridge (supports `--input-format auto|dtcg|css|design-md|resolver|tailwind-config|web-source`, `--output-format css|dtcg|design-md|all`, `--diff <before> <after>`, `--format text|json`).',
    `- \`node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --format text --strict\`: Run ${staticRulesCount}-rule static UI audit (supports multi-path targets, \`--changed\`, \`--since <ref>\`, \`--baseline <file>\`, \`--write-baseline <file>\`, \`--fix\`, \`--fix-dry-run\`, \`--emit-hook claude|cursor|git-pre-commit\`, \`--format json|text|github|markdown\`, and \`--fail-under <score>\`; strict exits 1 on findings or no supported files).`,
    '- `node skills/precision-lab-ui/scripts/audit-ui.mjs ./src --ux --repair-prompt`: Run 32 UX heuristic checks and emit a structured AI repair prompt for any findings (supports `--migrate-tokens`).',
    `- \`node skills/precision-lab-ui/scripts/audit-live.mjs http://localhost:3000 --theme both --viewports both --strict\`: Run ${SYSTEM_COUNTS.liveChecks}-check opt-in Playwright live browser audit.`,
    '',
    `## MCP Tools (${MCP_TOOLS_META.length} — local stdio: node mcp/server.mjs --plugin-cwd)`,
    '',
    ...MCP_TOOLS_META.map((tool) => {
      const args =
        tool.inputSchemaKeys.length > 0
          ? ` (${tool.inputSchemaKeys.map((k) => `\`${k}\``).join(', ')})`
          : '';
      return `- \`${tool.name}\`: ${tool.description}${args}`;
    }),
    '',
    `## MCP Prompts (${MCP_PROMPTS_META.length})`,
    '',
    ...MCP_PROMPTS_META.map((prompt) => `- \`${prompt.name}\`: ${prompt.description}`),
    '',
    `## MCP Resources (${MCP_RESOURCES_META.length})`,
    '',
    ...MCP_RESOURCES_META.map((res) => `- \`${res.uri}\`: ${res.description}`),
    '',
    '## Project Governance & Pilot Playbook',
    '',
  ];

  const governanceDocs = [
    { slug: 'philosophy', path: 'docs/PHILOSOPHY.md', doc: PHILOSOPHY_DOC },
    { slug: 'roadmap', path: 'docs/ROADMAP.md', doc: ROADMAP_DOC },
    { slug: 'pilot', path: 'docs/PILOT.md', doc: PILOT_DOC },
  ];

  for (const item of governanceDocs) {
    if (!item.doc) continue;
    lines.push(`### ${item.doc.title} (/docs/${item.slug} — ${item.path})`);
    lines.push('');
    lines.push(item.doc.content.trim());
    lines.push('');
  }

  lines.push(`## Reference Specifications (${REFERENCES.length})`);
  lines.push('');

  for (const ref of REFERENCES) {
    lines.push(`### ${ref.title} (/docs/${ref.slug} — ${ref.filename})`);
    lines.push('');
    lines.push(ref.content.trim());
    lines.push('');
  }

  lines.push(`## Interaction Blueprints (${blueprintEntries.length})`);
  lines.push('');

  for (const [surfaceId, bp] of blueprintEntries) {
    lines.push(`### ${bp.title} (${surfaceId})`);
    lines.push('');
    lines.push(bp.summary);
    lines.push('');
    if (bp.architecture.length > 0) {
      lines.push('**Architecture:**');
      for (const item of bp.architecture) lines.push(`- ${item}`);
      lines.push('');
    }
    if (bp.cssPrimitives.length > 0) {
      lines.push('**CSS Primitives:**');
      for (const item of bp.cssPrimitives) lines.push(`- ${item}`);
      lines.push('');
    }
    if (bp.a11yAndMotion.length > 0) {
      lines.push('**Accessibility & Motion:**');
      for (const item of bp.a11yAndMotion) lines.push(`- ${item}`);
      lines.push('');
    }
    if (bp.antiPatterns.length > 0) {
      lines.push('**Anti-Patterns:**');
      for (const item of bp.antiPatterns) lines.push(`- ${item}`);
      lines.push('');
    }
    if (bp.verificationChecklist.length > 0) {
      lines.push('**Verification Checklist:**');
      for (const item of bp.verificationChecklist) lines.push(`- ${item}`);
      lines.push('');
    }
  }

  lines.push(`## Component Recipes (${RECIPES.length})`);
  lines.push('');

  for (const recipe of RECIPES) {
    lines.push(`### ${recipe.name} (\`${recipe.slug}\` — ${recipe.filename})`);
    lines.push('');
    lines.push(`- **Category:** ${recipe.category}`);
    lines.push(`- **Description:** ${recipe.description}`);
    lines.push(`- **Tags:** ${recipe.tags.join(', ')}`);
    lines.push(`- **Aesthetics:** ${recipe.aesthetics.join(', ')}`);
    if (recipe.motionLevel) {
      lines.push(`- **Motion Level:** ${recipe.motionLevel}`);
    }
    lines.push(`- **Dependencies:** ${recipe.dependencies.join(', ')}`);
    lines.push(`- **Registry URL:** /r/${recipe.slug}.json`);
    lines.push('');
    lines.push('**Agent Prompt:**');
    lines.push('');
    lines.push(recipe.agentPrompt.trim());
    lines.push('');
  }

  return lines.join('\n');
}

export const Route = createFileRoute('/llms-full.txt')({
  server: {
    handlers: {
      GET: async () => {
        return new Response(buildLlmsFullTxt(), {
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
