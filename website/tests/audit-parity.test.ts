import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  applySafeUiFixes as webApplySafeUiFixes,
  auditContent as webAuditContent,
  auditFileContent as webAuditFileContent,
  auditUxBatchFiles as webAuditUxBatchFiles,
  auditUxSurfaceContent as webAuditUxSurfaceContent,
  collectCrossRouteDrift as webCollectCrossRouteDrift,
  collectUxHeuristics as webCollectUxHeuristics,
  computeSlopStack as webComputeSlopStack,
  extractOpeningTags as webExtractOpeningTags,
  generateAgentHookConfig as webGenerateAgentHookConfig,
  migrateToSemanticTokens as webMigrateToSemanticTokens,
  parseDesignContract as webParseDesignContract,
  RULE_SEVERITY as WEB_RULE_SEVERITY,
  SAFE_FIX_RULES as WEB_SAFE_FIX_RULES,
} from '../src/lib/audit-engine';
import { getAuditCopy, getRemediationHint } from '../src/components/audit/audit-copy';
import { SUPPORTED_LOCALES } from '../src/lib/i18n';
import {
  applySafeUiFixes as cliApplySafeUiFixes,
  auditContent as cliAuditContent,
  auditFileContent as cliAuditFileContent,
  collectFiles as cliCollectFiles,
  extractOpeningTags as cliExtractOpeningTags,
  generateAgentHookConfig as cliGenerateAgentHookConfig,
  migrateToSemanticTokens as cliMigrateToSemanticTokens,
  RULE_SEVERITY as CLI_RULE_SEVERITY,
  SAFE_FIX_RULES as CLI_SAFE_FIX_RULES,
} from '../../skills/precision-lab-ui/scripts/audit-ui.mjs';
import {
  collectCrossRouteDrift as cliCollectCrossRouteDrift,
  collectUxHeuristics as cliCollectUxHeuristics,
  computeSlopStack as cliComputeSlopStack,
  parseDesignContract as cliParseDesignContract,
} from '../../skills/precision-lab-ui/scripts/ux-heuristics.mjs';
import { callTool } from '../../mcp/tools.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES_ROOT = path.resolve(__dirname, '../../tests/fixtures');

function readFixtureFiles(category: 'clean' | 'flawed') {
  const dir = path.join(FIXTURES_ROOT, category);
  return fs
    .readdirSync(dir)
    .sort()
    .map((filename) => {
      const fullPath = path.join(dir, filename);
      return {
        filename,
        code: fs.readFileSync(fullPath, 'utf8'),
      };
    });
}

describe('audit-engine 1-to-1 parity with skills/precision-lab-ui/scripts/audit-ui.mjs', () => {
  it('matches RULE_SEVERITY across all 20 shared static rules including v5.0.0 and wave9 rules', () => {
    expect(Object.keys(WEB_RULE_SEVERITY)).toHaveLength(20);
    expect(WEB_RULE_SEVERITY['oklch-apca-palette-contrast']).toBe('warn');
    expect(WEB_RULE_SEVERITY['theme-inline-var']).toBe('warn');
    expect(WEB_RULE_SEVERITY['img-alt-required']).toBe('error');
    expect(WEB_RULE_SEVERITY['focus-visible-ring']).toBe('warn');
    for (const [rule, severity] of Object.entries(CLI_RULE_SEVERITY)) {
      expect(WEB_RULE_SEVERITY[rule as keyof typeof WEB_RULE_SEVERITY]).toBe(severity);
    }
  });

  it('audits native JS module extensions consistently', () => {
    for (const filename of ['hero.mjs', 'hero.cjs']) {
      const content = 'requestAnimationFrame(step);';
      const findings = webAuditFileContent(filename, content);
      expect(findings).toEqual(cliAuditFileContent(filename, content));
      expect(findings.map(({ rule }) => rule)).toEqual(['reduced-motion-guard']);
    }
  });

  it('produces identical findings on all clean fixtures', () => {
    const cleanFixtures = readFixtureFiles('clean');
    expect(cleanFixtures.length).toBeGreaterThan(0);

    for (const fixture of cleanFixtures) {
      const webRes = webAuditContent(fixture.code, fixture.filename);
      const cliRes = cliAuditContent(fixture.code, fixture.filename);
      expect({
        file: webRes.file,
        errors: webRes.errors,
        warnings: webRes.warnings,
        passed: webRes.passed,
        findings: webRes.findings,
      }).toEqual(cliRes);
      expect(webRes.passed).toBe(true);
      expect(webRes.strictPassed).toBe(true);
    }
  });

  it('produces identical findings on all flawed fixtures', () => {
    const flawedFixtures = readFixtureFiles('flawed');
    expect(flawedFixtures.length).toBeGreaterThan(0);

    for (const fixture of flawedFixtures) {
      const webRes = webAuditContent(fixture.code, fixture.filename);
      const cliRes = cliAuditContent(fixture.code, fixture.filename);
      expect({
        file: webRes.file,
        errors: webRes.errors,
        warnings: webRes.warnings,
        passed: webRes.passed,
        findings: webRes.findings,
      }).toEqual(cliRes);
      expect(webRes.strictPassed).toBe(false);
    }
  });

  it('matches on multi-line JSX edge cases with arrow functions and comparison operators', () => {
    const edgeCaseTsx = `
import React from 'react';

export function EdgeCasePanel({ count }: { count: number }) {
  return (
    <section>
      {/* <button className="h-8 w-8">Ignored comment</button> */}
      <button
        type="button"
        disabled={count > 5}
        onClick={() => console.log(count > 0 ? 'ok' : 'no')}
        className="h-8 w-8 rounded"
      >
        Action
      </button>
      <input
        type="text"
        aria-label="Filter"
        onChange={(e) => e.target.value.length > 0}
        className="text-sm border px-2 py-1"
      />
      <textarea
        rows={3}
        className="text-base md:text-sm border p-2"
      />
      <table
        data-kind={count > 0 ? 'active' : 'empty'}
        className="w-full bg-gradient-to-r from-blue-500 to-emerald-500"
      >
        <tbody>
          <tr><td>Cell</td></tr>
        </tbody>
      </table>
    </section>
  );
}
`;

    expect(webExtractOpeningTags(edgeCaseTsx)).toEqual(cliExtractOpeningTags(edgeCaseTsx));
    expect(webAuditFileContent('edge-case.tsx', edgeCaseTsx)).toEqual(
      cliAuditFileContent('edge-case.tsx', edgeCaseTsx)
    );
    const webEdge = webAuditContent(edgeCaseTsx, 'edge-case.tsx');
    const cliEdge = cliAuditContent(edgeCaseTsx, 'edge-case.tsx');
    expect({
      file: webEdge.file,
      errors: webEdge.errors,
      warnings: webEdge.warnings,
      passed: webEdge.passed,
      findings: webEdge.findings,
    }).toEqual(cliEdge);
  });

  it('matches 1-to-1 across all 5 v3 UX & layout rules (IME, color-scheme, overflow, content-visibility, touch-action)', () => {
    const v3Cases: Array<{ filename: string; expectedRule: string; code: string }> = [
      {
        filename: 'ime-bad.tsx',
        expectedRule: 'ime-safe-enter-submit',
        code: `<input type="text" className="text-base md:text-sm" onKeyDown={(e) => { if (e.key === 'Enter') submit(); }} />`,
      },
      {
        filename: 'color-scheme-bad.tsx',
        expectedRule: 'color-scheme-meta-sync',
        code: `export function toggle() { localStorage.setItem('theme', 'dark'); document.documentElement.classList.toggle('dark'); }`,
      },
      {
        filename: 'overflow-bad.tsx',
        expectedRule: 'overflow-risk-layout',
        code: `<pre className="font-mono text-xs">long_unbroken_token</pre>`,
      },
      {
        filename: 'content-vis-bad.css',
        expectedRule: 'content-visibility-trap',
        code: `.section-defer { content-visibility: auto; }`,
      },
      {
        filename: 'touch-action-bad.css',
        expectedRule: 'missing-touch-action',
        code: `:root { --bg: #09090b; }\nbutton, a { cursor: pointer; }`,
      },
    ];

    for (const testCase of v3Cases) {
      const webRes = webAuditContent(testCase.code, testCase.filename);
      const cliRes = cliAuditContent(testCase.code, testCase.filename);
      expect({
        file: webRes.file,
        errors: webRes.errors,
        warnings: webRes.warnings,
        passed: webRes.passed,
        findings: webRes.findings,
      }).toEqual(cliRes);
      expect(webRes.findings.some((f) => f.rule === testCase.expectedRule)).toBe(true);
    }

    // Verify clean/guarded counterparts pass 1-to-1
    const guardedIme = `<input type="text" className="text-base md:text-sm" onKeyDown={(e) => { if (e.key === 'Enter') { if (e.nativeEvent.isComposing || e.keyCode === 229) return; submit(); } }} />`;
    expect(webAuditFileContent('ime-clean.tsx', guardedIme)).toEqual(
      cliAuditFileContent('ime-clean.tsx', guardedIme)
    );
    expect(webAuditContent(guardedIme, 'ime-clean.tsx').findings).toHaveLength(0);
  });

  it('matches 1-to-1 across all 3 v5.0.0 static rules (theme-inline-var, img-alt-required, focus-visible-ring)', () => {
    const v5Cases: Array<{ filename: string; expectedRule: string; code: string }> = [
      {
        filename: 'theme-inline-bad.css',
        expectedRule: 'theme-inline-var',
        code: `@theme {\n  --color-canvas: var(--surface-canvas);\n}`,
      },
      {
        filename: 'img-alt-bad.tsx',
        expectedRule: 'img-alt-required',
        code: `export function Avatar() { return <img src="/avatar.png" className="h-10 w-10" />; }`,
      },
      {
        filename: 'focus-ring-bad.tsx',
        expectedRule: 'focus-visible-ring',
        code: `export function Btn() { return <button type="button" className="min-h-11 outline-none">Save</button>; }`,
      },
    ];

    for (const testCase of v5Cases) {
      const webRes = webAuditContent(testCase.code, testCase.filename);
      const cliRes = cliAuditContent(testCase.code, testCase.filename);
      expect({
        file: webRes.file,
        errors: webRes.errors,
        warnings: webRes.warnings,
        passed: webRes.passed,
        findings: webRes.findings,
      }).toEqual(cliRes);
      expect(webRes.findings.some((f) => f.rule === testCase.expectedRule)).toBe(true);
    }
  });
});

describe('auditUxSurfaceContent 1-to-1 parity with mcp/tools.mjs audit_ux_surface', () => {
  it('passes clean Vue 3 SFC, Svelte 5, and Web Component sources with uxScore === 100', async () => {
    const cleanMultiFrameworkCases = [
      {
        filename: 'Component.vue',
        code: `<script setup lang="ts">\nconst title = 'Precision Lab';\n</script>\n<template>\n  <section class="p-4">\n    <h1>` + '{' + `{ title }` + '}' + `</h1>\n    <button type="button" class="min-h-11 min-w-11 touch-manipulation">Save</button>\n  </section>\n</template>\n`,
      },
      {
        filename: 'Component.svelte',
        code: `<script lang="ts">\n  let count = $state(0);\n</script>\n<button type="button" class="min-h-11 min-w-11 touch-manipulation" onclick={() => (count += 1)}>\n  Count: {count}\n</button>\n`,
      },
      {
        filename: 'element.ts',
        code: `export class PrecisionBadge extends HTMLElement {\n  connectedCallback() {\n    this.innerHTML = '<button type="button" class="min-h-11 min-w-11 touch-manipulation">Ready</button>';\n  }\n}\n`,
      },
    ];

    for (const testCase of cleanMultiFrameworkCases) {
      const webRes = webAuditUxSurfaceContent(testCase.code, testCase.filename, true);
      const mcpRes = await callTool('audit_ux_surface', {
        content: testCase.code,
        filename: testCase.filename,
        strict: true,
      });
      const mcpData = mcpRes.structuredContent;

      expect(webRes.findings).toHaveLength(0);
      expect(webRes.uxScore).toBe(100);
      expect(webRes.uxScore).toBe(mcpData.uxScore);
      expect(webRes.errors).toBe(mcpData.errors);
      expect(webRes.warnings).toBe(mcpData.warnings);
      expect(webRes.effectivePassed).toBe(mcpData.passed);
      expect(webRes.suggestedPatches).toEqual(mcpData.suggestedPatches);
    }
  });

  it('matches 1-to-1 across all 5 deep UX heuristics (uxScore, errors, warnings, rule IDs, suggestedPatches)', async () => {
    const deepUxCases = [
      {
        filename: 'raf-bad.tsx',
        expectedRule: 'raf-lifecycle-guard',
        code: `export function Pulse() {\n  requestAnimationFrame(() => {});\n  return <div className="p-2">Pulse</div>;\n}\n`,
      },
      {
        filename: 'dialog-bad.tsx',
        expectedRule: 'dialog-dismiss-guard',
        code: `export function ConfirmDialog() {\n  return <dialog open className="p-4">Confirm</dialog>;\n}\n`,
      },
      {
        filename: 'icon-btn-bad.tsx',
        expectedRule: 'icon-button-aria-label',
        code: `export function CloseBtn() {\n  return <button type="button" className="min-h-11 min-w-11"><svg viewBox="0 0 24 24" /></button>;\n}\n`,
      },
      {
        filename: 'flex-overflow-bad.tsx',
        expectedRule: 'flex-overflow-risk',
        code: `export function CodeRow() {\n  return <div className="flex items-center gap-2"><pre className="overflow-x-auto">token</pre></div>;\n}\n`,
      },
      {
        filename: 'sticky-bad.tsx',
        expectedRule: 'sticky-ancestor-overflow',
        code: `export function Shell() {\n  return <main className="overflow-hidden"><aside className="sticky top-0">Nav</aside></main>;\n}\n`,
      },
    ];

    for (const testCase of deepUxCases) {
      for (const strict of [true, false]) {
        const webRes = webAuditUxSurfaceContent(testCase.code, testCase.filename, strict);
        const mcpRes = await callTool('audit_ux_surface', {
          content: testCase.code,
          filename: testCase.filename,
          strict,
        });
        const mcpData = mcpRes.structuredContent;

        expect(webRes.findings.some((f) => f.rule === testCase.expectedRule)).toBe(true);
        expect(webRes.uxScore).toBe(mcpData.uxScore);
        expect(webRes.errors).toBe(mcpData.errors);
        expect(webRes.warnings).toBe(mcpData.warnings);
        expect(webRes.effectivePassed).toBe(mcpData.passed);
        expect(webRes.findings.map((f) => f.rule)).toEqual(
          mcpData.findings.map((f: { rule: string }) => f.rule)
        );
        expect(webRes.suggestedPatches).toEqual(mcpData.suggestedPatches);
        expect(webRes.repairPrompt).toBe(mcpData.repairPrompt);
      }
    }
  });

  it('matches 1-to-1 across the 4 anti-AI-slop heuristics and buildAiRepairPrompt', async () => {
    const slopCases = [
      {
        filename: 'icon-lucide-bad.tsx',
        expectedRule: 'icon-button-aria-label',
        code: `export function CloseModal({ onClose }: { onClose: () => void }) {\n  return <button type="button" onClick={onClose} className="min-h-11 min-w-11"><X strokeWidth={1.75} className="h-4 w-4" /></button>;\n}\n`,
      },
      {
        filename: 'non-semantic-click.tsx',
        expectedRule: 'non-semantic-click-handler',
        code: `export function PlanCard({ selectPlan }: { selectPlan: () => void }) {\n  return <div onClick={selectPlan} className="p-4">Pro Plan</div>;\n}\n`,
      },
      {
        filename: 'unlabeled-input.tsx',
        expectedRule: 'unlabeled-form-control',
        code: `export function EmailField() {\n  return <input type="email" placeholder="Work email" className="min-h-11 text-base md:text-sm" />;\n}\n`,
      },
      {
        filename: 'mobile-blur.tsx',
        expectedRule: 'unguarded-mobile-backdrop-blur',
        code: `export function GlassBar() {\n  return <header className="backdrop-blur-xl p-4">Header</header>;\n}\n`,
      },
    ];

    for (const testCase of slopCases) {
      const webRes = webAuditUxSurfaceContent(testCase.code, testCase.filename, true, 'claude');
      const mcpRes = await callTool('audit_ux_surface', {
        content: testCase.code,
        filename: testCase.filename,
        strict: true,
        targetAgent: 'claude',
      });
      const mcpData = mcpRes.structuredContent;

      expect(webRes.findings.some((f) => f.rule === testCase.expectedRule)).toBe(true);
      expect(webRes.uxScore).toBe(mcpData.uxScore);
      expect(webRes.findings.map((f) => f.rule)).toEqual(
        mcpData.findings.map((f: { rule: string }) => f.rule)
      );
      expect(webRes.repairPrompt).toContain('[Claude Code');
      expect(webRes.repairPrompt).toContain(`${testCase.filename}:`);
      expect(webRes.repairPrompt).toContain(testCase.expectedRule);
      expect(webRes.repairPrompt).toBe(mcpData.repairPrompt);
    }

    // Exclusion / brace-preservation checks
    const cleanExclusionCode = [
      'export function SafeControls({ onClose, label }: { onClose: () => void; label: string }) {',
      '  return (',
      '    <div onClick={(e) => e.stopPropagation()} className="fixed inset-0 md:backdrop-blur-md">',
      '      <button type="button" onClick={onClose} className="min-h-11 min-w-11">',
      '        <X strokeWidth={1.75} className="h-4 w-4" />',
      '        <span>{label}</span>',
      '      </button>',
      '      <label className="block">',
      '        <span>Email</span>',
      '        <input type="email" className="min-h-11 text-base md:text-sm" />',
      '      </label>',
      '      <input type="hidden" value="csrf" />',
      '    </div>',
      '  );',
      '}',
    ].join('\n');
    const cleanRes = webAuditUxSurfaceContent(cleanExclusionCode, 'SafeControls.tsx', true);
    expect(cleanRes.findings).toHaveLength(0);
    expect(cleanRes.repairPrompt).toBe('');
  });

  it('reports 0 errors and 0 anti-AI-slop false positives across website/src and recipes', () => {
    const repoRoot = path.resolve(__dirname, '../..');
    const webFiles = cliCollectFiles(path.join(repoRoot, 'website/src'));
    const recipeFiles = cliCollectFiles(
      path.join(repoRoot, 'skills/precision-lab-ui/assets/recipes')
    );

    const antiSlopRules = new Set([
      'icon-button-aria-label',
      'non-semantic-click-handler',
      'unguarded-mobile-backdrop-blur',
    ]);

    for (const file of webFiles) {
      const rel = path.relative(repoRoot, file);
      const code = fs.readFileSync(file, 'utf8');
      const res = webAuditUxSurfaceContent(code, rel, true);
      expect(res.errors, `Expected 0 errors in ${rel}`).toBe(0);
      const slopFindings = res.findings.filter(
        (f) => antiSlopRules.has(f.rule) || f.rule === 'unlabeled-form-control'
      );
      expect(slopFindings, `Expected 0 anti-AI-slop findings in ${rel}`).toEqual([]);
    }

    for (const file of recipeFiles) {
      const rel = path.relative(repoRoot, file);
      const code = fs.readFileSync(file, 'utf8');
      const res = webAuditUxSurfaceContent(code, rel, true);
      expect(res.errors, `Expected 0 errors in ${rel}`).toBe(0);
      const slopFindings = res.findings.filter((f) => antiSlopRules.has(f.rule));
      expect(slopFindings, `Expected 0 anti-AI-slop findings in ${rel}`).toEqual([]);
    }
  });

  it('aggregates multi-file batches via auditUxBatchFiles and preserves 6-locale audit-copy parity', () => {
    const batch = webAuditUxBatchFiles(
      [
        {
          filename: 'CheckoutModal.tsx',
          code: 'export function CheckoutModal() { return <div onClick={() => {}}><button><svg /></button></div>; }\n',
        },
        {
          filename: 'globals.css',
          code: '.shell { min-height: 100vh; }\n',
        },
      ],
      true,
      'claude'
    );

    expect(batch.scannedFiles).toBe(2);
    expect(batch.file).toBe('2 files');
    expect(batch.files).toHaveLength(2);
    expect(batch.errors).toBe(1);
    expect(batch.warnings).toBe(2);
    expect(batch.uxScore).toBe(Math.max(0, 100 - 1 * 15 - 2 * 5));
    expect(batch.passed).toBe(false);
    expect(batch.strictPassed).toBe(false);
    expect(batch.effectivePassed).toBe(false);
    expect(batch.findings.some((f) => f.file === 'CheckoutModal.tsx')).toBe(true);
    expect(batch.findings.some((f) => f.file === 'globals.css')).toBe(true);
    expect(batch.repairPrompt).toContain('CheckoutModal.tsx:');
    expect(batch.repairPrompt).toContain('globals.css:');

    const enCopy = getAuditCopy('en');
    const enKeys = Object.keys(enCopy).sort();
    expect(SUPPORTED_LOCALES).toHaveLength(6);
    for (const locale of SUPPORTED_LOCALES) {
      const locCopy = getAuditCopy(locale);
      expect(Object.keys(locCopy).sort()).toEqual(enKeys);
      for (const [key, val] of Object.entries(locCopy)) {
        expect(val.trim().length, `Empty copy for ${locale}.${key}`).toBeGreaterThan(0);
        expect(val, `Template leak in ${locale}.${key}`).not.toMatch(/\{\{.*?\}\}/);
      }
      for (const rule of [
        'implicit-button-type',
        'dead-interactive-link',
        'z-index-arms-race',
        'unsized-img-cls',
      ] as const) {
        const hint = getRemediationHint(locale, rule);
        expect(hint.trim().length, `Missing remediation hint for ${locale}.${rule}`).toBeGreaterThan(0);
      }
    }
  });

  it('matches 1-to-1 across the 4 new real-world anti-slop heuristics (12 total)', async () => {
    const v7Cases = [
      {
        filename: 'btn-implicit.tsx',
        expectedRule: 'implicit-button-type',
        code: `export function SaveBtn({ onSave }: { onSave: () => void }) {\n  return <button onClick={onSave}>Save</button>;\n}\n`,
      },
      {
        filename: 'dead-link.tsx',
        expectedRule: 'dead-interactive-link',
        code: `export function DeadLink() {\n  return <a href="#">More</a>;\n}\n`,
      },
      {
        filename: 'z-arms-race.tsx',
        expectedRule: 'z-index-arms-race',
        code: `export function Overlay() {\n  return <div className="fixed inset-0 z-[999]">Overlay</div>;\n}\n`,
      },
      {
        filename: 'unsized-img.tsx',
        expectedRule: 'unsized-img-cls',
        code: `export function HeroImg() {\n  return <img src="/hero.png" alt="Hero" />;\n}\n`,
      },
    ];

    for (const testCase of v7Cases) {
      const webRes = webAuditUxSurfaceContent(testCase.code, testCase.filename, true, 'claude');
      const mcpRes = await callTool('audit_ux_surface', {
        content: testCase.code,
        filename: testCase.filename,
        strict: true,
        targetAgent: 'claude',
      });
      const mcpData = mcpRes.structuredContent;

      expect(webRes.findings.some((f) => f.rule === testCase.expectedRule)).toBe(true);
      expect(webRes.uxScore).toBe(mcpData.uxScore);
      expect(webRes.findings.map((f) => f.rule)).toEqual(
        mcpData.findings.map((f: { rule: string }) => f.rule)
      );
      expect(webRes.suggestedPatches).toEqual(mcpData.suggestedPatches);
      expect(webRes.repairPrompt).toBe(mcpData.repairPrompt);
    }

    const cleanAnchorAndImg = [
      'export function SafeCard() {',
      '  return (',
      '    <div className="z-50">',
      '      <button type="button">OK</button>',
      '      <a href="#details">View pricing details</a>',
      '      <img src="/ok.png" alt="OK" className="h-full w-full" />',
      '    </div>',
      '  );',
      '}',
    ].join('\n');
    const cleanRes = webAuditUxSurfaceContent(cleanAnchorAndImg, 'SafeCard.tsx', true);
    expect(cleanRes.findings).toHaveLength(0);
  });

  it('matches 1-to-1 across the 4 new UX heuristics (16 total), safe auto-fixes, and agent hook configs', () => {
    const newHeuristicCases = [
      {
        filename: 'ColorDrift.tsx',
        expectedRule: 'arbitrary-color-drift',
        code: `export function ColorDrift() {\n  return <div className="bg-[#111] text-[#222] border-[#333] ring-[#444]">Drift</div>;\n}\n`,
      },
      {
        filename: 'WideTable.tsx',
        expectedRule: 'unwrapped-wide-table',
        code: `export function WideTable() {\n  return <table><tbody><tr><td>Cell</td></tr></tbody></table>;\n}\n`,
      },
      {
        filename: 'AuthForm.tsx',
        expectedRule: 'form-autocomplete-wiring',
        code: `export function AuthForm() {\n  return <form><input id="em" type="email" /></form>;\n}\n`,
      },
      {
        filename: 'BottomBar.tsx',
        expectedRule: 'fixed-bottom-safe-area',
        code: `export function BottomBar() {\n  return <div className="fixed bottom-0 inset-x-0">Bar</div>;\n}\n`,
      },
    ];

    for (const tc of newHeuristicCases) {
      const webFindings = webCollectUxHeuristics(tc.filename, tc.code);
      const cliFindings = cliCollectUxHeuristics(tc.filename, tc.code);
      expect(webFindings).toEqual(cliFindings);
      expect(webFindings.some((f) => f.rule === tc.expectedRule)).toBe(true);
    }

    // 0 findings across website/src and canonical recipes for the 4 new heuristics
    const newRules = new Set([
      'arbitrary-color-drift',
      'unwrapped-wide-table',
      'form-autocomplete-wiring',
      'fixed-bottom-safe-area',
    ]);
    const websiteSrcDir = path.resolve(__dirname, '../src');
    const recipesDir = path.resolve(__dirname, '../../skills/precision-lab-ui/assets/recipes');
    for (const file of [...cliCollectFiles(websiteSrcDir), ...cliCollectFiles(recipesDir)]) {
      const rel = path.relative(path.resolve(__dirname, '../..'), file);
      const code = fs.readFileSync(file, 'utf8');
      const webFindings = webCollectUxHeuristics(rel, code).filter((f) => newRules.has(f.rule));
      expect(webFindings, `Expected 0 new-heuristic findings in ${rel}`).toEqual([]);
    }

    // 6-locale remediation hints for the 4 new heuristics
    for (const locale of SUPPORTED_LOCALES) {
      for (const rule of [
        'arbitrary-color-drift',
        'unwrapped-wide-table',
        'form-autocomplete-wiring',
        'fixed-bottom-safe-area',
      ] as const) {
        expect(getRemediationHint(locale, rule).trim().length).toBeGreaterThan(0);
      }
    }

    // applySafeUiFixes parity & idempotency
    expect([...WEB_SAFE_FIX_RULES]).toEqual([...CLI_SAFE_FIX_RULES]);
    const fixInput = [
      'export function NeedsFix() {',
      '  return (',
      '    <div className="overflow-x-hidden min-h-[100vh]">',
      '      <aside className="sticky top-0">',
      '        <button onClick={() => {}}>Save</button>',
      '        <input id="q" className="text-sm" />',
      '      </aside>',
      '    </div>',
      '  );',
      '}',
    ].join('\n');
    const webFixed = webApplySafeUiFixes(fixInput, 'NeedsFix.tsx');
    const cliFixed = cliApplySafeUiFixes(fixInput, 'NeedsFix.tsx');
    expect(webFixed).toEqual(cliFixed);
    expect(webFixed.changed).toBe(true);
    expect(webApplySafeUiFixes(webFixed.content, 'NeedsFix.tsx').changed).toBe(false);

    // generateAgentHookConfig parity
    for (const target of ['claude', 'cursor', 'git-pre-commit'] as const) {
      expect(webGenerateAgentHookConfig(target)).toBe(cliGenerateAgentHookConfig(target));
    }
  });

  it('matches 1-to-1 on wave9 Tailwind v4 & WCAG 2.2 audit guards and positive-tabindex safe fix', () => {
    const cssInput = [
      '@import "tailwindcss";',
      '@tailwind utilities;',
      ':root { --primary: oklch(0.6 0.2 250); --bare: 222.2 47.4% 11.2%; }',
      '@theme inline {',
      '  --color-primary: hsl(var(--primary));',
      '  --color-bare: hsl(var(--bare));',
      '  --color-nested: rgb(oklch(0.5 0.2 120));',
      '}',
    ].join('\n');
    expect(webAuditFileContent('tokens.css', cssInput)).toEqual(
      cliAuditFileContent('tokens.css', cssInput)
    );

    const unlayeredDrawerCss = [
      '.mobile-nav-drawer {',
      '  background: transparent;',
      '  border: 0;',
      '}',
    ].join('\n');
    const webDrawerFindings = webAuditFileContent('drawer.css', unlayeredDrawerCss);
    expect(webDrawerFindings).toEqual(cliAuditFileContent('drawer.css', unlayeredDrawerCss));
    expect(webDrawerFindings.some((f) => f.rule === 'tailwind-mixed-v3-v4')).toBe(true);

    const bareHslDirectCss = [
      ':root {',
      '  --card: 0 0% 98%;',
      '}',
      '@theme inline {',
      '  --color-card: var(--card);',
      '}',
      '.panel {',
      '  background-color: var(--card);',
      '}',
    ].join('\n');
    const webBareFindings = webAuditFileContent('bare-hsl.css', bareHslDirectCss);
    expect(webBareFindings).toEqual(cliAuditFileContent('bare-hsl.css', bareHslDirectCss));
    expect(webBareFindings.some((f) => f.rule === 'tailwind-v4-color-wrap')).toBe(true);

    const tsxInput = [
      'export function Sample() {',
      '  return (',
      '    <div>',
      '      <button type="button" tabIndex={3}>Go</button>',
      '      <a href="/docs">Read more →</a>',
      '      <a href="/docs" aria-label="Read more about docs">Read more</a>',
      '    </div>',
      '  );',
      '}',
    ].join('\n');
    expect(webCollectUxHeuristics('Sample.tsx', tsxInput)).toEqual(
      cliCollectUxHeuristics('Sample.tsx', tsxInput)
    );
    expect(webApplySafeUiFixes(tsxInput, 'Sample.tsx')).toEqual(
      cliApplySafeUiFixes(tsxInput, 'Sample.tsx')
    );
  });

  it('matches 1-to-1 on wave10 react-hook-in-callback positive and negative cases', () => {
    const badHooks = [
      'export function List({ items }: { items: string[] }) {',
      '  return items.map((item) => {',
      '    const [open, setOpen] = useState(false);',
      '    return <span key={item}>{open ? item : ""}</span>;',
      '  });',
      '}',
    ].join('\n');
    const webBad = webCollectUxHeuristics('List.tsx', badHooks);
    const cliBad = cliCollectUxHeuristics('List.tsx', badHooks);
    expect(webBad).toEqual(cliBad);
    expect(webBad.some((f) => f.rule === 'react-hook-in-callback')).toBe(true);

    const goodHooks = [
      'export function SafeList({ items }: { items: string[] }) {',
      '  const upper = items.map((item) => item.toUpperCase());',
      '  const [count, setCount] = useState(0);',
      '  return <div>{upper.length + count}</div>;',
      '}',
    ].join('\n');
    const webGood = webCollectUxHeuristics('SafeList.tsx', goodHooks);
    const cliGood = cliCollectUxHeuristics('SafeList.tsx', goodHooks);
    expect(webGood).toEqual(cliGood);
    expect(webGood.some((f) => f.rule === 'react-hook-in-callback')).toBe(false);
  });

  it('matches 1-to-1 across wave11 suppression directives, 4 new heuristics (23 total), slopStack, designContract, and 6-locale copy', () => {
    const designMd = 'Preset: a4-duo\nPolarity: light-only\n';
    const webContract = webParseDesignContract(designMd, ['data-table', 'dialog']);
    const cliContract = cliParseDesignContract(designMd, ['data-table', 'dialog']);
    expect(webContract).toEqual(cliContract);

    const slopSample = [
      'export function SlopCard() {',
      '  return (',
      '    <div className="dark:bg-zinc-900 bg-indigo-500">',
      '      <div className="pointer-events-none absolute blur-3xl rounded-full" />',
      '      <div className="fixed blur-[90px] rounded-full" />',
      '      <h2 className="bg-clip-text text-transparent">Supercharge your workflow</h2>',
      '      <p>Lorem ipsum — John Doe at Acme Corp</p>',
      '      <table className="shadow-2xl"><tbody><tr><td>1</td></tr></tbody></table>',
      '    </div>',
      '  );',
      '}',
    ].join('\n');

    const webFindings = webCollectUxHeuristics('src/pages/SlopCard.tsx', slopSample, {
      designContract: webContract,
    });
    const cliFindings = cliCollectUxHeuristics('src/pages/SlopCard.tsx', slopSample, {
      designContract: cliContract,
    });
    expect(webFindings).toEqual(cliFindings);

    const webSlop = webComputeSlopStack([...webAuditContent(slopSample, 'src/pages/SlopCard.tsx').findings, ...webFindings]);
    const cliSlop = cliComputeSlopStack([...cliAuditContent(slopSample, 'src/pages/SlopCard.tsx').findings, ...cliFindings]);
    expect(webSlop).toEqual(cliSlop);
    expect(webSlop.slopStack).toBeGreaterThanOrEqual(4);
    expect(webSlop.templateSlopRisk).toBe(true);

    const ignoredSample = [
      '// precision-lab-ignore-file: all',
      slopSample,
    ].join('\n');
    expect(webAuditContent(ignoredSample, 'src/pages/SlopCard.tsx').findings).toEqual([]);
    expect(webCollectUxHeuristics('src/pages/SlopCard.tsx', ignoredSample, { designContract: webContract })).toEqual([]);

    const newRules = [
      'ai-placeholder-copy-leak',
      'decorative-blur-orb-spam',
      'gradient-heading-clip',
      'design-contract-drift',
    ] as const;
    const emojiRe = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;
    for (const locale of SUPPORTED_LOCALES) {
      const copy = getAuditCopy(locale);
      expect(copy.slopStackLabel.trim().length).toBeGreaterThan(0);
      expect(copy.templateSlopRiskBadge.trim().length).toBeGreaterThan(0);
      expect(copy.designContractToggleLabel.trim().length).toBeGreaterThan(0);
      expect(emojiRe.test(copy.templateSlopRiskBadge)).toBe(false);
      for (const rule of newRules) {
        const hint = getRemediationHint(locale, rule);
        expect(hint.trim().length).toBeGreaterThan(0);
        expect(emojiRe.test(hint)).toBe(false);
      }
    }
  });

  it('matches 1-to-1 across rigid-desktop-grid, unhandled-async-triad, multi-route-layout-drift, and 6-locale copy', () => {
    const routeContract = webParseDesignContract(
      'Preset: a4-duo\nPage Max-Width: `max-w-7xl`\nPage Shell: `<PageShell>`\n'
    );
    const cliRouteContract = cliParseDesignContract(
      'Preset: a4-duo\nPage Max-Width: `max-w-7xl`\nPage Shell: `<PageShell>`\n'
    );
    expect(routeContract).toEqual(cliRouteContract);

    const sampleRoute = [
      'export function BadRoute() {',
      '  const { data = [], isLoading } = useQuery({ queryKey: ["items"] });',
      '  if (isLoading) return <div>Loading...</div>;',
      '  return (',
      '    <main className="mx-auto max-w-4xl px-6">',
      '      <div className="grid-cols-4 gap-4">',
      '        {data.map((item: { id: string; name: string }) => <div key={item.id}>{item.name}</div>)}',
      '      </div>',
      '    </main>',
      '  );',
      '}',
    ].join('\n');

    const webFindings = webCollectUxHeuristics('src/routes/items.tsx', sampleRoute, {
      designContract: routeContract,
    });
    const cliFindings = cliCollectUxHeuristics('src/routes/items.tsx', sampleRoute, {
      designContract: cliRouteContract,
    });
    expect(webFindings).toEqual(cliFindings);
    expect(webFindings.some((f) => f.rule === 'rigid-desktop-grid')).toBe(true);
    expect(webFindings.some((f) => f.rule === 'unhandled-async-triad')).toBe(true);
    expect(webFindings.some((f) => f.rule === 'multi-route-layout-drift')).toBe(true);

    const batchEntries = [
      { file: 'routes/overview.tsx', content: 'export function O() { return <main className="mx-auto max-w-7xl">O</main>; }' },
      { file: 'routes/deploys.tsx', content: 'export function D() { return <main className="mx-auto max-w-7xl">D</main>; }' },
      { file: 'routes/billing.tsx', content: 'export function B() { return <main className="mx-auto max-w-4xl">B</main>; }' },
    ];
    expect(webCollectCrossRouteDrift(batchEntries)).toEqual(cliCollectCrossRouteDrift(batchEntries));

    const batchResult = webAuditUxBatchFiles(
      batchEntries.map((e) => ({ filename: e.file, code: e.content })),
      true
    );
    expect(batchResult.findings.some((f) => f.rule === 'multi-route-layout-drift')).toBe(true);

    const w12Rules = [
      'rigid-desktop-grid',
      'unhandled-async-triad',
      'multi-route-layout-drift',
    ] as const;
    const emojiRe = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;
    for (const locale of SUPPORTED_LOCALES) {
      const copy = getAuditCopy(locale);
      expect(copy.eyebrow).toContain('32');
      expect(copy.noFindingsDesc).toContain('32');
      for (const rule of w12Rules) {
        const hint = getRemediationHint(locale, rule);
        expect(hint.trim().length).toBeGreaterThan(0);
        expect(emojiRe.test(hint)).toBe(false);
      }
    }
  });

  it('matches 1-to-1 across unpaired-polarity-surface, ssr-hydration-hazard, form-submit-hazard, and 6-locale copy', () => {
    const sampleComponent = [
      'export function CheckoutCard({ isDarkPreview }: { isDarkPreview: boolean }) {',
      '  const [sessionId] = useState(() => localStorage.getItem("sid"));',
      '  const handleCheckoutSubmit = async () => {};',
      '  return (',
      '    <section className="bg-white text-slate-900 border-zinc-200 p-6">',
      '      <div className={isDarkPreview ? "bg-slate-900" : "bg-white"}>Preview</div>',
      '      <span>{Date.now()}</span>',
      '      <form className="mt-4"><input id="coupon" /></form>',
      '      <form onSubmit={handleCheckoutSubmit}>',
      '        <button type="submit">Pay {sessionId}</button>',
      '      </form>',
      '    </section>',
      '  );',
      '}',
    ].join('\n');

    const webFindings = webCollectUxHeuristics('src/components/CheckoutCard.tsx', sampleComponent);
    const cliFindings = cliCollectUxHeuristics('src/components/CheckoutCard.tsx', sampleComponent);
    expect(webFindings).toEqual(cliFindings);
    expect(webFindings.some((f) => f.rule === 'unpaired-polarity-surface')).toBe(true);
    expect(webFindings.some((f) => f.rule === 'ssr-hydration-hazard')).toBe(true);
    expect(webFindings.some((f) => f.rule === 'form-submit-hazard')).toBe(true);

    const lightContract = webParseDesignContract('Preset: a4-duo\nPolarity: light-only\n');
    const cliLightContract = cliParseDesignContract('Preset: a4-duo\nPolarity: light-only\n');
    expect(
      webCollectUxHeuristics('src/components/CheckoutCard.tsx', sampleComponent, {
        designContract: lightContract,
      })
    ).toEqual(
      cliCollectUxHeuristics('src/components/CheckoutCard.tsx', sampleComponent, {
        designContract: cliLightContract,
      })
    );

    const w13Rules = [
      'unpaired-polarity-surface',
      'ssr-hydration-hazard',
      'form-submit-hazard',
    ] as const;
    const emojiRe = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;
    for (const locale of SUPPORTED_LOCALES) {
      const copy = getAuditCopy(locale);
      expect(copy.eyebrow).toContain('32');
      expect(copy.noFindingsDesc).toContain('32');
      for (const rule of w13Rules) {
        const hint = getRemediationHint(locale, rule);
        expect(hint.trim().length).toBeGreaterThan(0);
        expect(emojiRe.test(hint)).toBe(false);
      }
    }
  });

  it('matches 1-to-1 for tailwind-v4-color-wrap fix, migrateToSemanticTokens, and 3 new UX heuristics (32 total)', () => {
    expect([...WEB_SAFE_FIX_RULES]).toEqual([...CLI_SAFE_FIX_RULES]);
    expect(WEB_SAFE_FIX_RULES).toContain('tailwind-v4-color-wrap');

    const v4Input = '@import "tailwindcss";\n@theme inline {\n  --color-primary: hsl(var(--primary));\n}\n';
    expect(webApplySafeUiFixes(v4Input, 'app.css')).toEqual(cliApplySafeUiFixes(v4Input, 'app.css'));
    expect(webApplySafeUiFixes(v4Input, 'app.css').content).toContain('--color-primary: var(--primary);');

    const tokenInput = [
      'export function Box({ isDark }: { isDark: boolean }) {',
      '  return (',
      '    <div className="bg-white border-gray-200 text-slate-900">',
      '      <span className="bg-zinc-50 text-neutral-500">Meta</span>',
      '      <span className="bg-white dark:bg-slate-950">Paired</span>',
      '      <span className={isDark ? "bg-slate-900" : "bg-white"}>Guard</span>',
      '    </div>',
      '  );',
      '}',
    ].join('\n');
    const webMigrated = webMigrateToSemanticTokens(tokenInput, 'Box.tsx');
    const cliMigrated = cliMigrateToSemanticTokens(tokenInput, 'Box.tsx');
    expect(webMigrated).toEqual(cliMigrated);
    expect(webMigrated.changed).toBe(true);
    expect(webMigrated.content).toContain('bg-[var(--surface-canvas)]');
    expect(webMigrated.content).toContain('bg-[var(--surface-elevated)]');
    expect(webMigrated.content).toContain('text-[var(--text-primary)]');
    expect(webMigrated.content).toContain('text-[var(--text-muted)]');
    expect(webMigrated.content).toContain('border-[var(--border-hairline)]');
    expect(webMigrated.content).toContain('bg-white dark:bg-slate-950');
    expect(webMigrated.content).toContain('isDark ? "bg-slate-900" : "bg-white"');

    const w14Component = [
      'export function DangerDashboard({ onDelete }: { onDelete: () => void }) {',
      '  return (',
      '    <section className="group">',
      '      <button type="button" className="opacity-0 group-hover:opacity-100">Edit</button>',
      '      <button type="button" onClick={onDelete}>Delete workspace</button>',
      '      <svg viewBox="0 0 320 120"><path d="M0 0 L100 100" /></svg>',
      '    </section>',
      '  );',
      '}',
    ].join('\n');
    const webFindings = webCollectUxHeuristics('src/components/DangerDashboard.tsx', w14Component);
    const cliFindings = cliCollectUxHeuristics('src/components/DangerDashboard.tsx', w14Component);
    expect(webFindings).toEqual(cliFindings);
    expect(webFindings.some((f) => f.rule === 'touch-hover-only-disclosure')).toBe(true);
    expect(webFindings.some((f) => f.rule === 'destructive-action-unguarded')).toBe(true);
    expect(webFindings.some((f) => f.rule === 'accessible-chart-and-svg')).toBe(true);

    const w14Rules = [
      'touch-hover-only-disclosure',
      'destructive-action-unguarded',
      'accessible-chart-and-svg',
    ] as const;
    const emojiRe = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;
    for (const locale of SUPPORTED_LOCALES) {
      const copy = getAuditCopy(locale);
      expect(copy.migrateTokens.trim().length).toBeGreaterThan(0);
      expect(emojiRe.test(copy.migrateTokens)).toBe(false);
      for (const rule of w14Rules) {
        const hint = getRemediationHint(locale, rule);
        expect(hint.trim().length).toBeGreaterThan(0);
        expect(emojiRe.test(hint)).toBe(false);
      }
    }
  });
});
