import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUPPORTED_FRAMEWORKS, adaptPatternForFramework } from '../skills/precision-lab-ui/scripts/framework-adapters.mjs';
import { PAGE_BLOCKS, adaptPageBlockForFramework } from '../skills/precision-lab-ui/scripts/page-blocks.mjs';
import { auditContent } from '../skills/precision-lab-ui/scripts/audit-ui.mjs';
import { collectUxHeuristics } from '../skills/precision-lab-ui/scripts/ux-heuristics.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const EXT_BY_FRAMEWORK = {
  react: '.tsx',
  vue: '.vue',
  svelte: '.svelte',
  'web-components': '.ts',
};

const EXPECTED_BLOCKS = {
  'block-ai-chat-studio': {
    category: 'ai-agent',
    deps: ['responsive-app-shell', 'ai-agent-surface', 'ai-approval-and-diff-review', 'ai-prompt-composer'],
  },
  'block-saas-landing': {
    category: 'editorial-ops',
    deps: ['navigation-chrome', 'cinematic-wordmark', 'adaptive-bento-grid', 'pricing-and-booking-trust', 'footer-architectures'],
  },
  'block-admin-ops-console': {
    category: 'editorial-ops',
    deps: ['responsive-app-shell', 'kpi-and-sparkline-telemetry', 'faceted-filter-and-wizard', 'admin-data-table', 'admin-surface-patterns'],
  },
  'block-settings-and-billing': {
    category: 'controls',
    deps: ['responsive-app-shell', 'auth-and-settings-flow', 'billing-and-quota-plans', 'form-validation-kit', 'feedback-primitives'],
  },
  'block-ops-triage-workbench': {
    category: 'editorial-ops',
    deps: ['responsive-app-shell', 'split-pane-triage-inspector', 'accessible-combobox', 'feedback-primitives'],
  },
  'block-async-analytics-workbench': {
    category: 'editorial-ops',
    deps: ['async-lifecycle-data-view', 'kpi-and-sparkline-telemetry', 'responsive-app-shell'],
  },
  'block-booking-and-onboarding-flow': {
    category: 'controls',
    deps: ['progressive-booking-and-form-flow', 'pricing-and-booking-trust', 'form-validation-kit'],
  },
  'block-product-analytics-and-kanban': {
    category: 'editorial-ops',
    deps: ['accessible-chart-and-telemetry', 'accessible-kanban-and-board', 'responsive-app-shell'],
  },
};

test('PAGE_BLOCKS defines all 8 registry:block entries with expected categories, dependencies, and layout prompts', () => {
  assert.equal(PAGE_BLOCKS.length, 8);
  for (const block of PAGE_BLOCKS) {
    const spec = EXPECTED_BLOCKS[block.slug];
    assert.ok(spec, `Unexpected block slug: ${block.slug}`);
    assert.equal(block.type, 'registry:block');
    assert.equal(block.category, spec.category);
    assert.deepEqual(block.registryDependencies, spec.deps);
    assert.ok(Array.isArray(block.tags) && block.tags.length > 0);
    assert.ok(Array.isArray(block.aesthetics) && block.aesthetics.length > 0);
    assert.match(block.agentPrompt, /<main id="main-content">/);
    assert.match(block.agentPrompt, /overflow-x-clip/);
    assert.match(block.agentPrompt, /min-w-0/);
    assert.match(block.agentPrompt, /375px/);
  }
});

test('all 32 page block variants (8 blocks x 4 frameworks) pass auditContent and collectUxHeuristics with 0 errors and 0 warnings', () => {
  let count = 0;
  for (const block of PAGE_BLOCKS) {
    for (const fw of SUPPORTED_FRAMEWORKS) {
      const adapted = adaptPageBlockForFramework(block.slug, fw);
      assert.equal(adapted.slug, block.slug);
      assert.equal(adapted.framework, fw);
      assert.equal(adapted.type, 'registry:block');
      assert.match(adapted.starterCode, /<main id="main-content"/);

      const filename = `${block.slug}${EXT_BY_FRAMEWORK[fw]}`;
      const audit = auditContent(adapted.starterCode, filename);
      assert.equal(audit.errors, 0, `Static errors for ${block.slug} (${fw}): ${JSON.stringify(audit.findings)}`);
      assert.equal(audit.warnings, 0, `Static warnings for ${block.slug} (${fw}): ${JSON.stringify(audit.findings)}`);

      const uxFindings = collectUxHeuristics(filename, adapted.starterCode);
      assert.equal(uxFindings.length, 0, `UX findings for ${block.slug} (${fw}): ${JSON.stringify(uxFindings)}`);
      count += 1;
    }
  }
  assert.equal(count, 32);
});

test('all 28 new recipe variants (7 recipes x 4 frameworks) pass auditContent and collectUxHeuristics with 0 errors and 0 warnings', () => {
  const newRecipes = ['ai-prompt-composer', 'billing-and-quota-plans', 'split-pane-triage-inspector', 'async-lifecycle-data-view', 'progressive-booking-and-form-flow', 'accessible-chart-and-telemetry', 'accessible-kanban-and-board'];
  let count = 0;
  for (const slug of newRecipes) {
    for (const fw of SUPPORTED_FRAMEWORKS) {
      const adapted = adaptPatternForFramework({ slug }, fw);
      assert.equal(adapted.framework, fw);
      assert.ok(adapted.starterCode.length > 150);

      const filename = `${slug}${EXT_BY_FRAMEWORK[fw]}`;
      const audit = auditContent(adapted.starterCode, filename);
      assert.equal(audit.errors, 0, `Static errors for ${slug} (${fw}): ${JSON.stringify(audit.findings)}`);
      assert.equal(audit.warnings, 0, `Static warnings for ${slug} (${fw}): ${JSON.stringify(audit.findings)}`);

      const uxFindings = collectUxHeuristics(filename, adapted.starterCode);
      assert.equal(uxFindings.length, 0, `UX findings for ${slug} (${fw}): ${JSON.stringify(uxFindings)}`);
      count += 1;
    }
  }
  assert.equal(count, 28);
});

test('new recipe source files satisfy key interaction and zero-jargon contracts', () => {
  const composerPath = path.join(REPO_ROOT, 'skills/precision-lab-ui/assets/recipes/ai-prompt-composer.tsx');
  const composerSrc = fs.readFileSync(composerPath, 'utf8');
  assert.match(composerSrc, /!e\.nativeEvent\.isComposing && e\.keyCode !== 229/);
  assert.match(composerSrc, /role="progressbar"/);
  assert.match(composerSrc, /min-h-11 min-w-11 touch-manipulation/);
  assert.equal(/\b(workflow|trigger|webhook|cron)\b/i.test(composerSrc), false);
  assert.equal(/\{\{\s*[a-zA-Z0-9_.]+\s*\}\}/.test(composerSrc), false);

  const billingPath = path.join(REPO_ROOT, 'skills/precision-lab-ui/assets/recipes/billing-and-quota-plans.tsx');
  const billingSrc = fs.readFileSync(billingPath, 'utf8');
  assert.match(billingSrc, /role="meter"/);
  assert.match(billingSrc, /<dialog[\s\S]*closedby="any"/);
  assert.match(billingSrc, /overscroll-contain/);
  assert.match(billingSrc, /<div className="overflow-x-auto">/);

  const triagePath = path.join(REPO_ROOT, 'skills/precision-lab-ui/assets/recipes/split-pane-triage-inspector.tsx');
  const triageSrc = fs.readFileSync(triagePath, 'utf8');
  assert.match(triageSrc, /!e\.nativeEvent\.isComposing && e\.keyCode !== 229/);
  assert.match(triageSrc, /tabular-nums/);
  assert.match(triageSrc, /min-h-11/);
  assert.match(triageSrc, /<dialog[\s\S]*closedby="any"/);
  assert.match(triageSrc, /overscroll-contain/);
  assert.equal(/\b(workflow|trigger|webhook|cron)\b/i.test(triageSrc), false);
});
