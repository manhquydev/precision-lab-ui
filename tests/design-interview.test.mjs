import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseArgs } from '../skills/precision-lab-ui/scripts/audit-live.mjs';

// Contract checks on the shipped text and fixtures, not a simulation of an agent.
const root = new URL('../skills/precision-lab-ui/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const skill = read('SKILL.md');
const grammar = read('references/creative-aesthetic-grammar.md');
const { cases } = JSON.parse(read('evals/routing-cases.json'));

test('completion criteria follow the approved theme, not a mandatory palette', () => {
  const done = skill.split('## Observable Definition of Done')[1];
  assert.doesNotMatch(done, /Obsidian Dark|Crisp Light/);
  assert.match(done, /approved theme/i);
  for (const check of [/contrast/i, /keyboard/i, /focus/i, /mobile/i, /reduced-motion/i]) {
    assert.match(done, check);
  }
});

test('the design reference scopes dual-polarity generation to an explicit choice', () => {
  const generator = grammar.split(/\r?\n/).filter(line => line.includes('creative-engine.mjs'));
  assert.equal(generator.length, 1);
  assert.match(generator[0], /only (if|when).*selected.*creative-engine/i);
  assert.match(grammar, /single theme.*(skip|do not).*dual/i);
});

test('the single-theme audit example checks just the requested mode', () => {
  const args = skill.match(/audit-live\.mjs (https?:\/\/[^\r\n]+)/);
  assert.ok(args, 'missing live audit example');
  assert.equal(parseArgs(args[1].split(/\s+/)).theme, 'light');
});

test('workflow separates approval, an approved brief and a read-only audit', () => {
  assert.match(skill, /before approval.*(do not|no).*edit/i);
  assert.match(skill, /approved brief.*no repeat interview/i);
  assert.match(skill, /audit-only.*read-only/i);
  assert.match(grammar, /one at a time/i);
  assert.doesNotMatch(grammar, /stop before editing, unless/i);
});

test('positive routing fixtures distinguish design choices from audit scope', () => {
  for (const [id, prompt, rationale] of [
    ['pos-interview', /choose the design/i, /wait for approval/i],
    ['pos-approved-single', /approved.*light-only/i, /without.*interview/i],
    ['pos-01', /Obsidian.*Crisp Light/, /polarity/],
    ['pos-audit-only', /audit only/i, /read-only/i],
  ]) {
    const rows = cases.filter(row => row.id === id);
    assert.equal(rows.length, 1, id);
    const [row] = rows;
    assert.equal(row.category, 'positive', id);
    assert.equal(row.shouldTrigger, true, id);
    assert.match(row.prompt, prompt, id);
    assert.match(row.rationale, rationale, id);
  }
});

test('creative-aesthetic-grammar includes Domain-Artifact Grounding within 300 lines', () => {
  const lines = grammar.split(/\r?\n/);
  assert.ok(lines.length <= 300, `Expected <= 300 lines, got ${lines.length}`);
  assert.match(grammar, /Domain-Artifact Grounding/i);
  assert.match(grammar, /Primary Domain Artifact/i);
});
