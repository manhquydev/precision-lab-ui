#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(websiteRoot, '..');
const outFile = path.join(websiteRoot, 'src', 'generated', 'content.ts');
const metaOutFile = path.join(websiteRoot, 'src', 'generated', 'meta.ts');

const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/gu;

function stripEmojis(text) {
  return String(text ?? '').replace(EMOJI_RE, '');
}

function readFilesInDir(dirPath, filterFn) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && (!filterFn || filterFn(entry.name)))
    .map((entry) => entry.name)
    .sort()
    .map((filename) => {
      const fullPath = path.join(dirPath, filename);
      const raw = fs.readFileSync(fullPath, 'utf8');
      return { filename, content: raw };
    });
}

function extractMarkdownTitle(md, fallbackSlug) {
  const match = md.match(/^#\s+(.+)$/m);
  if (match) {
    return stripEmojis(match[1].trim());
  }
  return fallbackSlug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function extractMarkdownSummary(md) {
  const lines = md.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('---') || trimmed.startsWith('```')) {
      continue;
    }
    return stripEmojis(trimmed).slice(0, 180);
  }
  return '';
}

function extractRecipeDescription(code, fallbackName) {
  const match = code.match(/\/\*\*([\s\S]*?)\*\//);
  if (match) {
    const firstLine = match[1]
      .split(/\r?\n/)
      .map((l) => l.replace(/^\s*\*\s?/, '').trim())
      .find((l) => l.length > 0);
    if (firstLine) {
      return stripEmojis(firstLine);
    }
  }
  return fallbackName;
}

async function safeDynamicImport(relPath) {
  const fullPath = path.join(repoRoot, relPath);
  if (!fs.existsSync(fullPath)) return null;
  try {
    return await import(pathToFileURL(fullPath).href);
  } catch (err) {
    console.warn(`[sync-content] Warning: failed to import ${relPath}: ${err.message}`);
    return null;
  }
}

function readOptionalDoc(relPath, fallbackSlug) {
  const fullPath = path.join(repoRoot, relPath);
  if (!fs.existsSync(fullPath)) return null;
  const raw = stripEmojis(fs.readFileSync(fullPath, 'utf8'));
  return {
    title: extractMarkdownTitle(raw, fallbackSlug),
    summary: extractMarkdownSummary(raw),
    content: raw,
  };
}

const FALLBACK_RECIPE_META = {
  'admin-surface-patterns': {
    category: 'Editorial & Ops',
    tags: ['admin', 'ops', 'table', 'drawer', 'sticky-save-bar'],
    aesthetics: ['Obsidian Dark', 'Crisp Light', 'Swiss Editorial'],
    dependencies: ['react', 'lucide-react'],
  },
  'ai-agent-surface': {
    category: 'AI & Agent',
    tags: ['ai', 'streaming', 'thinking-trace', 'tool-calls', 'citations'],
    aesthetics: ['Obsidian Dark', 'Crisp Light'],
    dependencies: ['react', 'lucide-react'],
  },
  'adaptive-bento-grid': {
    category: 'Editorial & Ops',
    tags: ['bento', 'grid', 'asymmetric', 'responsive'],
    aesthetics: ['Swiss Editorial', 'Brutalist Grid'],
    dependencies: ['react'],
  },
  'cinematic-wordmark': {
    category: 'Motion & 3D',
    tags: ['wordmark', 'typography', 'reveal', 'compositor'],
    aesthetics: ['Swiss Editorial', 'Monochrome Ink'],
    dependencies: ['react'],
  },
  'command-palette': {
    category: 'Controls',
    tags: ['command-k', 'search', 'ime-safe', 'keyboard'],
    aesthetics: ['Obsidian Dark', 'Crisp Light'],
    dependencies: ['react', 'lucide-react'],
  },
  'editorial-overlays': {
    category: 'Editorial & Ops',
    tags: ['dialog', 'popover', 'overlay', 'backdrop'],
    aesthetics: ['Swiss Editorial', 'Brutalist Grid'],
    dependencies: ['react'],
  },
  'loading-system': {
    category: 'Controls',
    tags: ['loading', 'progress', 'skeleton', 'shimmer'],
    aesthetics: ['Obsidian Dark', 'Crisp Light'],
    dependencies: ['react'],
  },
  'motion-primitives': {
    category: 'Motion & 3D',
    tags: ['motion', 'spring', 'reveal', 'reduced-motion'],
    aesthetics: ['Kinetic Tactile', 'Swiss Editorial'],
    dependencies: ['react'],
  },
  'parallax-depth-stage': {
    category: 'Motion & 3D',
    tags: ['parallax', '2.5d', 'scroll', 'depth'],
    aesthetics: ['Spatial Depth', 'Obsidian Dark'],
    dependencies: ['react'],
  },
  'tactile-controls': {
    category: 'Controls',
    tags: ['segmented-control', 'switch', 'confidence', 'tabular-nums'],
    aesthetics: ['Kinetic Tactile', 'Swiss Editorial'],
    dependencies: ['react', 'lucide-react'],
  },
  'tactical-3d-canvas': {
    category: 'Motion & 3D',
    tags: ['3d', 'canvas', 'fibonacci', 'gpu-budget'],
    aesthetics: ['Tactical HUD', 'Obsidian Dark'],
    dependencies: ['react'],
  },
  'theme-view-transition': {
    category: 'Controls',
    tags: ['theme', 'view-transition', 'polarity', 'oklch'],
    aesthetics: ['Obsidian Dark', 'Crisp Light'],
    dependencies: ['react', 'lucide-react'],
  },
};

function loadRegistryMap() {
  const registryPath = path.join(repoRoot, 'skills', 'precision-lab-ui', 'assets', 'registry.json');
  if (!fs.existsSync(registryPath)) return {};
  try {
    const parsed = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    const entries = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.recipes)
        ? parsed.recipes
        : parsed.recipes && typeof parsed.recipes === 'object'
          ? Object.entries(parsed.recipes).map(([slug, val]) => ({ slug, ...val }))
          : [];
    const map = {};
    for (const item of entries) {
      if (item && item.slug) {
        map[item.slug] = item;
      }
    }
    return map;
  } catch (err) {
    console.warn(`[sync-content] Warning: failed to parse registry.json: ${err.message}`);
    return {};
  }
}

const [toolsMod, resourcesMod, auditUiMod, auditLiveMod] = await Promise.all([
  safeDynamicImport('mcp/tools.mjs'),
  safeDynamicImport('mcp/resources.mjs'),
  safeDynamicImport('skills/precision-lab-ui/scripts/audit-ui.mjs'),
  safeDynamicImport('skills/precision-lab-ui/scripts/audit-live.mjs'),
]);

const mcpToolsMeta = (toolsMod?.TOOL_DEFINITIONS ?? []).map((t) => ({
  name: t.name,
  description: stripEmojis(t.description ?? ''),
  inputSchemaKeys: Object.keys(t.inputSchema?.properties ?? {}),
}));

const mcpResourcesMeta = (resourcesMod?.listResources ? resourcesMod.listResources() : []).map((r) => ({
  uri: r.uri,
  name: r.name,
  title: stripEmojis(r.title ?? r.name),
  description: stripEmojis(r.description ?? ''),
  mimeType: r.mimeType ?? 'text/plain',
}));

const mcpPromptsMeta = (resourcesMod?.listPrompts ? resourcesMod.listPrompts() : []).map((p) => ({
  name: p.name,
  title: stripEmojis(p.title ?? p.name),
  description: stripEmojis(p.description ?? ''),
  arguments: (p.arguments ?? []).map((a) => ({
    name: a.name,
    description: stripEmojis(a.description ?? ''),
    required: Boolean(a.required),
  })),
}));

const staticRulesCount = Object.keys(auditUiMod?.RULE_SEVERITY ?? {}).length;
const liveChecksCount = Object.keys(auditLiveMod?.LIVE_RULE_SEVERITY ?? {}).length;

const referencesRaw = readFilesInDir(
  path.join(repoRoot, 'skills', 'precision-lab-ui', 'references'),
  (name) => name.endsWith('.md')
);

const references = referencesRaw.map(({ filename, content }) => {
  const slug = filename.replace(/\.md$/i, '');
  const cleanContent = stripEmojis(content);
  return {
    slug,
    filename,
    title: extractMarkdownTitle(cleanContent, slug),
    summary: extractMarkdownSummary(cleanContent),
    lineCount: cleanContent.split(/\r?\n/).length,
    content: cleanContent,
  };
});

const registryMap = loadRegistryMap();

const recipesRaw = readFilesInDir(
  path.join(repoRoot, 'skills', 'precision-lab-ui', 'assets', 'recipes'),
  (name) => name.endsWith('.tsx')
);

const recipes = recipesRaw.map(({ filename, content }) => {
  const slug = filename.replace(/\.tsx$/i, '');
  const name = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const cleanCode = stripEmojis(content);
  const description = extractRecipeDescription(cleanCode, name);
  const reg = registryMap[slug] ?? {};
  const fb = FALLBACK_RECIPE_META[slug] ?? {};

  const category = reg.category ?? fb.category ?? 'Editorial & Ops';
  const tags = Array.isArray(reg.tags) ? reg.tags : fb.tags ?? [slug];
  const aesthetics = Array.isArray(reg.aesthetics) ? reg.aesthetics : fb.aesthetics ?? ['Obsidian Dark', 'Crisp Light'];
  const dependencies = Array.isArray(reg.dependencies) ? reg.dependencies : fb.dependencies ?? ['react'];
  const agentPrompt =
    reg.agentPrompt ??
    `Implement the "${name}" (${filename}) Precision Lab UI recipe with OKLCH polarity tokens, compositor-only motion, >=44px touch targets, and EN/VI copy parity.\n\nSource: skills/precision-lab-ui/assets/recipes/${filename}`;

  return {
    slug,
    name,
    filename,
    description,
    category,
    tags,
    aesthetics,
    agentPrompt,
    dependencies,
    code: cleanCode,
  };
});

const cleanFixtures = readFilesInDir(path.join(repoRoot, 'tests', 'fixtures', 'clean')).map(
  ({ filename, content }) => ({
    id: `clean/${filename}`,
    category: 'clean',
    filename,
    ext: path.extname(filename).toLowerCase(),
    code: content,
  })
);

const flawedFixtures = readFilesInDir(path.join(repoRoot, 'tests', 'fixtures', 'flawed')).map(
  ({ filename, content }) => ({
    id: `flawed/${filename}`,
    category: 'flawed',
    filename,
    ext: path.extname(filename).toLowerCase(),
    code: content,
  })
);

const fixtures = [...cleanFixtures, ...flawedFixtures];

const readmePath = path.join(repoRoot, 'README.md');
const readmeContent = fs.existsSync(readmePath)
  ? stripEmojis(fs.readFileSync(readmePath, 'utf8'))
  : '';

const philosophyDoc = readOptionalDoc('docs/PHILOSOPHY.md', 'philosophy');
const roadmapDoc = readOptionalDoc('docs/ROADMAP.md', 'roadmap');

const pkgPath = path.join(repoRoot, 'package.json');
const pkgVersion = fs.existsSync(pkgPath)
  ? JSON.parse(fs.readFileSync(pkgPath, 'utf8')).version || '3.0.0'
  : '3.0.0';

const systemCounts = {
  recipes: recipes.length,
  references: references.length,
  mcpTools: mcpToolsMeta.length,
  mcpResources: mcpResourcesMeta.length,
  mcpPrompts: mcpPromptsMeta.length,
  staticRules: staticRulesCount,
  liveChecks: liveChecksCount,
};

const output = `// AUTO-GENERATED by website/scripts/sync-content.mjs — DO NOT EDIT MANUALLY.
// Pure static exports for Cloudflare Worker runtime (zero node:fs usage).

export interface ReferenceDoc {
  slug: string;
  filename: string;
  title: string;
  summary: string;
  lineCount: number;
  content: string;
}

export interface ComponentRecipe {
  slug: string;
  name: string;
  filename: string;
  description: string;
  category: string;
  tags: string[];
  aesthetics: string[];
  agentPrompt: string;
  dependencies: string[];
  code: string;
}

export interface AuditFixture {
  id: string;
  category: 'clean' | 'flawed';
  filename: string;
  ext: string;
  code: string;
}

export interface SystemCounts {
  recipes: number;
  references: number;
  mcpTools: number;
  mcpResources: number;
  mcpPrompts: number;
  staticRules: number;
  liveChecks: number;
}

export interface McpToolMeta {
  name: string;
  description: string;
  inputSchemaKeys: string[];
}

export interface McpResourceMeta {
  uri: string;
  name: string;
  title: string;
  description: string;
  mimeType: string;
}

export interface McpPromptMeta {
  name: string;
  title: string;
  description: string;
  arguments: {
    name: string;
    description: string;
    required: boolean;
  }[];
}

export interface OptionalDoc {
  title: string;
  summary: string;
  content: string;
}

export const SKILL_VERSION = ${JSON.stringify(pkgVersion)};

export const SYSTEM_COUNTS: SystemCounts = ${JSON.stringify(systemCounts, null, 2)};

export const MCP_TOOLS_META: McpToolMeta[] = ${JSON.stringify(mcpToolsMeta, null, 2)};

export const MCP_RESOURCES_META: McpResourceMeta[] = ${JSON.stringify(mcpResourcesMeta, null, 2)};

export const MCP_PROMPTS_META: McpPromptMeta[] = ${JSON.stringify(mcpPromptsMeta, null, 2)};

export const REFERENCES: ReferenceDoc[] = ${JSON.stringify(references, null, 2)};

export const RECIPES: ComponentRecipe[] = ${JSON.stringify(recipes, null, 2)};

export const FIXTURES: AuditFixture[] = ${JSON.stringify(fixtures, null, 2)};

export const README_CONTENT: string = ${JSON.stringify(readmeContent)};

export const PHILOSOPHY_DOC: OptionalDoc | null = ${JSON.stringify(philosophyDoc, null, 2)};

export const ROADMAP_DOC: OptionalDoc | null = ${JSON.stringify(roadmapDoc, null, 2)};
`;

const referenceMeta = references.map(({ slug, title, summary }) => ({
  slug,
  title,
  summary,
}));

const recipeMeta = recipes.map(({ slug, name, filename, description, category, tags }) => ({
  slug,
  name,
  filename,
  description,
  category,
  tags,
}));

const metaOutput = `// AUTO-GENERATED by website/scripts/sync-content.mjs — DO NOT EDIT MANUALLY.
// Lightweight metadata for root layout and CommandPalette (keeps client entry bundle small).

export interface ReferenceMeta {
  slug: string;
  title: string;
  summary: string;
}

export interface RecipeMeta {
  slug: string;
  name: string;
  filename: string;
  description: string;
  category: string;
  tags: string[];
}

export interface SystemCounts {
  recipes: number;
  references: number;
  mcpTools: number;
  mcpResources: number;
  mcpPrompts: number;
  staticRules: number;
  liveChecks: number;
}

export const SKILL_VERSION = ${JSON.stringify(pkgVersion)};

export const SYSTEM_COUNTS: SystemCounts = ${JSON.stringify(systemCounts, null, 2)};

export const REFERENCE_META: ReferenceMeta[] = ${JSON.stringify(referenceMeta, null, 2)};

export const RECIPE_META: RecipeMeta[] = ${JSON.stringify(recipeMeta, null, 2)};
`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, output, 'utf8');
fs.writeFileSync(metaOutFile, metaOutput, 'utf8');
process.stdout.write(
  `Synced ${references.length} references, ${recipes.length} recipes, ${mcpToolsMeta.length} MCP tools, ${mcpResourcesMeta.length} resources, ${mcpPromptsMeta.length} prompts, ${staticRulesCount} static rules, ${liveChecksCount} live checks, ${fixtures.length} fixtures -> src/generated/{content,meta}.ts\n`
);
