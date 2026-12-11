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
  fs.mkdirSync(path.join(skillDir, 'evals'), { recursive: true });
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

  fs.writeFileSync(path.join(skillDir, 'references', 'tokens.md'), '# Tokens\n\nClean reference.\n', 'utf8');
  fs.writeFileSync(path.join(skillDir, 'assets', 'DESIGN.template.md'), '# {{BRAND_NAME}}\n', 'utf8');
  fs.writeFileSync(path.join(skillDir, 'assets', 'recipes', 'card.tsx'), 'export const Card = () => null;\n', 'utf8');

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
    path.join(tmpDir, '.claude-plugin', 'plugin.json'),
    JSON.stringify({ name: 'precision-lab-ui', version: '1.0.0' }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(tmpDir, '.codex-plugin', 'plugin.json'),
    JSON.stringify({ name: 'precision-lab-ui', skills: './skills/' }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(tmpDir, '.antigravity-plugin', 'plugin.json'),
    JSON.stringify({ name: 'precision-lab-ui', skills: ['skills/precision-lab-ui'] }),
    'utf8'
  );
  fs.writeFileSync(
    path.join(tmpDir, 'gemini-extension.json'),
    JSON.stringify({ name: 'precision-lab-ui', skills: ['skills/precision-lab-ui'] }),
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
    assert.equal(res.stats.manifestCount, 4);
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

test('CLI --help prints usage', () => {
  const out = execFileSync(process.execPath, [SCRIPT_PATH, '--help'], { encoding: 'utf8' });
  assert.ok(out.includes('--root'));
});
