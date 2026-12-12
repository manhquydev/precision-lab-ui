import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOL_DEFINITIONS, INTERACTION_BLUEPRINTS, lookupUiTerminology } from '../mcp/tools.mjs';
import { listResources, listPrompts } from '../mcp/resources.mjs';
import { RULE_SEVERITY } from '../skills/precision-lab-ui/scripts/audit-ui.mjs';
import { LIVE_RULE_SEVERITY } from '../skills/precision-lab-ui/scripts/audit-live.mjs';
import { parseFrontmatter } from '../skills/precision-lab-ui/scripts/validate-skill.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;

test('registry.json matches package.json/SKILL.md/manifests 4.1.0, all 15 recipes, 13 refs, 12 tools, 10 blueprints, and zero emojis', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.version, '4.1.0');
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);

  const manifestFiles = [
    'gemini-extension.json',
    '.claude-plugin/plugin.json',
    '.codex-plugin/plugin.json',
    '.antigravity-plugin/plugin.json',
  ];
  for (const mf of manifestFiles) {
    const parsed = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, mf), 'utf8'));
    assert.equal(parsed.version, '4.1.0', `Expected ${mf} version to be 4.1.0`);
  }
  const claudeMkt = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, '.claude-plugin/marketplace.json'), 'utf8'));
  assert.equal(claudeMkt.metadata.version, '4.1.0');
  assert.equal(claudeMkt.plugins[0].version, '4.1.0');
  const agentsMkt = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, '.agents/plugins/marketplace.json'), 'utf8'));
  assert.equal(agentsMkt.plugins[0].version, '4.1.0');

  const skillMd = fs.readFileSync(path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'SKILL.md'), 'utf8');
  const fm = parseFrontmatter(skillMd);
  assert.equal(fm.data?.metadata?.version, '4.1.0');

  const registryPath = path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'assets', 'registry.json');
  const registryRaw = fs.readFileSync(registryPath, 'utf8');
  assert.equal(EMOJI_RE.test(registryRaw), false, 'registry.json must contain zero UI emojis');

  const registry = JSON.parse(registryRaw);
  assert.equal(registry.version, '4.1.0');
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

  assert.equal(recipeFiles.length, 15);
  assert.equal(refFiles.length, 13);
  assert.equal(TOOL_DEFINITIONS.length, 12);
  assert.equal(listResources().length, 18);
  assert.equal(listPrompts().length, 6);
  assert.equal(Object.keys(INTERACTION_BLUEPRINTS).length, 10);

  // Exact live counts anti-drift check
  assert.equal(registry.counts.recipes, recipeFiles.length);
  assert.equal(registry.counts.references, refFiles.length);
  assert.equal(registry.counts.mcpTools, TOOL_DEFINITIONS.length);
  assert.equal(registry.counts.mcpPrompts, listPrompts().length);
  assert.equal(registry.counts.staticRules, Object.keys(RULE_SEVERITY).length);
  assert.equal(registry.counts.liveChecks, Object.keys(LIVE_RULE_SEVERITY).length);

  // 1-to-1 match with all 15 .tsx files
  assert.equal(registry.items.length, 15);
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

test('lookupUiTerminology supports EN/VI diacritic-insensitive reverse lookup, discipline filter, and disambiguation', () => {
  const termPath = path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'assets', 'terminology.json');
  const termRaw = fs.readFileSync(termPath, 'utf8');
  assert.equal(EMOJI_RE.test(termRaw), false, 'terminology.json must contain zero UI emojis');

  const terminology = JSON.parse(termRaw);
  assert.equal(terminology.version, '4.1.0');
  assert.equal(terminology.disciplines.length, 13);
  assert.equal(terminology.disambiguations.length, 12);
  assert.ok(terminology.terms.length >= 38);

  const viRes = lookupUiTerminology(terminology, { query: 'nut an danh cho nguoi dung ban phim' });
  assert.ok(viRes.totalMatches >= 1);
  assert.equal(viRes.matches[0].slug, 'skip-to-content');

  const enRes = lookupUiTerminology(terminology, { query: 'breadcrumb trail', category: 'navigation' });
  assert.ok(enRes.totalMatches >= 1);
  assert.ok(enRes.matches.some((m) => m.slug === 'breadcrumbs'));

  const pairRes = lookupUiTerminology(terminology, { comparePair: 'tooltip-vs-popover-vs-dialog' });
  assert.equal(pairRes.disambiguations.length, 1);
  assert.ok(pairRes.matches.some((m) => m.slug === 'tooltip'));
  assert.ok(pairRes.matches.some((m) => m.slug === 'popover'));
});
