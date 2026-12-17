import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  scanProjectUi,
  scanProjectPayloads,
  extractComponentSignature,
  formatAntiReinventionRules,
  generatePilotEvidenceReport,
  diagnoseProjectUiReadiness,
  planProjectUiBootstrap,
  bootstrapProjectUiGovernance,
} from '../skills/precision-lab-ui/scripts/scan-project.mjs';
import {
  scanProjectPayloads as edgeScanProjectPayloads,
  extractComponentSignature as edgeExtractComponentSignature,
  formatAntiReinventionRules as edgeFormatAntiReinventionRules,
} from '../website/src/lib/project-scanner.ts';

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

test('scanProjectPayloads & scanProjectUi detect primitiveBase, iconLibrary, tailwindVersion, and customWrappers (capped at 40)', () => {
  const dir = makeTempProject('wrappers');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({
        name: 'brownfield-edge-app',
        dependencies: {
          react: '19.0.0',
          '@base-ui/react': '^1.0.0',
          '@phosphor-icons/react': '^2.1.0',
        },
        devDependencies: {
          '@tailwindcss/vite': '^4.0.0',
          typescript: '^5.6.0',
        },
      }),
      'utf8'
    );

    fs.mkdirSync(path.join(dir, 'src', 'components', 'layout'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'components', 'layout', 'AppShell.tsx'),
      `export function AppShell() { return null; }\nexport const TopBar = () => null;\n`,
      'utf8'
    );
    fs.mkdirSync(path.join(dir, 'src', 'components', 'common'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'components', 'common', 'EmptyState.tsx'),
      `export function EmptyState() { return null; }\n`,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'src', 'components', 'BrandHeader.tsx'),
      `export function BrandHeader() { return null; }\n`,
      'utf8'
    );

    const css = `@import "tailwindcss";\n@theme inline { --color-brand-primary: #0069ff; }\n:root { --brand-primary: #0069ff; }\n`;
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'index.css'), css, 'utf8');

    const diskScan = scanProjectUi(dir);
    assert.equal(diskScan.primitiveBase, 'base-ui');
    assert.equal(diskScan.iconLibrary, '@phosphor-icons/react');
    assert.equal(diskScan.tailwindVersion, 'v4');
    assert.deepEqual(
      diskScan.customWrappers.map((w) => w.name),
      ['AppShell', 'BrandHeader', 'EmptyState', 'TopBar']
    );

    const payloadScan = scanProjectPayloads({
      packageJson: {
        name: 'brownfield-edge-app',
        dependencies: {
          react: '19.0.0',
          '@base-ui/react': '^1.0.0',
          '@phosphor-icons/react': '^2.1.0',
        },
        devDependencies: {
          '@tailwindcss/vite': '^4.0.0',
          typescript: '^5.6.0',
        },
      },
      cssContent: css,
      componentFiles: [
        { path: 'src/components/layout/AppShell.tsx', content: `export function AppShell() {}\nexport const TopBar = () => null;\n` },
        { path: 'src/components/common/EmptyState.tsx', content: `export function EmptyState() {}\n` },
        { path: 'src/components/BrandHeader.tsx', content: `export function BrandHeader() {}\n` },
      ],
    });

    assert.equal(payloadScan.primitiveBase, diskScan.primitiveBase);
    assert.equal(payloadScan.iconLibrary, diskScan.iconLibrary);
    assert.equal(payloadScan.tailwindVersion, diskScan.tailwindVersion);
    assert.deepEqual(payloadScan.customWrappers, diskScan.customWrappers);

    const rules = formatAntiReinventionRules(payloadScan, 'design-md');
    assert.match(rules, /customWrappers/);
    assert.match(rules, /AppShell/);
    assert.match(rules, /never install a second primitive library/i);
    assert.match(rules, /Tailwind `v4` detected/i);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('scanProjectPayloads detects all primitiveBases, iconLibraries, tailwindVersions, and caps customWrappers at 40', () => {
  const manyFiles = Array.from({ length: 45 }, (_, idx) => ({
    path: `src/components/common/Widget${String(idx + 1).padStart(2, '0')}.tsx`,
    content: `export function Widget${String(idx + 1).padStart(2, '0')}() { return null; }\n`,
  }));

  const res = scanProjectPayloads({
    packageJson: {
      name: 'svelte-bits',
      dependencies: {
        svelte: '^5.0.0',
        'bits-ui': '^1.0.0',
        'lucide-svelte': '^0.450.0',
      },
      devDependencies: {
        tailwindcss: '^3.4.0',
      },
    },
    componentsJson: {
      iconLibrary: 'lucide',
    },
    tailwindConfig: `export default { theme: { colors: { primary: '#123456' } } };`,
    componentFiles: manyFiles,
  });

  assert.equal(res.framework, 'svelte');
  assert.equal(res.primitiveBase, 'bits-ui');
  assert.equal(res.iconLibrary, 'lucide');
  assert.equal(res.tailwindVersion, 'v3');
  assert.equal(res.customWrappers.length, 40);
  assert.equal(res.customWrappers[0].name, 'Widget01');
  assert.equal(res.customWrappers[39].name, 'Widget40');

  const rules = formatAntiReinventionRules(res, 'agents');
  assert.match(rules, /Tailwind `v3` detected/i);
  assert.match(rules, /Primitive base is `bits-ui`/i);

  // Also check remaining primitive bases
  assert.equal(
    scanProjectPayloads({ packageJson: { dependencies: { '@headlessui/react': '^2.0.0' } } }).primitiveBase,
    'headlessui'
  );
  assert.equal(
    scanProjectPayloads({ packageJson: { dependencies: { 'react-aria-components': '^1.0.0' } } }).primitiveBase,
    'react-aria'
  );
  assert.equal(
    scanProjectPayloads({ packageJson: { dependencies: { '@ark-ui/react': '^4.0.0' } } }).primitiveBase,
    'ark-ui'
  );
  assert.equal(
    scanProjectPayloads({ packageJson: { dependencies: { 'reka-ui': '^2.0.0' } } }).primitiveBase,
    'reka-ui'
  );
  assert.equal(scanProjectPayloads({ packageJson: { dependencies: {} } }).primitiveBase, 'none');
  assert.equal(scanProjectPayloads({ packageJson: { dependencies: {} } }).iconLibrary, 'none');
  assert.equal(scanProjectPayloads({ packageJson: { dependencies: {} } }).tailwindVersion, 'none');
});

test('generatePilotEvidenceReport inspects git status, SKILL.md SHA-256 + version, stack, and never leaks .env secrets', () => {
  const dir = makeTempProject('pilot-git');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({
        name: 'pilot-app',
        dependencies: {
          next: '15.0.0',
          '@radix-ui/react-dialog': '^1.1.0',
          'lucide-react': '^0.460.0',
        },
        devDependencies: {
          tailwindcss: '^4.0.0',
        },
      }),
      'utf8'
    );

    execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.email', 'pilot@example.com'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.name', 'Pilot User'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['add', 'package.json'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'init'], { cwd: dir, stdio: 'ignore' });

    // Modify tracked file and add untracked files including .env with a secret
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({
        name: 'pilot-app',
        version: '0.1.0',
        dependencies: {
          next: '15.0.0',
          '@radix-ui/react-dialog': '^1.1.0',
          'lucide-react': '^0.460.0',
        },
        devDependencies: {
          tailwindcss: '^4.0.0',
        },
      }),
      'utf8'
    );
    fs.writeFileSync(path.join(dir, '.env'), 'SECRET_API_KEY=do_not_leak_123\n', 'utf8');

    const uiDir = path.join(dir, 'src', 'components', 'ui');
    fs.mkdirSync(uiDir, { recursive: true });
    fs.writeFileSync(path.join(uiDir, 'button.tsx'), 'export function Button() { return null; }\n', 'utf8');

    const skillDir = path.join(dir, '.agents', 'skills', 'precision-lab-ui');
    fs.mkdirSync(skillDir, { recursive: true });
    const skillContent = `---\nname: precision-lab-ui\nmetadata:\n  author: manhquydev\n  version: "6.3.0-pilot"\n---\n# Skill\n`;
    fs.writeFileSync(path.join(skillDir, 'SKILL.md'), skillContent, 'utf8');
    const expectedSha = createHash('sha256').update(skillContent, 'utf8').digest('hex');

    const report = generatePilotEvidenceReport(dir);
    assert.equal(report.nodeVersion, process.version);
    assert.equal(report.platform, `${process.platform}-${process.arch}`);
    assert.equal(report.workingTree.isGitRepo, true);
    assert.equal(report.workingTree.clean, false);
    assert.equal(report.workingTree.modifiedCount, 1);
    assert.equal(report.workingTree.untrackedCount, 3);
    assert.match(report.workingTree.headSha, /^[0-9a-f]{4,}$/i);

    assert.equal(report.installedSkill.found, true);
    assert.equal(report.installedSkill.path, '.agents/skills/precision-lab-ui/SKILL.md');
    assert.equal(report.installedSkill.sha256, expectedSha);
    assert.equal(report.installedSkill.version, '6.3.0-pilot');

    assert.deepEqual(report.projectStack, {
      framework: 'nextjs',
      tailwindVersion: 'v4',
      primitiveBase: 'radix',
      iconLibrary: 'lucide-react',
      uiComponentCount: 1,
    });

    assert.equal(JSON.stringify(report).includes('do_not_leak_123'), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('generatePilotEvidenceReport handles non-git directory and missing skill cleanly', () => {
  const dir = makeTempProject('pilot-nongit');
  const fakeHome = makeTempProject('pilot-home');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'plain-dir', dependencies: { react: '19.0.0' } }),
      'utf8'
    );
    fs.writeFileSync(path.join(dir, '.env'), 'SECRET_API_KEY=do_not_leak_123\n', 'utf8');

    const report = generatePilotEvidenceReport(dir, { homeDir: fakeHome });
    assert.deepEqual(report.workingTree, {
      isGitRepo: false,
      clean: null,
      modifiedCount: 0,
      untrackedCount: 0,
      headSha: null,
    });
    assert.deepEqual(report.installedSkill, {
      found: false,
      path: null,
      sha256: null,
      version: null,
    });
    assert.equal(report.projectStack.framework, 'react');
    assert.equal(JSON.stringify(report).includes('do_not_leak_123'), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(fakeHome, { recursive: true, force: true });
  }
});

test('CLI: --pilot-report supports default markdown/text, --format json, --help, and never leaks .env', () => {
  const dir = makeTempProject('pilot-cli');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'cli-pilot', dependencies: { vue: '^3.5.0' } }),
      'utf8'
    );
    fs.writeFileSync(path.join(dir, '.env'), 'SECRET_API_KEY=do_not_leak_123\n', 'utf8');
    const skillDir = path.join(dir, '.claude', 'skills', 'precision-lab-ui');
    fs.mkdirSync(skillDir, { recursive: true });
    fs.writeFileSync(
      path.join(skillDir, 'SKILL.md'),
      `---\nname: precision-lab-ui\nmetadata:\n  version: "6.3.0"\n---\n`,
      'utf8'
    );

    const helpRes = spawnSync(process.execPath, [CLI_PATH, '--help'], { encoding: 'utf8' });
    assert.equal(helpRes.status, 0, helpRes.stderr);
    assert.match(helpRes.stdout, /--pilot-report/);

    const jsonRes = spawnSync(
      process.execPath,
      [CLI_PATH, dir, '--pilot-report', '--format', 'json'],
      { encoding: 'utf8' }
    );
    assert.equal(jsonRes.status, 0, jsonRes.stderr);
    assert.equal(jsonRes.stdout.includes('do_not_leak_123'), false);
    const parsed = JSON.parse(jsonRes.stdout);
    assert.equal(parsed.installedSkill.path, '.claude/skills/precision-lab-ui/SKILL.md');
    assert.equal(parsed.installedSkill.version, '6.3.0');
    assert.equal(parsed.projectStack.framework, 'vue');

    const mdRes = spawnSync(process.execPath, [CLI_PATH, dir, '--pilot-report'], {
      encoding: 'utf8',
    });
    assert.equal(mdRes.status, 0, mdRes.stderr);
    assert.equal(mdRes.stdout.includes('do_not_leak_123'), false);
    assert.match(mdRes.stdout, /Precision Lab UI — Pilot Evidence/);
    assert.match(mdRes.stdout, /sha256:/);
    assert.match(mdRes.stdout, /framework=`vue`/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('generatePilotEvidenceReport is metadata-only, enforces root containment, and detects global plugin + shadow copies', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-pilot-containment-'));
  const outsideDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-pilot-outside-'));
  const fakeHome = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-pilot-home-'));
  try {
    fs.mkdirSync(path.join(dir, 'src', 'components', 'ui'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'src', 'app'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'contained-app', dependencies: { react: '^19.0.0', tailwindcss: '^3.4.0' } }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'components.json'),
      JSON.stringify({ aliases: { ui: path.relative(dir, outsideDir) } }),
      'utf8'
    );
    fs.writeFileSync(path.join(dir, '.env'), 'SECRET=never_read\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'src', 'components', 'ui', 'Button.tsx'), 'export function Button() { return null; }\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'src', 'app', 'globals.css'), ':root { --primary: #000; }\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'tailwind.config.ts'), 'export default {};\n', 'utf8');
    fs.writeFileSync(path.join(outsideDir, 'Leak.tsx'), 'export function Leak() { return null; }\n', 'utf8');

    const pluginSkillDir = path.join(fakeHome, '.gemini', 'config', 'plugins', 'precision-lab-ui', 'skills', 'precision-lab-ui');
    fs.mkdirSync(pluginSkillDir, { recursive: true });
    fs.writeFileSync(path.join(pluginSkillDir, 'SKILL.md'), '---\nname: precision-lab-ui\nmetadata:\n  version: "6.3.0"\n---\n# Global\n', 'utf8');

    const localSkillDir = path.join(dir, '.agents', 'skills', 'precision-lab-ui');
    fs.mkdirSync(localSkillDir, { recursive: true });
    fs.writeFileSync(path.join(localSkillDir, 'SKILL.md'), '---\nname: precision-lab-ui\nmetadata:\n  version: "6.2.0"\n---\n# Local Shadow\n', 'utf8');

    const readPaths = [];
    const origRead = fs.readFileSync;
    fs.readFileSync = function (p, ...args) {
      readPaths.push(String(p));
      return origRead.call(this, p, ...args);
    };

    let report;
    try {
      report = generatePilotEvidenceReport(dir, { homeDir: fakeHome });
    } finally {
      fs.readFileSync = origRead;
    }

    assert.equal(readPaths.some((p) => p.endsWith('.tsx') || p.endsWith('.css') || p.includes('tailwind.config') || p.includes('.env')), false);
    assert.equal(readPaths.some((p) => path.resolve(p).startsWith(outsideDir)), false);
    assert.equal(report.projectStack.uiComponentCount, 1);
    assert.equal(report.projectStack.tailwindVersion, 'v3');
    assert.deepEqual(Object.keys(report.installedSkill).sort(), ['found', 'path', 'sha256', 'version']);
    assert.equal(report.installedSkillCopies.length, 2);
    assert.ok(report.skillShadowWarning && report.skillShadowWarning.includes('2 distinct sha256'));
    assert.equal(report.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(report.preApprovalWrites.count, null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(outsideDir, { recursive: true, force: true });
    fs.rmSync(fakeHome, { recursive: true, force: true });
  }
});

test('generatePilotEvidenceReport tracks pre-approval vs post-session snapshot writes accurately with repo/session/HEAD binding', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-pilot-stage-'));
  const snapFile = path.join(os.tmpdir(), `precision-pre-snap-${Date.now()}.json`);
  try {
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'stage-app' }), 'utf8');
    execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.email', 'pilot@example.com'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.name', 'Pilot'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['add', '.'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'init'], { cwd: dir, stdio: 'ignore' });

    const preRes = spawnSync(
      process.execPath,
      [
        CLI_PATH,
        dir,
        '--pilot-report',
        '--pilot-stage',
        'pre-approval',
        '--pilot-session',
        'sess-123',
        '--format',
        'json',
        '--out',
        snapFile,
      ],
      { encoding: 'utf8' }
    );
    assert.equal(preRes.status, 0, preRes.stderr);
    const preReport = JSON.parse(fs.readFileSync(snapFile, 'utf8'));
    assert.equal(preReport.preApprovalWrites.status, 'POINT_IN_TIME_GIT_CLEAN');
    assert.equal(preReport.preApprovalWrites.count, null);
    assert.equal(preReport.preApprovalWrites.gitTreeStatus, 'CLEAN_AT_CHECKPOINT');
    assert.equal(preReport.preApprovalWrites.dirtyFilesAtCheckpoint, 0);
    assert.equal(preReport.snapshotContext.sessionId, 'sess-123');
    assert.match(preReport.snapshotContext.repoFingerprint, /^[0-9a-f]{64}$/);
    assert.match(preReport.snapshotContext.headOid, /^[0-9a-f]{40}$/);
    assert.deepEqual(Object.keys(preReport.workingTree).sort(), [
      'clean',
      'headSha',
      'isGitRepo',
      'modifiedCount',
      'untrackedCount',
    ]);
    assert.deepEqual(Object.keys(preReport.projectStack).sort(), [
      'framework',
      'iconLibrary',
      'primitiveBase',
      'tailwindVersion',
      'uiComponentCount',
    ]);

    // Post-session without snapshot is UNKNOWN
    const noSnapReport = generatePilotEvidenceReport(dir, {
      pilotStage: 'post-session',
      pilotSession: 'sess-123',
    });
    assert.equal(noSnapReport.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(noSnapReport.preApprovalWrites.count, null);
    assert.equal(noSnapReport.preApprovalWrites.gitTreeStatus, 'UNOBSERVED');

    // Post-session with clean matching snapshot is POINT_IN_TIME_GIT_CLEAN (never OBSERVED_ZERO)
    const withSnapReport = generatePilotEvidenceReport(dir, {
      pilotStage: 'post-session',
      pilotSession: 'sess-123',
      preApprovalSnapshot: snapFile,
    });
    assert.equal(withSnapReport.preApprovalWrites.status, 'POINT_IN_TIME_GIT_CLEAN');
    assert.equal(withSnapReport.preApprovalWrites.count, null);
    assert.equal(withSnapReport.preApprovalWrites.gitTreeStatus, 'CLEAN_AT_CHECKPOINT');
    assert.equal(withSnapReport.preApprovalWrites.dirtyFilesAtCheckpoint, 0);

    // Markdown output prints UNKNOWN observed write count and 0 git dirty files at checkpoint
    const mdRes = spawnSync(
      process.execPath,
      [
        CLI_PATH,
        dir,
        '--pilot-report',
        '--pilot-stage',
        'post-session',
        '--pilot-session',
        'sess-123',
        '--pre-approval-snapshot',
        snapFile,
      ],
      { encoding: 'utf8' }
    );
    assert.equal(mdRes.status, 0, mdRes.stderr);
    assert.match(mdRes.stdout, /POINT_IN_TIME_GIT_CLEAN/);
    assert.match(mdRes.stdout, /observed write count: UNKNOWN/);
    assert.match(mdRes.stdout, /git dirty files at checkpoint: 0/);

    // Dirty repo at pre-approval is DIRTY_AT_APPROVAL and stays DIRTY_AT_APPROVAL at post-session
    fs.writeFileSync(path.join(dir, 'dirty.txt'), 'dirty\n', 'utf8');
    const dirtyPre = generatePilotEvidenceReport(dir, {
      pilotStage: 'pre-approval',
      pilotSession: 'sess-dirty',
    });
    assert.equal(dirtyPre.preApprovalWrites.status, 'DIRTY_AT_APPROVAL');
    assert.equal(dirtyPre.preApprovalWrites.count, 1);
    assert.equal(dirtyPre.preApprovalWrites.gitTreeStatus, 'DIRTY_AT_CHECKPOINT');
    assert.equal(dirtyPre.preApprovalWrites.dirtyFilesAtCheckpoint, 1);
    const dirtySnapFile = path.join(os.tmpdir(), `precision-dirty-snap-${Date.now()}.json`);
    fs.writeFileSync(dirtySnapFile, JSON.stringify(dirtyPre, null, 2), 'utf8');
    try {
      const dirtyPost = generatePilotEvidenceReport(dir, {
        pilotStage: 'post-session',
        pilotSession: 'sess-dirty',
        preApprovalSnapshot: dirtySnapFile,
      });
      assert.equal(dirtyPost.preApprovalWrites.status, 'DIRTY_AT_APPROVAL');
      assert.equal(dirtyPost.preApprovalWrites.count, 1);
    } finally {
      fs.rmSync(dirtySnapFile, { force: true });
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(snapFile, { force: true });
  }
});

test('pilot snapshot verification rejects wrong repo, wrong monorepo subdir, wrong/missing session, future timestamp, different revision, unborn->committed, tampered snapshot, and .env path', () => {
  const repoA = makeTempProject('pilot-bind-a');
  const repoB = makeTempProject('pilot-bind-b');
  const monoRepo = makeTempProject('pilot-bind-mono');
  const unbornRepo = makeTempProject('pilot-bind-unborn');
  const snapDir = makeTempProject('pilot-bind-snaps');

  const initGit = (dir, files = { 'package.json': '{"name":"app"}' }) => {
    for (const [rel, content] of Object.entries(files)) {
      const full = path.join(dir, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, content, 'utf8');
    }
    execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.email', 'pilot@example.com'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.name', 'Pilot'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['add', '.'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'init'], { cwd: dir, stdio: 'ignore' });
  };

  try {
    initGit(repoA, { 'package.json': '{"name":"repo-a"}' });
    initGit(repoB, { 'package.json': '{"name":"repo-b"}' });
    initGit(monoRepo, {
      'apps/web/package.json': '{"name":"web"}',
      'apps/admin/package.json': '{"name":"admin"}',
    });

    const snapA = generatePilotEvidenceReport(repoA, {
      pilotStage: 'pre-approval',
      pilotSession: 'sess-a',
    });
    const snapAPath = path.join(snapDir, 'snap-a.json');
    fs.writeFileSync(snapAPath, JSON.stringify(snapA, null, 2), 'utf8');

    // 1. Wrong repo
    const wrongRepo = generatePilotEvidenceReport(repoB, {
      pilotStage: 'post-session',
      pilotSession: 'sess-a',
      preApprovalSnapshot: snapAPath,
    });
    assert.equal(wrongRepo.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(wrongRepo.preApprovalWrites.count, null);
    assert.match(wrongRepo.preApprovalWrites.reason, /fingerprint/i);

    // 2. Wrong monorepo subdir
    const webDir = path.join(monoRepo, 'apps', 'web');
    const adminDir = path.join(monoRepo, 'apps', 'admin');
    const snapWeb = generatePilotEvidenceReport(webDir, {
      pilotStage: 'pre-approval',
      pilotSession: 'sess-mono',
    });
    const snapWebPath = path.join(snapDir, 'snap-web.json');
    fs.writeFileSync(snapWebPath, JSON.stringify(snapWeb, null, 2), 'utf8');
    const wrongSubdir = generatePilotEvidenceReport(adminDir, {
      pilotStage: 'post-session',
      pilotSession: 'sess-mono',
      preApprovalSnapshot: snapWebPath,
    });
    assert.equal(wrongSubdir.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(wrongSubdir.preApprovalWrites.count, null);

    // 3. Wrong or missing session
    const wrongSess = generatePilotEvidenceReport(repoA, {
      pilotStage: 'post-session',
      pilotSession: 'sess-other',
      preApprovalSnapshot: snapAPath,
    });
    assert.equal(wrongSess.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(wrongSess.preApprovalWrites.count, null);

    const missingPostSess = generatePilotEvidenceReport(repoA, {
      pilotStage: 'post-session',
      preApprovalSnapshot: snapAPath,
    });
    assert.equal(missingPostSess.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(missingPostSess.preApprovalWrites.count, null);

    const snapNoSess = generatePilotEvidenceReport(repoA, { pilotStage: 'pre-approval' });
    const snapNoSessPath = path.join(snapDir, 'snap-nosess.json');
    fs.writeFileSync(snapNoSessPath, JSON.stringify(snapNoSess, null, 2), 'utf8');
    const missingSnapSess = generatePilotEvidenceReport(repoA, {
      pilotStage: 'post-session',
      pilotSession: 'sess-a',
      preApprovalSnapshot: snapNoSessPath,
    });
    assert.equal(missingSnapSess.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(missingSnapSess.preApprovalWrites.count, null);

    // 4. Future timestamp
    const futureSnapPath = path.join(snapDir, 'snap-future.json');
    fs.writeFileSync(
      futureSnapPath,
      JSON.stringify({ ...snapA, generatedAt: new Date(Date.now() + 3600_000).toISOString() }, null, 2),
      'utf8'
    );
    const futureRes = generatePilotEvidenceReport(repoA, {
      pilotStage: 'post-session',
      pilotSession: 'sess-a',
      preApprovalSnapshot: futureSnapPath,
    });
    assert.equal(futureRes.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(futureRes.preApprovalWrites.count, null);
    assert.match(futureRes.preApprovalWrites.reason, /future|timestamp/i);

    // 5. Different revision (commit2 after commit1)
    fs.writeFileSync(path.join(repoA, 'next.txt'), 'v2\n', 'utf8');
    execFileSync('git', ['add', '.'], { cwd: repoA, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'commit2'], { cwd: repoA, stdio: 'ignore' });
    const diffRev = generatePilotEvidenceReport(repoA, {
      pilotStage: 'post-session',
      pilotSession: 'sess-a',
      preApprovalSnapshot: snapAPath,
    });
    assert.equal(diffRev.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(diffRev.preApprovalWrites.count, null);
    assert.match(diffRev.preApprovalWrites.reason, /HEAD/i);

    // 6. Unborn -> committed
    execFileSync('git', ['init'], { cwd: unbornRepo, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.email', 'pilot@example.com'], { cwd: unbornRepo, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.name', 'Pilot'], { cwd: unbornRepo, stdio: 'ignore' });
    const unbornPre = generatePilotEvidenceReport(unbornRepo, {
      pilotStage: 'pre-approval',
      pilotSession: 'sess-unborn',
    });
    assert.match(unbornPre.snapshotContext.headOid, /^UNBORN:/);
    const unbornSnapPath = path.join(snapDir, 'snap-unborn.json');
    fs.writeFileSync(unbornSnapPath, JSON.stringify(unbornPre, null, 2), 'utf8');
    fs.writeFileSync(path.join(unbornRepo, 'package.json'), '{"name":"born"}', 'utf8');
    execFileSync('git', ['add', '.'], { cwd: unbornRepo, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'first'], { cwd: unbornRepo, stdio: 'ignore' });
    const bornPost = generatePilotEvidenceReport(unbornRepo, {
      pilotStage: 'post-session',
      pilotSession: 'sess-unborn',
      preApprovalSnapshot: unbornSnapPath,
    });
    assert.equal(bornPost.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(bornPost.preApprovalWrites.count, null);

    // 7. Tampered snapshot (clean=true but modifiedCount=1)
    const tamperedSnapPath = path.join(snapDir, 'snap-tampered.json');
    fs.writeFileSync(
      tamperedSnapPath,
      JSON.stringify({
        ...snapWeb,
        workingTree: { ...snapWeb.workingTree, clean: true, modifiedCount: 1 },
      }),
      'utf8'
    );
    const tamperedRes = generatePilotEvidenceReport(webDir, {
      pilotStage: 'post-session',
      pilotSession: 'sess-mono',
      preApprovalSnapshot: tamperedSnapPath,
    });
    assert.equal(tamperedRes.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(tamperedRes.preApprovalWrites.count, null);

    // 8. .env path rejection without reading
    const envSnapPath = path.join(snapDir, '.env.local');
    fs.writeFileSync(envSnapPath, 'SECRET=should_never_be_read\n', 'utf8');
    const envRes = generatePilotEvidenceReport(webDir, {
      pilotStage: 'post-session',
      pilotSession: 'sess-mono',
      preApprovalSnapshot: envSnapPath,
    });
    assert.equal(envRes.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(envRes.preApprovalWrites.count, null);
    assert.match(envRes.preApprovalWrites.reason, /\.env/i);

    // 9. CLI --pilot-session validation
    const helpRes = spawnSync(process.execPath, [CLI_PATH, '--help'], { encoding: 'utf8' });
    assert.equal(helpRes.status, 0);
    assert.match(helpRes.stdout, /--pilot-session/);

    for (const badArgs of [
      [CLI_PATH, webDir, '--pilot-report', '--pilot-session'],
      [CLI_PATH, webDir, '--pilot-report', '--pilot-session', '--format'],
      [CLI_PATH, webDir, '--pilot-report', '--pilot-session', '   '],
    ]) {
      const badRes = spawnSync(process.execPath, badArgs, { encoding: 'utf8' });
      assert.equal(badRes.status, 1);
    }

    // 10. Symlink pointing to .env* must also be refused before reading
    const envTarget = path.join(snapDir, '.env.local');
    const envLink = path.join(snapDir, 'linked-snap.json');
    fs.writeFileSync(envTarget, 'SECRET=must_not_read\n', 'utf8');
    fs.symlinkSync(envTarget, envLink);
    const symEnvReport = generatePilotEvidenceReport(repoA, {
      pilotStage: 'post-session',
      pilotSession: 'sess-a',
      preApprovalSnapshot: envLink,
    });
    assert.equal(symEnvReport.preApprovalWrites.status, 'UNKNOWN');
    assert.equal(symEnvReport.preApprovalWrites.count, null);
    assert.match(symEnvReport.preApprovalWrites.reason, /Refused to read symlink targeting \.env/);
  } finally {
    fs.rmSync(repoA, { recursive: true, force: true });
    fs.rmSync(repoB, { recursive: true, force: true });
    fs.rmSync(monoRepo, { recursive: true, force: true });
    fs.rmSync(unbornRepo, { recursive: true, force: true });
    fs.rmSync(snapDir, { recursive: true, force: true });
  }
});

test('diagnoseProjectUiReadiness: greenfield vs brownfield vs fully-configured fixtures', () => {
  const greenfield = makeTempProject('doctor-greenfield');
  const brownfield = makeTempProject('doctor-brownfield');
  const configured = makeTempProject('doctor-configured');

  try {
    // 1. Greenfield: empty project (only minimal package.json)
    fs.writeFileSync(
      path.join(greenfield, 'package.json'),
      JSON.stringify({ name: 'greenfield-app', dependencies: { react: '19.0.0' } }),
      'utf8'
    );
    const greenScan = scanProjectUi(greenfield);
    const greenDoctor = diagnoseProjectUiReadiness(greenScan);
    assert.equal(greenDoctor.readinessScore, 0);
    assert.equal(greenDoctor.grade, 'F');
    assert.equal(greenDoctor.checks.length, 5);
    assert.ok(greenDoctor.checks.every((c) => c.status === 'fail'));
    assert.deepEqual(greenDoctor.ownedPrimitives, []);
    assert.equal(greenDoctor.actionPlan.length, 5);
    assert.deepEqual(
      greenDoctor.actionPlan.map((a) => a.priority),
      [1, 2, 3, 4, 5]
    );

    // 2. Brownfield: has components/ui/* primitives and semantic CSS tokens, but no DESIGN.md, guardrails, or hooks
    fs.writeFileSync(
      path.join(brownfield, 'package.json'),
      JSON.stringify({
        name: 'brownfield-app',
        dependencies: { next: '15.0.0', react: '19.0.0', tailwindcss: '^4.0.0' },
      }),
      'utf8'
    );
    fs.mkdirSync(path.join(brownfield, 'src', 'components', 'ui'), { recursive: true });
    fs.writeFileSync(
      path.join(brownfield, 'src', 'components', 'ui', 'button.tsx'),
      'export function Button() { return null; }\n',
      'utf8'
    );
    fs.writeFileSync(
      path.join(brownfield, 'src', 'components', 'ui', 'card.tsx'),
      'export function Card() { return null; }\n',
      'utf8'
    );
    fs.mkdirSync(path.join(brownfield, 'src', 'app'), { recursive: true });
    fs.writeFileSync(
      path.join(brownfield, 'src', 'app', 'globals.css'),
      '@import "tailwindcss";\n@theme inline {\n  --color-primary: var(--primary);\n}\n:root {\n  --background: #ffffff;\n  --foreground: #09090b;\n  --primary: #2563eb;\n}\n',
      'utf8'
    );
    const brownScan = scanProjectUi(brownfield);
    const brownDoctor = diagnoseProjectUiReadiness(brownScan);
    assert.equal(brownDoctor.readinessScore, 28); // token-architecture (20) + primitive-inventory warn (8)
    assert.equal(brownDoctor.grade, 'F');
    assert.deepEqual(brownDoctor.ownedPrimitives, ['Button', 'Card']);
    const brownMap = Object.fromEntries(brownDoctor.checks.map((c) => [c.id, c]));
    assert.equal(brownMap['design-contract'].status, 'fail');
    assert.equal(brownMap['agent-guardrails'].status, 'fail');
    assert.equal(brownMap['realtime-hook'].status, 'fail');
    assert.equal(brownMap['token-architecture'].status, 'pass');
    assert.equal(brownMap['primitive-inventory'].status, 'warn');
    assert.equal(brownDoctor.actionPlan.length, 4);

    // 3. Fully configured: DESIGN.md + CLAUDE.md + .claude/settings.json (--hook-stdin) + @theme inline + protected primitives
    fs.writeFileSync(
      path.join(configured, 'package.json'),
      JSON.stringify({
        name: 'configured-app',
        dependencies: { next: '15.0.0', react: '19.0.0', '@radix-ui/react-dialog': '^1.1.0' },
        devDependencies: { tailwindcss: '^4.0.0', typescript: '^5.6.0' },
      }),
      'utf8'
    );
    fs.writeFileSync(
      path.join(configured, 'DESIGN.md'),
      '# Design Contract\nPolarity: dual (light + dark)\nTokens: --primary: #2563eb; --background: #ffffff;\n',
      'utf8'
    );
    fs.writeFileSync(
      path.join(configured, 'CLAUDE.md'),
      '# Guardrails\nReuse src/components/ui primitives.\n',
      'utf8'
    );
    fs.mkdirSync(path.join(configured, '.claude'), { recursive: true });
    fs.writeFileSync(
      path.join(configured, '.claude', 'settings.json'),
      JSON.stringify({
        hooks: {
          PostToolUse: [
            {
              matcher: 'Write|Edit',
              hooks: [
                {
                  type: 'command',
                  command: 'node skills/precision-lab-ui/scripts/audit-ui.mjs --hook-stdin --ux',
                },
              ],
            },
          ],
        },
      }),
      'utf8'
    );
    fs.mkdirSync(path.join(configured, 'src', 'components', 'ui'), { recursive: true });
    fs.writeFileSync(
      path.join(configured, 'src', 'components', 'ui', 'button.tsx'),
      'export function Button() { return null; }\n',
      'utf8'
    );
    fs.mkdirSync(path.join(configured, 'src', 'app'), { recursive: true });
    fs.writeFileSync(
      path.join(configured, 'src', 'app', 'globals.css'),
      '@import "tailwindcss";\n@theme inline {\n  --color-primary: var(--primary);\n}\n:root {\n  --background: #ffffff;\n  --foreground: #09090b;\n  --primary: #2563eb;\n}\n',
      'utf8'
    );
    const cfgScan = scanProjectUi(configured);
    const cfgDoctor = diagnoseProjectUiReadiness(cfgScan);
    assert.equal(cfgDoctor.readinessScore, 100);
    assert.equal(cfgDoctor.grade, 'A');
    assert.ok(cfgDoctor.checks.every((c) => c.status === 'pass'));
    assert.deepEqual(cfgDoctor.ownedPrimitives, ['Button']);
    assert.deepEqual(cfgDoctor.actionPlan, []);
  } finally {
    fs.rmSync(greenfield, { recursive: true, force: true });
    fs.rmSync(brownfield, { recursive: true, force: true });
    fs.rmSync(configured, { recursive: true, force: true });
  }
});

test('diagnoseProjectUiReadiness: handles in-memory payloads, mixed v3/v4 drift, and Cursor/git hooks', () => {
  const payloadScan = scanProjectPayloads({
    packageJson: {
      name: 'drift-app',
      dependencies: { react: '19.0.0', tailwindcss: '^4.0.0' },
    },
    cssContent: '@import "tailwindcss";\n@tailwind utilities;\n:root { --primary: #111111; }\n',
    tailwindConfig: 'module.exports = { theme: {} };',
    tailwindConfigFile: 'tailwind.config.js',
    componentFiles: [{ path: 'src/components/ui/input.tsx', exports: ['Input'] }],
  });

  const doctor = diagnoseProjectUiReadiness(payloadScan, {
    designMdPresent: true,
    designMdContent: '# Design\nMinimal notes only.',
    cursorRulesPresent: true,
    cursorHooksContent: '{"hooks":{"afterFileEdit":[{"command":"precision-lab-audit --hook-stdin"}]}}',
    cssContent: '@import "tailwindcss";\n@tailwind utilities;\n:root { --primary: #111111; }\n',
  });

  const map = Object.fromEntries(doctor.checks.map((c) => [c.id, c]));
  assert.equal(map['design-contract'].status, 'warn');
  assert.equal(map['agent-guardrails'].status, 'pass');
  assert.equal(map['realtime-hook'].status, 'pass');
  assert.equal(map['token-architecture'].status, 'warn');
  assert.match(map['token-architecture'].summary, /Mixed Tailwind v3\/v4/);
  assert.equal(map['primitive-inventory'].status, 'pass');
  assert.deepEqual(doctor.ownedPrimitives, ['Input']);
  assert.equal(doctor.grade, 'C');
});

test('CLI: --doctor supports text, json, markdown formats and --out', () => {
  const dir = makeTempProject('doctor-cli');
  const outDir = makeTempProject('doctor-cli-out');

  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'cli-doctor-app', dependencies: { next: '15.0.0', react: '19.0.0' } }),
      'utf8'
    );
    fs.mkdirSync(path.join(dir, 'src', 'components', 'ui'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'components', 'ui', 'badge.tsx'),
      'export function Badge() { return null; }\n',
      'utf8'
    );

    // 1. text (default)
    const textOut = execFileSync(process.execPath, [CLI_PATH, dir, '--doctor'], {
      encoding: 'utf8',
    });
    assert.match(textOut, /Precision Lab UI Doctor:/);
    assert.match(textOut, /Readiness Score:/);
    assert.match(textOut, /\[FAIL\] design-contract/);
    assert.match(textOut, /Owned Primitives \(1\): Badge/);
    assert.match(textOut, /Action Plan:/);

    // 2. json
    const jsonOut = execFileSync(
      process.execPath,
      [CLI_PATH, dir, '--doctor', '--format', 'json'],
      { encoding: 'utf8' }
    );
    const parsed = JSON.parse(jsonOut);
    assert.equal(typeof parsed.readinessScore, 'number');
    assert.equal(parsed.checks.length, 5);
    assert.deepEqual(parsed.ownedPrimitives, ['Badge']);
    assert.ok(Array.isArray(parsed.actionPlan));

    // 3. markdown + --out
    const mdPath = path.join(outDir, 'doctor-report.md');
    execFileSync(
      process.execPath,
      [CLI_PATH, dir, '--doctor', '--format', 'markdown', '--out', mdPath],
      { encoding: 'utf8' }
    );
    const mdOut = fs.readFileSync(mdPath, 'utf8');
    assert.match(mdOut, /^# Precision Lab UI Doctor/m);
    assert.match(mdOut, /## Governance Checks/);
    assert.match(mdOut, /## Owned Primitives \(1\)/);
    assert.match(mdOut, /## Action Plan/);

    // 4. --help mentions --doctor
    const helpOut = execFileSync(process.execPath, [CLI_PATH, '--help'], { encoding: 'utf8' });
    assert.match(helpOut, /--doctor/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(outDir, { recursive: true, force: true });
  }
});

test('routeShell discovery inspects routes (max 30, skipping __root/api/.env/tests) and emits Page Composition & Async State Contract', () => {
  const routeFiles = [
    { path: 'src/routes/__root.tsx', content: '<div className="mx-auto max-w-full" />' },
    { path: 'src/routes/api.health.ts', content: 'export function GET() { return new Response("ok"); }' },
    { path: 'src/routes/.env.local', content: 'SECRET=123' },
    { path: 'src/routes/dashboard.test.tsx', content: '<div className="mx-auto max-w-2xl" />' },
  ];
  for (let i = 0; i < 35; i += 1) {
    routeFiles.push({
      path: `src/routes/page-${i}.tsx`,
      content:
        i < 20
          ? `<AppShell><main className="mx-auto max-w-6xl px-6">Page ${i}</main></AppShell>`
          : `<PageHeader /><main className="mx-auto max-w-7xl px-6">Page ${i}</main>`,
    });
  }

  const scan = scanProjectPayloads({
    packageJson: { name: 'route-shell-app', dependencies: { react: '19.0.0' } },
    componentFiles: [
      { path: 'src/components/layout/AppShell.tsx', content: 'export function AppShell() { return null; }' },
      { path: 'src/components/common/BadgeHelper.tsx', content: 'export function BadgeHelper() { return null; }' },
    ],
    routeFiles,
  });

  assert.equal(scan.routeShell.routeDir, 'src/routes');
  assert.equal(scan.routeShell.routeCount, 30);
  assert.equal(scan.routeShell.dominantMaxWidth, 'max-w-6xl');
  assert.ok(scan.routeShell.shellWrappers.includes('AppShell'));
  assert.ok(scan.routeShell.shellWrappers.includes('PageHeader'));
  assert.ok(!scan.routeShell.shellWrappers.includes('BadgeHelper'));

  const rules = formatAntiReinventionRules(scan, 'design-md');
  assert.match(rules, /### Page Composition & Async State Contract/);
  assert.match(rules, /`AppShell`/);
  assert.match(rules, /Page Max-Width: `max-w-6xl`/);
  assert.match(rules, /grid-cols-1/);
  assert.match(rules, /loading.*empty.*error/i);
});

test('bootstrapProjectUiGovernance: --bootstrap --dry-run, live bootstrap -> --doctor Grade A, and skip-existing without --force', () => {
  const dir = makeTempProject('bootstrap');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({
        name: 'brownfield-bootstrap-app',
        dependencies: {
          next: '15.0.0',
          react: '19.0.0',
          'lucide-react': '0.500.0',
          '@radix-ui/react-dialog': '1.0.0',
          tailwindcss: '4.1.0',
        },
      }),
      'utf8'
    );
    fs.mkdirSync(path.join(dir, 'src', 'components', 'ui'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'components', 'ui', 'button.tsx'),
      'export function Button() { return null; }\n',
      'utf8'
    );
    fs.mkdirSync(path.join(dir, 'src', 'app'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'app', 'globals.css'),
      '@import "tailwindcss";\n:root { --primary: #0F62FE; --background: #FFFFFF; }\n.dark { --background: #09090B; }\n@theme inline { --color-primary: var(--primary); }\n',
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'src', 'app', 'page.tsx'),
      'export default function HomePage() { return <main className="mx-auto max-w-5xl">Hi</main>; }\n',
      'utf8'
    );

    // Doctor before bootstrap should recommend precision-lab-scan . --bootstrap --dry-run
    const preDoctor = diagnoseProjectUiReadiness(scanProjectUi(dir));
    assert.ok(
      preDoctor.actionPlan.some((item) => item.command.includes('precision-lab-scan . --bootstrap --dry-run'))
    );

    // 1. CLI --bootstrap --dry-run creates nothing on disk
    const dryOut = execFileSync(
      process.execPath,
      [CLI_PATH, dir, '--bootstrap', '--dry-run', '--format', 'json'],
      { encoding: 'utf8' }
    );
    const dryJson = JSON.parse(dryOut);
    assert.equal(dryJson.dryRun, true);
    assert.equal(dryJson.written.length, 6);
    assert.equal(fs.existsSync(path.join(dir, 'DESIGN.md')), false);

    // 2. Live bootstrap writes all 6 files and elevates --doctor to Grade A
    const liveResult = bootstrapProjectUiGovernance(dir, { agent: 'all', dryRun: false, force: false });
    assert.equal(liveResult.written.length, 6);
    assert.equal(liveResult.skipped.length, 0);
    assert.ok(fs.existsSync(path.join(dir, 'DESIGN.md')));
    assert.ok(fs.existsSync(path.join(dir, 'AGENTS.md')));
    assert.ok(fs.existsSync(path.join(dir, 'CLAUDE.md')));
    assert.ok(fs.existsSync(path.join(dir, '.cursor', 'rules', 'precision-lab-ui.mdc')));
    assert.ok(fs.existsSync(path.join(dir, '.claude', 'settings.json')));
    assert.ok(fs.existsSync(path.join(dir, '.cursor', 'hooks.json')));

    const doctorOut = execFileSync(
      process.execPath,
      [CLI_PATH, dir, '--doctor', '--format', 'json'],
      { encoding: 'utf8' }
    );
    const postDoctor = JSON.parse(doctorOut);
    assert.equal(postDoctor.grade, 'A');
    assert.equal(postDoctor.readinessScore, 100);

    // 3. Re-running without --force skips existing files and preserves user edits
    fs.appendFileSync(path.join(dir, 'DESIGN.md'), '\n<!-- custom-note -->\n', 'utf8');
    const secondRun = bootstrapProjectUiGovernance(dir, { agent: 'all', dryRun: false, force: false });
    assert.equal(secondRun.written.length, 0);
    assert.equal(secondRun.skipped.length, 6);
    assert.ok(secondRun.files.every((f) => f.action === 'skip-existing'));
    assert.match(fs.readFileSync(path.join(dir, 'DESIGN.md'), 'utf8'), /<!-- custom-note -->/);

    // 4. --force overwrites existing files
    const forcedPlan = planProjectUiBootstrap(liveResult.scan, { designMdPresent: true }, { agent: 'claude', force: true });
    assert.equal(forcedPlan.files.find((f) => f.path === 'DESIGN.md')?.action, 'overwrite');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('extractComponentSignature: CVA multi-axis, TS interface/type *Props (max 8, strips ?, ignores comments & nested)', () => {
  const buttonSource = `
    import { cva, type VariantProps } from 'class-variance-authority';
    // cva("fake", { variants: { bogus: { a: "1" } } })
    const buttonVariants = cva("inline-flex items-center", {
      variants: {
        variant: {
          default: "bg-primary text-primary-foreground",
          destructive: "bg-destructive text-destructive-foreground",
          "soft-outline": ["border", "bg-background"],
          ghost: { base: "hover:bg-accent" },
        },
        size: {
          default: "h-9 px-4",
          sm: "h-8 px-3",
          lg: "h-10 px-8",
          icon: "h-9 w-9",
        },
      },
      defaultVariants: { variant: "default", size: "default" },
    });

    interface InternalOnlyProps {
      secretInternal?: boolean;
    }

    export interface ButtonProps
      extends React.ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof buttonVariants> {
      /** Render as child */
      asChild?: boolean;
      loading?: boolean;
      // trailing comment
      leftIcon?: React.ReactNode;
      nestedConfig?: {
        innerOnly?: boolean;
        deepFlag: string;
      };
      onConfirm?: (id: string) => void;
      badgeCount?: number;
      tooltip?: string;
      ariaLabel?: string;
      ninthPropShouldBeCapped?: boolean;
    }
  `;

  const sig = extractComponentSignature(buttonSource, 'Button', 'src/components/ui/button.tsx');
  assert.equal(sig.component, 'Button');
  assert.equal(sig.path, 'src/components/ui/button.tsx');
  assert.deepEqual(sig.variants, {
    variant: ['default', 'destructive', 'soft-outline', 'ghost'],
    size: ['default', 'sm', 'lg', 'icon'],
  });
  assert.equal(sig.props.length, 8);
  assert.deepEqual(sig.props, [
    'asChild',
    'loading',
    'leftIcon',
    'nestedConfig',
    'onConfirm',
    'badgeCount',
    'tooltip',
    'ariaLabel',
  ]);
  assert.ok(!sig.props.includes('innerOnly'));
  assert.ok(!sig.props.includes('secretInternal'));
  assert.ok(!sig.props.includes('ninthPropShouldBeCapped'));

  const typeAliasSource = `
    export type BadgeProps = React.HTMLAttributes<HTMLDivElement> & {
      /* block comment */
      readonly tone?: 'neutral' | 'accent';
      pill?: boolean;
    };
  `;
  const badgeSig = extractComponentSignature(typeAliasSource, 'Badge', 'src/components/ui/badge.tsx');
  assert.deepEqual(badgeSig.variants, {});
  assert.deepEqual(badgeSig.props, ['tone', 'pill']);
});

test('componentSignatures caps at 25, sorts deterministically, and canonicalRouteExample selects clean static route', () => {
  const componentFiles = [];
  for (let i = 30; i >= 1; i -= 1) {
    const padded = String(i).padStart(2, '0');
    componentFiles.push({
      path: `src/components/ui/comp-${padded}.tsx`,
      content: `export interface Comp${padded}Props { open?: boolean; } export function Comp${padded}() { return null; }`,
    });
  }
  // Component with neither variants nor props should be excluded
  componentFiles.push({
    path: 'src/components/ui/plain.tsx',
    content: 'export function Plain() { return <div />; }',
  });

  const routeFiles = [
    { path: 'src/routes/__root.tsx', content: '<AppShell><main className="mx-auto max-w-6xl" /></AppShell>' },
    { path: 'src/routes/_layout.tsx', content: '<AppShell><main className="mx-auto max-w-6xl" /></AppShell>' },
    { path: 'src/routes/$itemId.tsx', content: '<AppShell><main className="mx-auto max-w-6xl" /></AppShell>' },
    { path: 'src/routes/[slug].tsx', content: '<AppShell><main className="mx-auto max-w-6xl" /></AppShell>' },
    { path: 'src/routes/api.users.ts', content: 'export const GET = () => null;' },
    { path: 'src/routes/about.tsx', content: 'export default function About() { return <div>About</div>; }' },
    { path: 'src/routes/dashboard.tsx', content: '<AppShell><main className="mx-auto max-w-6xl">Dash</main></AppShell>' },
  ];

  const scan = scanProjectPayloads({
    packageJson: { name: 'sig-app', dependencies: { react: '19.0.0' } },
    componentFiles,
    routeFiles,
  });

  assert.equal(scan.componentSignatures.length, 25);
  assert.equal(scan.componentSignatures[0].component, 'Comp01');
  assert.equal(scan.componentSignatures[24].component, 'Comp25');
  assert.ok(!scan.componentSignatures.some((s) => s.component === 'Plain'));

  assert.equal(scan.routeShell.canonicalRouteExample, 'src/routes/dashboard.tsx');

  const rules = formatAntiReinventionRules(scan, 'design-md');
  assert.match(rules, /### Owned Component Variants & Props \(Do Not Invent Props\)/);
  assert.match(rules, /`Comp01` \(`src\/components\/ui\/comp-01\.tsx`\): props: open/);
  assert.match(
    rules,
    /- Canonical Route Reference: model new pages after `src\/routes\/dashboard\.tsx` to preserve layout structure and spacing\./
  );

  // Fallback when no static route uses shellWrapper or dominantMaxWidth
  const fallbackScan = scanProjectPayloads({
    packageJson: { name: 'fallback-app', dependencies: { react: '19.0.0' } },
    routeFiles: [
      { path: 'src/routes/__root.tsx', content: '<div />' },
      { path: 'src/routes/$id.tsx', content: '<div />' },
      { path: 'src/routes/zeta.tsx', content: '<div />' },
      { path: 'src/routes/alpha.tsx', content: '<div />' },
    ],
  });
  assert.equal(fallbackScan.routeShell.canonicalRouteExample, 'src/routes/alpha.tsx');

  // Null when only excluded/dynamic routes exist
  const noneScan = scanProjectPayloads({
    packageJson: { name: 'none-app', dependencies: { react: '19.0.0' } },
    routeFiles: [
      { path: 'src/routes/__root.tsx', content: '<div />' },
      { path: 'src/routes/_layout.tsx', content: '<div />' },
      { path: 'src/routes/$id.tsx', content: '<div />' },
    ],
  });
  assert.equal(noneScan.routeShell.canonicalRouteExample, null);
});

test('adversarial & CLI: .env excluded, unclosed braces/side-effects safe, >32KB capped, CLI text report & Node/Edge parity', () => {
  const dir = makeTempProject('sig-cli-adv');
  try {
    const markerFile = path.join(dir, 'pwned.txt');
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'adv-sig-app', dependencies: { react: '19.0.0', 'class-variance-authority': '0.7.0' } }),
      'utf8'
    );
    fs.mkdirSync(path.join(dir, 'src', 'components', 'ui'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'src', 'routes'), { recursive: true });

    // .env files must never be read or leaked
    fs.writeFileSync(path.join(dir, '.env'), 'SUPER_SECRET=leak_me_not\n', 'utf8');
    fs.writeFileSync(path.join(dir, 'src', 'components', 'ui', '.env.tsx'), 'export interface EnvProps { secretToken: string; }\n', 'utf8');

    // Adversarial component with unclosed braces, side effects, and >32KB tail
    const bigPadding = '/* ' + 'x'.repeat(35000) + ' */\nexport interface TailProps { shouldNotAppear?: boolean; }\n';
    fs.writeFileSync(
      path.join(dir, 'src', 'components', 'ui', 'button.tsx'),
      `
      import { cva } from 'class-variance-authority';
      (() => { require('fs').writeFileSync(${JSON.stringify(markerFile)}, 'pwned'); })();
      const buttonVariants = cva("base", {
        variants: {
          variant: { solid: "bg-primary", outline: "border" },
        }
      });
      export interface ButtonProps { loading?: boolean; }
      export function Button() { return null; }
      ${bigPadding}
      `,
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'src', 'components', 'ui', 'broken.tsx'),
      'const x = cva("a", { variants: { broken: { a: "1" /* unclosed',
      'utf8'
    );
    fs.writeFileSync(
      path.join(dir, 'src', 'routes', 'overview.tsx'),
      'export default function Overview() { return <main className="mx-auto max-w-5xl">Hi</main>; }\n',
      'utf8'
    );

    const scan = scanProjectUi(dir);
    assert.equal(fs.existsSync(markerFile), false);
    assert.equal(scan.componentSignatures.length, 1);
    assert.equal(scan.componentSignatures[0].component, 'Button');
    assert.deepEqual(scan.componentSignatures[0].variants, { variant: ['solid', 'outline'] });
    assert.deepEqual(scan.componentSignatures[0].props, ['loading']);
    assert.equal(scan.routeShell.canonicalRouteExample, 'src/routes/overview.tsx');

    // CLI text report includes Component Signatures and Canonical Route
    const textOut = execFileSync(process.execPath, [CLI_PATH, dir], { encoding: 'utf8' });
    assert.match(textOut, /Component Signatures \(1\): Button/);
    assert.match(textOut, /Canonical Route: src\/routes\/overview\.tsx/);
    assert.ok(!textOut.includes('SUPER_SECRET'));
    assert.ok(!textOut.includes('secretToken'));

    // Node vs Edge 1-to-1 parity check
    const payloadInput = {
      packageJson: { name: 'parity-app', dependencies: { react: '19.0.0', 'class-variance-authority': '0.7.0' } },
      componentFiles: [
        {
          path: 'src/components/ui/button.tsx',
          content: `
            const buttonVariants = cva("base", { variants: { variant: { primary: "a", ghost: "b" }, size: { sm: "s", lg: "l" } } });
            export interface ButtonProps { asChild?: boolean; loading?: boolean; }
            export function Button() { return null; }
          `,
        },
        { path: 'src/components/ui/.env.local', content: 'SECRET=1' },
      ],
      routeFiles: [
        { path: 'src/routes/__root.tsx', content: '<div />' },
        { path: 'src/routes/$id.tsx', content: '<main className="mx-auto max-w-6xl" />' },
        { path: 'src/routes/settings.tsx', content: '<main className="mx-auto max-w-6xl">Settings</main>' },
      ],
    };
    const nodeScan = scanProjectPayloads(payloadInput);
    const edgeScan = edgeScanProjectPayloads(payloadInput);
    assert.deepEqual(edgeScan.componentSignatures, nodeScan.componentSignatures);
    assert.deepEqual(edgeScan.routeShell, nodeScan.routeShell);
    assert.deepEqual(
      edgeExtractComponentSignature(payloadInput.componentFiles[0].content, 'Button', 'src/components/ui/button.tsx'),
      extractComponentSignature(payloadInput.componentFiles[0].content, 'Button', 'src/components/ui/button.tsx')
    );
    const nodeRules = formatAntiReinventionRules(nodeScan, 'design-md');
    const edgeRules = edgeFormatAntiReinventionRules(edgeScan, 'design-md');
    assert.match(nodeRules, /### Owned Component Variants & Props \(Do Not Invent Props\)/);
    assert.match(edgeRules, /### Owned Component Variants & Props \(Do Not Invent Props\)/);
    assert.match(edgeRules, /variant=\[primary\|ghost\], size=\[sm\|lg\] \| props: asChild, loading/);
    assert.match(edgeRules, /Canonical Route Reference: model new pages after `src\/routes\/settings\.tsx`/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('bootstrapProjectUiGovernance & planProjectUiBootstrap wire @precision-lab into components.json non-destructively', () => {
  const dir = makeTempProject('bootstrap-registry');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'registry-wire-app', dependencies: { react: '19.0.0', tailwindcss: '4.1.0' } }),
      'utf8'
    );
    const initialComponentsJson = {
      $schema: 'https://ui.shadcn.com/schema.json',
      style: 'new-york',
      rsc: true,
      tsx: true,
      tailwind: { config: '', css: 'src/app/globals.css', baseColor: 'zinc', cssVariables: true },
      aliases: { components: '@/components', utils: '@/lib/utils', ui: '@/components/ui' },
      registries: {
        '@acme': 'https://acme.example.com/r/{name}.json',
      },
    };
    fs.writeFileSync(
      path.join(dir, 'components.json'),
      `${JSON.stringify(initialComponentsJson, null, 2)}\n`,
      'utf8'
    );

    // 1. Dry-run plans would-update-json without modifying components.json on disk
    const dryPlan = bootstrapProjectUiGovernance(dir, { agent: 'claude', dryRun: true, force: false });
    const dryCjStep = dryPlan.files.find((f) => f.path === 'components.json');
    assert.equal(dryCjStep?.action, 'would-update-json');
    assert.equal(dryCjStep?.kind, 'registry-config');
    const diskBefore = JSON.parse(fs.readFileSync(path.join(dir, 'components.json'), 'utf8'));
    assert.equal('@precision-lab' in diskBefore.registries, false);

    // 2. Live CLI --bootstrap updates components.json while preserving all existing keys & @acme
    const cliOut = execFileSync(
      process.execPath,
      [CLI_PATH, dir, '--bootstrap', '--agent', 'claude', '--format', 'json'],
      { encoding: 'utf8' }
    );
    const cliJson = JSON.parse(cliOut);
    assert.equal(cliJson.files.find((f) => f.path === 'components.json')?.action, 'update-json');
    const diskAfter = JSON.parse(fs.readFileSync(path.join(dir, 'components.json'), 'utf8'));
    assert.equal(diskAfter.style, 'new-york');
    assert.deepEqual(diskAfter.aliases, initialComponentsJson.aliases);
    assert.equal(diskAfter.registries['@acme'], 'https://acme.example.com/r/{name}.json');
    assert.equal(
      diskAfter.registries['@precision-lab'],
      'https://precision-lab-ui.manhquydev.workers.dev/r/{name}.json'
    );

    // 3. Custom @precision-lab value is preserved when force: false, overwritten only with force: true
    diskAfter.registries['@precision-lab'] = 'https://custom.internal/r/{name}.json';
    fs.writeFileSync(path.join(dir, 'components.json'), `${JSON.stringify(diskAfter, null, 2)}\n`, 'utf8');

    const secondRun = bootstrapProjectUiGovernance(dir, { agent: 'claude', dryRun: false, force: false });
    assert.equal(secondRun.files.find((f) => f.path === 'components.json')?.action, 'skip-existing');
    const diskPreserved = JSON.parse(fs.readFileSync(path.join(dir, 'components.json'), 'utf8'));
    assert.equal(diskPreserved.registries['@precision-lab'], 'https://custom.internal/r/{name}.json');

    const forcedRun = bootstrapProjectUiGovernance(dir, { agent: 'claude', dryRun: false, force: true });
    assert.equal(forcedRun.files.find((f) => f.path === 'components.json')?.action, 'update-json');
    const diskForced = JSON.parse(fs.readFileSync(path.join(dir, 'components.json'), 'utf8'));
    assert.equal(
      diskForced.registries['@precision-lab'],
      'https://precision-lab-ui.manhquydev.workers.dev/r/{name}.json'
    );

    // 4. Pure planner works with in-memory doctorContext.rawComponentsJson and scanResult.componentsJson.present
    const inMemoryPlan = planProjectUiBootstrap(
      { componentsJson: { present: true, style: 'default', registries: { '@other': 'https://o.test/{name}.json' } } },
      { rawComponentsJson: { style: 'default', registries: { '@other': 'https://o.test/{name}.json' } } },
      { agent: 'agents', dryRun: true }
    );
    const plannedCj = inMemoryPlan.files.find((f) => f.path === 'components.json');
    assert.equal(plannedCj?.action, 'would-update-json');
    const parsedContent = JSON.parse(plannedCj.content);
    assert.equal(parsedContent.registries['@other'], 'https://o.test/{name}.json');
    assert.equal(
      parsedContent.registries['@precision-lab'],
      'https://precision-lab-ui.manhquydev.workers.dev/r/{name}.json'
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
