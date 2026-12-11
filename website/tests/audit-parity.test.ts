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
  it('matches RULE_SEVERITY exactly', () => {
    expect(WEB_RULE_SEVERITY).toEqual(CLI_RULE_SEVERITY);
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
});
