import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { validateSkillRepo, parseFrontmatter } from '../skills/precision-lab-ui/scripts/validate-skill.mjs';

const SCRIPT_PATH = path.resolve('skills/precision-lab-ui/scripts/validate-skill.mjs');

function createSyntheticRepo(tmpDir) {
  const skillDir = path.join(tmpDir, 'skills', 'precision-lab-ui');
  fs.mkdirSync(path.join(skillDir, 'references'), { recursive: true });
  fs.mkdirSync(path.join(skillDir, 'assets', 'recipes'), { recursive: true });
  fs.mkdirSync(path.join(skillDir, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(skillDir, 'evals'), { recursive: true });
  fs.mkdirSync(path.join(tmpDir, 'mcp'), { recursive: true });
  fs.mkdirSync(path.join(tmpDir, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(tmpDir, '.claude-plugin'), { recursive: true });
  fs.mkdirSync(path.join(tmpDir, '.codex-plugin'), { recursive: true });
  fs.mkdirSync(path.join(tmpDir, '.antigravity-plugin'), { recursive: true });

  fs.writeFileSync(
    path.join(skillDir, 'SKILL.md'),
    `---
name: precision-lab-ui
description: Design and audit Obsidian Dark and Crisp Light UIs. Use when building Precision Lab interfaces. Not for 3D WebGL scenes.
when_to_use: Activate for Precision Lab design tokens, Swiss editorial layouts, or WCAG 2.2 AA audits.
license: MIT
---

# Precision Lab UI

See [tokens reference](references/tokens.md).
`,
    'utf8'
  );

  fs.writeFileSync(path.join(skillDir, 'references', 'tokens.md'), '# Tokens\n\nClean reference with pl-breathe.\n', 'utf8');
  fs.writeFileSync(path.join(skillDir, 'assets', 'DESIGN.template.md'), '# {{BRAND_NAME}}\n', 'utf8');
  fs.writeFileSync(path.join(skillDir, 'assets', 'recipes', 'card.tsx'), 'export const Card = () => null;\n', 'utf8');
  fs.writeFileSync(path.join(tmpDir, 'mcp', 'server.mjs'), 'export {};\n', 'utf8');
  fs.writeFileSync(path.join(skillDir, 'scripts', 'audit-live.mjs'), 'export {};\n', 'utf8');
  fs.writeFileSync(
    path.join(tmpDir, 'assets', 'icon.png'),
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x00])
  );

  const categories = ['positive', 'near_miss', 'adjacent_negative', 'no_skill'];
  const cases = Array.from({ length: 18 }, (_, i) => ({
    id: `case-${i + 1}`,
    category: categories[i % categories.length],
    prompt: `Prompt ${i + 1}`,
    shouldTrigger: i % categories.length === 0,
    rationale: `Rationale ${i + 1}`,
  }));
  fs.writeFileSync(path.join(skillDir, 'evals', 'routing-cases.json'), JSON.stringify({ cases }, null, 2), 'utf8');

  fs.writeFileSync(
    path.join(tmpDir, 'mcp_config.json'),
    JSON.stringify({
      mcpServers: { 'precision-lab-ui': { command: 'node', type: 'stdio', args: ['mcp/server.mjs', '--plugin-cwd'], cwd: './' } },
    }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(tmpDir, '.claude-plugin', 'plugin.json'),
    JSON.stringify({
      name: 'precision-lab-ui',
      version: '2.0.1',
      icon: './assets/icon.png',
      mcpServers: { 'precision-lab-ui': { command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/mcp/server.mjs'] } },
    }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(tmpDir, '.codex-plugin', 'plugin.json'),
    JSON.stringify({
      name: 'precision-lab-ui',
      version: '2.0.1',
      skills: './skills/',
      mcpServers: './mcp_config.json',
      interface: { logo: './assets/icon.png', composerIcon: './assets/icon.png', capabilities: ['skills', 'mcp'] },
    }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(tmpDir, '.antigravity-plugin', 'plugin.json'),
    JSON.stringify({
      name: 'precision-lab-ui',
      version: '2.0.1',
      logo: 'assets/icon.png',
      skills: ['skills/precision-lab-ui'],
    }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(tmpDir, 'gemini-extension.json'),
    JSON.stringify({
      name: 'precision-lab-ui',
      version: '2.0.1',
      skills: ['skills/precision-lab-ui'],
      mcpServers: {
        'precision-lab-ui': { command: 'node', args: ['${extensionPath}/mcp/server.mjs'] },
      },
    }),
    'utf8'
  );
}

test('parseFrontmatter parses standard and multiline YAML fields', () => {
  const res = parseFrontmatter(`---
name: precision-lab-ui
description: >
  Build Obsidian Dark and Crisp Light UIs.
when_to_use: Use for UI tokens.
---
Body`);
  assert.equal(res.data.name, 'precision-lab-ui');
  assert.equal(res.data.description, 'Build Obsidian Dark and Crisp Light UIs.');
  assert.equal(res.data.when_to_use, 'Use for UI tokens.');
});

test('validateSkillRepo passes on a valid synthetic repository', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-val-ok-'));
  try {
    createSyntheticRepo(tmpDir);
    const res = validateSkillRepo(tmpDir);
    assert.equal(res.valid, true, `Expected valid repo, got errors: ${res.errors.join('; ')}`);
    assert.equal(res.stats.evalCount, 18);
    assert.equal(res.stats.manifestCount, 5);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('validateSkillRepo catches broken links, angle brackets, emojis, unfinished templates, and bad manifests', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-val-bad-'));
  try {
    createSyntheticRepo(tmpDir);
    const skillDir = path.join(tmpDir, 'skills', 'precision-lab-ui');

    fs.writeFileSync(
      path.join(skillDir, 'SKILL.md'),
      `---
name: wrong-name
description: Bad <script> description
---

See [missing](references/does-not-exist.md).
`,
      'utf8'
    );
    fs.writeFileSync(path.join(skillDir, 'assets', 'recipes', 'card.tsx'), 'export const X = "🚀 {{LEAK}}";\n', 'utf8');
    fs.writeFileSync(path.join(tmpDir, 'gemini-extension.json'), '{ invalid json', 'utf8');

    const res = validateSkillRepo(tmpDir);
    assert.equal(res.valid, false);
    const joined = res.errors.join('\n');
    assert.ok(joined.includes('must match directory'));
    assert.ok(joined.includes('angle brackets'));
    assert.ok(joined.includes('Broken relative link'));
    assert.ok(joined.includes('UI emoji detected'));
    assert.ok(joined.includes('Unfinished template marker'));
    assert.ok(joined.includes('Invalid JSON'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('validateSkillRepo catches missing MCP/live scripts, broken MCP manifests, and legacy mq- prefixes', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-val-mcp-'));
  try {
    createSyntheticRepo(tmpDir);
    const skillDir = path.join(tmpDir, 'skills', 'precision-lab-ui');

    fs.rmSync(path.join(tmpDir, 'mcp', 'server.mjs'));
    fs.rmSync(path.join(skillDir, 'scripts', 'audit-live.mjs'));
    fs.rmSync(path.join(tmpDir, 'mcp_config.json'));
    fs.rmSync(path.join(tmpDir, 'assets', 'icon.png'));
    fs.writeFileSync(
      path.join(tmpDir, 'gemini-extension.json'),
      JSON.stringify({
        name: 'precision-lab-ui',
        version: '2.0.1',
        skills: ['skills/precision-lab-ui'],
        mcpServers: {
          'precision-lab-ui': { command: 'node', args: ['${extensionPath}/mcp/server.mjs'], cwd: '${extensionPath}' },
        },
      }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(tmpDir, '.claude-plugin', 'plugin.json'),
      JSON.stringify({
        name: 'precision-lab-ui',
        mcpServers: { 'precision-lab-ui': { command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/mcp/server.mjs'] } },
      }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(tmpDir, '.antigravity-plugin', 'plugin.json'),
      JSON.stringify({
        name: 'precision-lab-ui',
        skills: ['skills/precision-lab-ui'],
        mcpServers: { 'precision-lab-ui': { command: 'node', args: ['mcp/server.mjs'] } },
      }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(tmpDir, '.codex-plugin', 'plugin.json'),
      JSON.stringify({ name: 'precision-lab-ui', skills: './skills/', interface: { capabilities: ['skills'] } }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(skillDir, 'references', 'tokens.md'),
      '# Tokens\n\nLegacy @keyframes mq-breathe {}\n',
      'utf8'
    );

    const res = validateSkillRepo(tmpDir);
    assert.equal(res.valid, false);
    const joined = res.errors.join('\n');
    assert.ok(joined.includes('Missing MCP server entrypoint: mcp/server.mjs'));
    assert.ok(joined.includes('Missing live audit script: skills/precision-lab-ui/scripts/audit-live.mjs'));
    assert.ok(joined.includes('Missing root mcp_config.json manifest'));
    assert.ok(joined.includes('Manifest gemini-extension.json must not set "cwd"'));
    assert.ok(joined.includes('Missing plugin icon: assets/icon.png'));
    assert.ok(joined.includes('Manifest .claude-plugin/plugin.json must set "icon"'));
    assert.ok(joined.includes('Manifest .antigravity-plugin/plugin.json must not include "mcpServers"'));
    assert.ok(joined.includes('Manifest .antigravity-plugin/plugin.json must set "logo"'));
    assert.ok(joined.includes('must set "mcpServers": "./mcp_config.json"'));
    assert.ok(joined.includes('interface.capabilities must include "mcp"'));
    assert.ok(joined.includes('Legacy "mq-" keyframe/class prefix "mq-breathe"'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('validateSkillRepo validates terminology.json and catches invalid recipeSlug or emojis', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-val-term-'));
  try {
    createSyntheticRepo(tmpDir);
    const assetsDir = path.join(tmpDir, 'skills', 'precision-lab-ui', 'assets');
    fs.writeFileSync(
      path.join(assetsDir, 'registry.json'),
      JSON.stringify({ items: [{ slug: 'card' }] }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(assetsDir, 'terminology.json'),
      JSON.stringify({
        version: '6.3.0',
        disciplines: [{ id: 'ui', name: 'UI' }],
        disambiguations: [{ id: 'a-vs-b', title: 'A vs B', terms: ['a', 'b'] }],
        terms: [{ slug: 'a', canonicalName: 'A', recipeSlug: 'card' }],
      }),
      'utf8'
    );
    const okRes = validateSkillRepo(tmpDir);
    assert.equal(okRes.valid, true, `Expected valid repo, got: ${okRes.errors.join('; ')}`);
    assert.equal(okRes.stats.terminologyCount, 1);

    fs.writeFileSync(
      path.join(assetsDir, 'terminology.json'),
      JSON.stringify({
        version: '6.3.0',
        disciplines: [],
        disambiguations: [],
        terms: [{ slug: 'a', canonicalName: 'A 🚀', recipeSlug: 'missing-recipe' }],
      }),
      'utf8'
    );
    const badRes = validateSkillRepo(tmpDir);
    assert.equal(badRes.valid, false);
    const joined = badRes.errors.join('\n');
    assert.ok(joined.includes('terminology.json must contain zero UI emojis'));
    assert.ok(joined.includes('non-empty "disciplines"'));
    assert.ok(joined.includes('non-empty "disambiguations"'));
    assert.ok(joined.includes('unknown recipeSlug "missing-recipe"'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('validateSkillRepo passes on canonical v6.5.0 repo with 32 recipes, 6 blocks, 14 refs, 20 rules, 19 resources, and <11.5KB diet', () => {
  const res = validateSkillRepo();
  assert.equal(res.valid, true, `Expected canonical repo valid, got: ${res.errors.join('; ')}`);
  assert.equal(res.stats.recipeCount, 32);
  assert.equal(res.stats.blockCount, 6);
  assert.equal(res.stats.referenceCount, 14);
  assert.equal(res.stats.staticRuleCount, 20);
  assert.equal(res.stats.resourceCount, 19);
  assert.ok(res.stats.toolDefsBytes < 12000);
  assert.ok(res.stats.compactRegistryBytes < 5000);
  assert.ok(res.stats.compactTermBytes < 8000);
});

test('CLI --help prints usage', () => {
  const out = execFileSync(process.execPath, [SCRIPT_PATH, '--help'], { encoding: 'utf8' });
  assert.ok(out.includes('--root'));
});

test('validate-skill.mjs passes in standalone .agents/skills/precision-lab-ui directory without mcp/server.mjs', () => {
  const tmpProject = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-standalone-skill-'));
  try {
    const standaloneDir = path.join(tmpProject, '.agents', 'skills', 'precision-lab-ui');
    fs.cpSync(path.resolve(process.cwd(), 'skills', 'precision-lab-ui'), standaloneDir, {
      recursive: true,
    });
    const out = execFileSync(process.execPath, [path.join(standaloneDir, 'scripts', 'validate-skill.mjs')], {
      cwd: tmpProject,
      encoding: 'utf8',
    });
    assert.match(out, /Skill validation passed/);
  } finally {
    fs.rmSync(tmpProject, { recursive: true, force: true });
  }
});

test('validate-skill.mjs passes in standalone .agents/skills/precision-lab-ui inside a consumer project with package.json', () => {
  const tmpProject = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-consumer-app-'));
  try {
    fs.writeFileSync(
      path.join(tmpProject, 'package.json'),
      JSON.stringify({ name: 'consumer-nextjs-app' }, null, 2),
      'utf8'
    );
    const standaloneDir = path.join(tmpProject, '.agents', 'skills', 'precision-lab-ui');
    fs.cpSync(path.resolve(process.cwd(), 'skills', 'precision-lab-ui'), standaloneDir, {
      recursive: true,
    });

    const outDefault = execFileSync(
      process.execPath,
      [path.join(standaloneDir, 'scripts', 'validate-skill.mjs')],
      { cwd: tmpProject, encoding: 'utf8' }
    );
    assert.match(outDefault, /Skill validation passed/);

    const outRootDot = execFileSync(
      process.execPath,
      [path.join(standaloneDir, 'scripts', 'validate-skill.mjs'), '--root', '.'],
      { cwd: tmpProject, encoding: 'utf8' }
    );
    assert.match(outRootDot, /Skill validation passed/);
  } finally {
    fs.rmSync(tmpProject, { recursive: true, force: true });
  }
});
