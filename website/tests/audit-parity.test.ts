import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  auditContent as webAuditContent,
  auditFileContent as webAuditFileContent,
  extractOpeningTags as webExtractOpeningTags,
  RULE_SEVERITY as WEB_RULE_SEVERITY,
} from '../src/lib/audit-engine';
import {
  auditContent as cliAuditContent,
  auditFileContent as cliAuditFileContent,
  extractOpeningTags as cliExtractOpeningTags,
  RULE_SEVERITY as CLI_RULE_SEVERITY,
} from '../../skills/precision-lab-ui/scripts/audit-ui.mjs';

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
  it('matches RULE_SEVERITY across all 18 shared static rules including v5.0.0 rules', () => {
    expect(Object.keys(WEB_RULE_SEVERITY)).toHaveLength(18);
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
