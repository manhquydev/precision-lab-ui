import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOL_DEFINITIONS, INTERACTION_BLUEPRINTS, lookupUiTerminology, searchPatternRegistry } from '../mcp/tools.mjs';
import { listResources, listPrompts } from '../mcp/resources.mjs';
import { RULE_SEVERITY, auditContent, auditDirectory } from '../skills/precision-lab-ui/scripts/audit-ui.mjs';
import { LIVE_RULE_SEVERITY } from '../skills/precision-lab-ui/scripts/audit-live.mjs';
import { parseFrontmatter } from '../skills/precision-lab-ui/scripts/validate-skill.mjs';
import { SUPPORTED_FRAMEWORKS, adaptPatternForFramework } from '../skills/precision-lab-ui/scripts/framework-adapters.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;

test('registry.json matches package.json/SKILL.md/manifests 6.7.0, all 35 recipes, 8 blocks, 14 refs, 13 tools, 19 resources, 20 static rules, and <11.5KB diet', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.version, '6.7.0');
  const routing = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'skills/precision-lab-ui/evals/routing-cases.json'), 'utf8'));
  assert.equal(routing.version, pkg.version);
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
    assert.equal(parsed.version, '6.7.0', `Expected ${mf} version to be 6.7.0`);
  }
  const claudeMkt = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, '.claude-plugin/marketplace.json'), 'utf8'));
  assert.equal(claudeMkt.metadata.version, '6.7.0');
  assert.equal(claudeMkt.plugins[0].version, '6.7.0');
  const agentsMkt = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, '.agents/plugins/marketplace.json'), 'utf8'));
  assert.equal(agentsMkt.plugins[0].version, '6.7.0');

  const skillMd = fs.readFileSync(path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'SKILL.md'), 'utf8');
  const fm = parseFrontmatter(skillMd);
  assert.equal(fm.data?.metadata?.version, '6.7.0');

  const registryPath = path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'assets', 'registry.json');
  const registryRaw = fs.readFileSync(registryPath, 'utf8');
  assert.equal(EMOJI_RE.test(registryRaw), false, 'registry.json must contain zero UI emojis');

  const registry = JSON.parse(registryRaw);
  assert.equal(registry.version, '6.7.0');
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

  assert.equal(recipeFiles.length, 35);
  assert.equal(refFiles.length, 14);
  assert.equal(TOOL_DEFINITIONS.length, 13);
  assert.ok(Buffer.byteLength(JSON.stringify(TOOL_DEFINITIONS), 'utf8') < 11500);
  assert.equal(listResources().length, 19);
  assert.equal(listPrompts().length, 6);
  assert.equal(Object.keys(INTERACTION_BLUEPRINTS).length, 10);
  assert.equal(Object.keys(RULE_SEVERITY).length, 20);

  // Exact live counts anti-drift check
  assert.equal(registry.counts.recipes, recipeFiles.length);
  assert.equal(registry.counts.blocks, 8);
  assert.equal(registry.counts.references, refFiles.length);
  assert.equal(registry.counts.mcpTools, TOOL_DEFINITIONS.length);
  assert.equal(registry.counts.mcpResources, listResources().length);
  assert.equal(registry.counts.mcpPrompts, listPrompts().length);
  assert.equal(registry.counts.staticRules, Object.keys(RULE_SEVERITY).length);
  assert.equal(registry.counts.liveChecks, Object.keys(LIVE_RULE_SEVERITY).length);

  // 1-to-1 match with all 35 .tsx files + 8 registry:block items
  assert.equal(registry.items.length, 35);
  assert.equal(registry.blocks.length, 8);
  const compactSearch = searchPatternRegistry(registry, {});
  assert.equal(compactSearch.compact, true);
  assert.equal(compactSearch.totalBlocks, 8);
  assert.equal(compactSearch.items.length, 35);
  assert.ok(Buffer.byteLength(JSON.stringify(compactSearch), 'utf8') < 5000);
  const blockSearch = searchPatternRegistry(registry, { kind: 'block' });
  assert.equal(blockSearch.totalMatches, 8);
  assert.equal(blockSearch.items[0].type, 'registry:block');
  assert.ok(Array.isArray(blockSearch.items[0].registryDependencies));
  const allSearch = searchPatternRegistry(registry, { kind: 'all' });
  assert.equal(allSearch.totalMatches, 43);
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
  assert.equal(terminology.version, '6.7.0');
  assert.equal(terminology.disciplines.length, 13);
  assert.equal(terminology.disambiguations.length, 15);
  assert.ok(terminology.terms.length >= 74);

  const termSlugs = new Set(terminology.terms.map((t) => t.slug));
  for (const disamb of terminology.disambiguations) {
    for (const refSlug of disamb.terms) {
      assert.ok(termSlugs.has(refSlug), `Disambiguation ${disamb.id} references unknown term ${refSlug}`);
    }
  }

  const registry = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'assets', 'registry.json'), 'utf8')
  );
  const coveredRecipeSlugs = new Set(terminology.terms.map((t) => t.recipeSlug).filter(Boolean));
  for (const item of registry.items) {
    assert.ok(
      coveredRecipeSlugs.has(item.slug),
      `Recipe ${item.slug} in registry.json must be referenced by at least one term.recipeSlug in terminology.json`
    );
  }

  const compactDefault = lookupUiTerminology(terminology, {});
  assert.equal(compactDefault.compact, true);
  assert.ok(Buffer.byteLength(JSON.stringify(compactDefault), 'utf8') < 8000);

  const viRes = lookupUiTerminology(terminology, { query: 'nut an danh cho nguoi dung ban phim', compact: false });
  assert.ok(viRes.totalMatches >= 1);
  assert.equal(viRes.matches[0].slug, 'skip-to-content');
  assert.ok(viRes.matches[0].whenToUse);

  const enRes = lookupUiTerminology(terminology, { query: 'breadcrumb trail', category: 'navigation' });
  assert.ok(enRes.totalMatches >= 1);
  assert.ok(enRes.matches.some((m) => m.slug === 'breadcrumbs'));

  const pairRes = lookupUiTerminology(terminology, { comparePair: 'tooltip-vs-popover-vs-dialog' });
  assert.equal(pairRes.disambiguations.length, 1);
  assert.ok(pairRes.matches.some((m) => m.slug === 'tooltip'));
  assert.ok(pairRes.matches.some((m) => m.slug === 'popover'));
});

test('adaptPatternForFramework generates genuine, audit-clean semantic code for all 35 recipes across 4 frameworks', () => {
  const registry = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'assets', 'registry.json'), 'utf8')
  );
  assert.equal(registry.items.length, 35);

  for (const fw of SUPPORTED_FRAMEWORKS) {
    const seen = new Set();
    for (const item of registry.items) {
      const adapted = adaptPatternForFramework(item, fw);
      assert.equal(adapted.framework, fw);
      assert.ok(adapted.starterCode.length > 100, `Expected non-trivial code for ${item.slug} (${fw})`);
      assert.equal(seen.has(adapted.starterCode), false, `Duplicate starterCode for ${item.slug} (${fw})`);
      seen.add(adapted.starterCode);

      if (fw === 'react') assert.match(adapted.starterCode, /export function /);
      if (fw === 'vue') assert.match(adapted.starterCode, /<script setup lang="ts">/);
      if (fw === 'svelte') assert.match(adapted.starterCode, /\$(?:props|state)(?:<[^>]+>)?\(/);
      if (fw === 'web-components') {
        assert.match(adapted.starterCode, /extends HTMLElement/);
        assert.match(adapted.starterCode, /customElements\.define/);
      }

      const ext = fw === 'react' ? '.tsx' : fw === 'vue' ? '.vue' : fw === 'svelte' ? '.svelte' : '.ts';
      const audit = auditContent(adapted.starterCode, `${item.slug}${ext}`);
      assert.equal(audit.errors, 0, `Static audit errors for ${item.slug} (${fw}): ${JSON.stringify(audit.findings)}`);
    }
  }

  for (const slug of ['command-palette', 'editorial-overlays', 'bottom-sheet', 'admin-surface-patterns']) {
    const item = registry.items.find((i) => i.slug === slug);
    const wc = adaptPatternForFramework(item, 'web-components');
    assert.match(wc.starterCode, /<dialog/);
  }
  const fb = adaptPatternForFramework(registry.items.find((i) => i.slug === 'feedback-primitives'), 'web-components');
  assert.match(fb.starterCode, /popover="auto"/);
});

test('all 35 recipes and all 140 framework-adapted variants pass strict static UI audit with 0 errors and 0 warnings', () => {
  const recipesDir = path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'assets', 'recipes');
  const recipeAudit = auditDirectory(recipesDir);
  assert.equal(recipeAudit.scannedFiles, 35);
  assert.equal(recipeAudit.errors, 0, `Recipe audit errors: ${JSON.stringify(recipeAudit.findings)}`);
  assert.equal(recipeAudit.warnings, 0, `Recipe audit warnings: ${JSON.stringify(recipeAudit.findings)}`);

  const registry = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'skills', 'precision-lab-ui', 'assets', 'registry.json'), 'utf8')
  );
  assert.equal(registry.items.length, 35);

  const targetFilenameByFramework = {
    react: 'Comp.tsx',
    vue: 'Comp.vue',
    svelte: 'Comp.svelte',
    'web-components': 'comp.ts',
  };

  let variantCount = 0;
  for (const item of registry.items) {
    for (const fw of SUPPORTED_FRAMEWORKS) {
      const adapted = adaptPatternForFramework(item, fw);
      const targetFilename = targetFilenameByFramework[fw];
      assert.ok(targetFilename, `Unexpected framework: ${fw}`);
      const audit = auditContent(adapted.starterCode, targetFilename);
      assert.equal(audit.errors, 0, `Strict audit errors for ${item.slug} (${fw}): ${JSON.stringify(audit.findings)}`);
      assert.equal(audit.warnings, 0, `Strict audit warnings for ${item.slug} (${fw}): ${JSON.stringify(audit.findings)}`);
      variantCount += 1;
    }
  }
  assert.equal(variantCount, 140);
});
