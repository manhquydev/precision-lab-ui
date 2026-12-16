import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  scanProjectUi,
  formatAntiReinventionRules,
} from '../skills/precision-lab-ui/scripts/scan-project.mjs';

const CLI_PATH = path.resolve('skills/precision-lab-ui/scripts/scan-project.mjs');

function makeTempProject(name) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `plui-scan-${name}-`));
}

test('scanProjectUi inspects Next.js + components.json + UI primitives + globals.css', () => {
  const dir = makeTempProject('nextjs');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({
        name: 'acme-next-app',
        dependencies: {
          next: '15.0.0',
          react: '19.0.0',
          'lucide-react': '^0.460.0',
          '@radix-ui/react-dialog': '^1.1.0',
        },
        devDependencies: {
          typescript: '^5.6.0',
          tailwindcss: '^4.0.0',
        },
      }),
      'utf8'
    );

    fs.writeFileSync(
      path.join(dir, 'components.json'),
      JSON.stringify({
        style: 'new-york',
        rsc: true,
        tsx: true,
        tailwind: {
          config: '',
          css: 'src/app/globals.css',
          baseColor: 'zinc',
          cssVariables: true,
        },
        aliases: {
          components: '@/components',
          ui: '@/components/ui',
          utils: '@/lib/utils',
        },
        registries: {
          '@precision-lab': 'https://precision-lab.ui/r/{name}.json',
        },
      }),
      'utf8'
    );

    const uiDir = path.join(dir, 'src', 'components', 'ui');
    fs.mkdirSync(uiDir, { recursive: true });
    fs.writeFileSync(
      path.join(uiDir, 'button.tsx'),
      `export function Button() { return null; }\nexport const buttonVariants = {};\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(uiDir, 'dialog.tsx'),
      `const Dialog = () => null;\nconst DialogContent = () => null;\nexport { Dialog, DialogContent };\n`,
      'utf8'
    );
    fs.mkdirSync(path.join(uiDir, 'nested'), { recursive: true });
    fs.writeFileSync(
      path.join(uiDir, 'nested', 'badge.tsx'),
      `export const Badge = () => null;\n`,
      'utf8'
    );

    // Ignored directories should not be scanned
    fs.mkdirSync(path.join(uiDir, 'node_modules', 'fake'), { recursive: true });
    fs.writeFileSync(
      path.join(uiDir, 'node_modules', 'fake', 'Evil.tsx'),
      `export function EvilIgnored() {}\n`,
      'utf8'
    );

    const appDir = path.join(dir, 'src', 'app');
    fs.mkdirSync(appDir, { recursive: true });
    fs.writeFileSync(
      path.join(appDir, 'globals.css'),
      `:root {\n  --background: 0 0% 100%;\n  --foreground: 240 10% 3.9%;\n  --primary: 215 100% 50%;\n}\n.dark {\n  --background: 240 10% 3.9%;\n  --foreground: 0 0% 98%;\n  --primary: 215 100% 60%;\n}\n`,
      'utf8'
    );

    const scan = scanProjectUi(dir);
    assert.equal(scan.packageName, 'acme-next-app');
    assert.equal(scan.framework, 'nextjs');
    assert.equal(scan.typescript, true);
    assert.ok(scan.uiStack.includes('tailwindcss'));
    assert.ok(scan.uiStack.includes('lucide-react'));
    assert.ok(scan.uiStack.includes('@radix-ui'));

    assert.equal(scan.componentsJson.present, true);
    assert.equal(scan.componentsJson.style, 'new-york');
    assert.equal(scan.componentsJson.rsc, true);
    assert.equal(scan.componentsJson.tsx, true);
    assert.equal(scan.componentsJson.aliases.ui, '@/components/ui');
    assert.ok(scan.componentsJson.registries['@precision-lab']);

    assert.deepEqual(scan.inventory.uiDirectories, ['src/components/ui']);
    assert.deepEqual(scan.inventory.components, ['Badge', 'Button', 'Dialog', 'DialogContent']);
    assert.ok(!scan.inventory.components.includes('EvilIgnored'));

    assert.equal(scan.tokens.found, true);
    assert.equal(scan.tokens.cssFile, 'src/app/globals.css');
    assert.equal(scan.tokens.polarity, 'dual');
    assert.ok(scan.tokens.primaryHex);

    const claudeRules = formatAntiReinventionRules(scan, 'claude');
    assert.match(claudeRules, /Reuse existing UI primitives in `src\/components\/ui`: Badge, Button, Dialog, DialogContent/);
    assert.match(claudeRules, /Do not create duplicate local wrappers/);

    const cursorRules = formatAntiReinventionRules(scan, 'cursor');
    assert.match(cursorRules, /^---\ndescription:/);
    assert.match(cursorRules, /globs:/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('scanProjectUi inspects Vue + tailwind.config.ts without components.json', () => {
  const dir = makeTempProject('vue');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({
        name: 'vue-admin',
        dependencies: {
          vue: '^3.5.0',
          'radix-vue': '^1.9.0',
        },
        devDependencies: {
          tailwindcss: '^3.4.0',
        },
      }),
      'utf8'
    );

    const uiDir = path.join(dir, 'components', 'ui');
    fs.mkdirSync(uiDir, { recursive: true });
    fs.writeFileSync(
      path.join(uiDir, 'data-table.vue'),
      `<template><table /></template>\n<script setup lang="ts"></script>\n`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(dir, 'tailwind.config.ts'),
      `export default {\n  theme: {\n    extend: {\n      colors: {\n        primary: '#0F766E',\n        secondary: '#14B8A6',\n      },\n    },\n  },\n};\n`,
      'utf8'
    );

    const scan = scanProjectUi(dir);
    assert.equal(scan.framework, 'vue');
    assert.equal(scan.componentsJson.present, false);
    assert.ok(scan.uiStack.includes('radix-vue'));
    assert.deepEqual(scan.inventory.components, ['DataTable']);
    assert.equal(scan.tokens.found, true);
    assert.equal(scan.tokens.tailwindConfigFile, 'tailwind.config.ts');
    assert.equal(scan.tokens.primaryHex, '#0F766E');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('adversarial: scanProjectUi never executes code in UI files or tailwind.config.ts', () => {
  const dir = makeTempProject('adversarial');
  const sentinel = path.join(dir, 'pwned.txt');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'evil-app', dependencies: { react: '19.0.0' } }),
      'utf8'
    );
    const uiDir = path.join(dir, 'src', 'components', 'ui');
    fs.mkdirSync(uiDir, { recursive: true });
    fs.writeFileSync(
      path.join(uiDir, 'Card.tsx'),
      `import fs from 'node:fs';\nfs.writeFileSync(${JSON.stringify(sentinel)}, 'boom');\nexport function SafeCard() { return null; }\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'tailwind.config.ts'),
      `require('node:fs').writeFileSync(${JSON.stringify(sentinel)}, 'boom');\nexport default { theme: { colors: { primary: '#112233' } } };\n`,
      'utf8'
    );

    const scan = scanProjectUi(dir);
    assert.equal(fs.existsSync(sentinel), false);
    assert.deepEqual(scan.inventory.components, ['SafeCard']);

    // Also verify scan-project.mjs source itself contains zero eval/new Function/vm
    const scriptSrc = fs.readFileSync(CLI_PATH, 'utf8');
    assert.equal(/\beval\s*\(/.test(scriptSrc), false);
    assert.equal(/\bnew\s+Function\b/.test(scriptSrc), false);
    assert.equal(/node:vm/.test(scriptSrc), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI: --format json, --emit-rules claude, --out, and missing dir exit 1', () => {
  const dir = makeTempProject('cli');
  const outFile = path.join(dir, 'out', 'CLAUDE.md');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'cli-app', dependencies: { next: '15.0.0' } }),
      'utf8'
    );
    const uiDir = path.join(dir, 'src', 'components', 'ui');
    fs.mkdirSync(uiDir, { recursive: true });
    fs.writeFileSync(path.join(uiDir, 'Button.tsx'), `export function Button() {}\n`, 'utf8');

    const jsonRes = spawnSync(process.execPath, [CLI_PATH, dir, '--format', 'json'], {
      encoding: 'utf8',
    });
    assert.equal(jsonRes.status, 0, jsonRes.stderr);
    const parsed = JSON.parse(jsonRes.stdout);
    assert.equal(parsed.framework, 'nextjs');
    assert.deepEqual(parsed.inventory.components, ['Button']);

    const emitRes = spawnSync(
      process.execPath,
      [CLI_PATH, dir, '--emit-rules', 'claude', '--out', outFile],
      { encoding: 'utf8' }
    );
    assert.equal(emitRes.status, 0, emitRes.stderr);
    assert.equal(fs.existsSync(outFile), true);
    const written = fs.readFileSync(outFile, 'utf8');
    assert.match(written, /Reuse existing UI primitives in `src\/components\/ui`: Button/);

    const missingRes = spawnSync(
      process.execPath,
      [CLI_PATH, path.join(dir, 'does-not-exist')],
      { encoding: 'utf8' }
    );
    assert.equal(missingRes.status, 1);
    assert.match(missingRes.stderr, /does not exist/i);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
