import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOL_DEFINITIONS } from '../mcp/tools.mjs';
import { listResources, listPrompts } from '../mcp/resources.mjs';
import { RULE_SEVERITY } from '../skills/precision-lab-ui/scripts/audit-ui.mjs';
import { LIVE_RULE_SEVERITY } from '../skills/precision-lab-ui/scripts/audit-live.mjs';
import { parseFrontmatter } from '../skills/precision-lab-ui/scripts/validate-skill.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;

test('registry.json matches package.json/SKILL.md 3.3.0, all 12 recipes, exact live counts, and zero emojis', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.version, '3.3.0');
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);

  const skillMd = fs.readFileSync(path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'SKILL.md'), 'utf8');
  const fm = parseFrontmatter(skillMd);
  assert.equal(fm.data?.metadata?.version, '3.3.0');

  const registryPath = path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'assets', 'registry.json');
  const registryRaw = fs.readFileSync(registryPath, 'utf8');
  assert.equal(EMOJI_RE.test(registryRaw), false, 'registry.json must contain zero UI emojis');

  const registry = JSON.parse(registryRaw);
  assert.equal(registry.version, '3.3.0');
  assert.equal(registry.schemaVersion, '1.0.0');
  assert.deepEqual(registry.categories, ['ai-agent', 'controls', 'motion-3d', 'editorial-ops']);

  const recipesDir = path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'assets', 'recipes');
  const recipeFiles = fs
    .readdirSync(recipesDir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.tsx'))
    .map((e) => e.name)
    .sort();

  const refsDir = path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'references');
  const refFiles = fs
    .readdirSync(refsDir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.md'))
    .map((e) => e.name);

  // Exact live counts anti-drift check
  assert.deepEqual(registry.counts, {
    recipes: recipeFiles.length,
    references: refFiles.length,
    mcpTools: TOOL_DEFINITIONS.length,
    mcpResources: listResources().length,
    mcpPrompts: listPrompts().length,
    staticRules: Object.keys(RULE_SEVERITY).length,
    liveChecks: Object.keys(LIVE_RULE_SEVERITY).length,
  });

  // 1-to-1 match with all 12 .tsx files
  assert.equal(registry.items.length, 12);
  const registryFilenames = registry.items.map((item) => item.filename).sort();
  assert.deepEqual(registryFilenames, recipeFiles);

  for (const item of registry.items) {
    assert.ok(item.slug && typeof item.slug === 'string');
    assert.ok(item.name && typeof item.name === 'string');
    assert.ok(registry.categories.includes(item.category), `Invalid category for ${item.slug}`);
    assert.ok(Array.isArray(item.tags) && item.tags.length > 0);
    assert.ok(Array.isArray(item.aesthetics) && item.aesthetics.length > 0);
    assert.ok(item.motionLevel && typeof item.motionLevel === 'string');
    assert.ok(item.description && typeof item.description === 'string');
    assert.ok(Array.isArray(item.dependencies));
    assert.ok(
      typeof item.agentPrompt === 'string' && item.agentPrompt.trim().length > 40,
      `Missing or too-short agentPrompt for ${item.slug}`
    );
  }
});
