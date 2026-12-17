import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { HOME_COPY } from '../src/components/home/home-copy';
import {
  BRIEF_SCENARIOS,
  BRIEF_SCENARIO_MAP,
  SAMPLE_GLOBALS_CSS,
  SAMPLE_TAILWIND_CONFIG,
  buildApprovedAiPrompt,
  buildCliBootstrapSnippet,
  buildPersistentAgentRules,
  computeBriefFingerprint,
  createApprovedBriefSnapshot,
  decodeBriefFromSearchParams,
  detectBrownfieldSourceFormat,
  encodeBriefToSearchParams,
  extractBrownfieldFromCompiledDtcg,
  extractBrownfieldFromComponentsJson,
  extractBrownfieldFromTailwindConfig,
  isApprovedSnapshotCurrent,
  quotePosixShellArg,
  recommendBriefFromIntent,
  toInitTokensPolarity,
  type BriefDraftInput,
} from '../src/components/tokens/brief-builder';
import {
  extractTailwindConfigColors,
  isTailwindConfigSource,
  parseTailwindConfigTokens,
} from '../src/lib/tailwind-config-extractor';
import { TOKENS_COPY } from '../src/components/tokens/tokens-copy';
import { RECIPES } from '../src/generated/content';
import { SUPPORTED_LOCALES } from '../src/lib/i18n';
import {
  compileEdgeDtcgTokens,
  diffEdgeDtcgContrast,
  synthesizeEdgeDesignDirection,
} from '../src/server/edge-mcp';

function collectKeys(obj: unknown, prefix = ''): string[] {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return [];
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

function collectStrings(obj: unknown): string[] {
  if (typeof obj === 'string') return [obj];
  if (!obj || typeof obj !== 'object') return [];
  return Object.values(obj as Record<string, unknown>).flatMap(collectStrings);
}

describe('Tokens Workbench server helpers & i18n parity', () => {
  it('synthesizes dark-only and light-only directions with zero leaked second-theme blocks', () => {
    const darkOnly = synthesizeEdgeDesignDirection({
      brand: 'Obsidian Ops',
      domain: 'ai-workbench',
      aesthetic: 'swiss-editorial',
      polarity: 'dark-only',
      hue: 215,
    });
    expect(darkOnly.direction.polarity).toBe('dark-only');
    expect(darkOnly.palette.dark).toBeDefined();
    expect('light' in darkOnly.palette).toBe(false);
    expect(darkOnly.contrastReport.dark).toBeDefined();
    expect('light' in darkOnly.contrastReport).toBe(false);
    expect(darkOnly.dtcgTokens.color.dark).toBeDefined();
    expect('light' in darkOnly.dtcgTokens.color).toBe(false);
    expect(darkOnly.cssTokens).toContain(":root, .dark, [data-theme='dark']");
    expect(darkOnly.cssTokens).toContain('  color-scheme: dark;');
    expect(darkOnly.cssTokens).not.toContain("[data-theme='light']");
    expect(darkOnly.designMd).toContain('Obsidian Dark');
    expect(darkOnly.designMd).not.toContain('Crisp Light');

    const lightOnly = synthesizeEdgeDesignDirection({
      brand: 'Crisp Studio',
      domain: 'editorial-publishing',
      aesthetic: 'warm-organic',
      polarity: 'light-only',
      hue: 28,
    });
    expect(lightOnly.direction.polarity).toBe('light-only');
    expect(lightOnly.palette.light).toBeDefined();
    expect('dark' in lightOnly.palette).toBe(false);
    expect(lightOnly.contrastReport.light).toBeDefined();
    expect('dark' in lightOnly.contrastReport).toBe(false);
    expect(lightOnly.dtcgTokens.color.light).toBeDefined();
    expect('dark' in lightOnly.dtcgTokens.color).toBe(false);
    expect(lightOnly.cssTokens).toContain(":root, .light, [data-theme='light']");
    expect(lightOnly.cssTokens).toContain('  color-scheme: light;');
    expect(lightOnly.cssTokens).not.toContain("[data-theme='dark']");
    expect(lightOnly.designMd).toContain('Crisp Light');
    expect(lightOnly.designMd).not.toContain('Obsidian Dark');
  });

  it('compiles DTCG tokens bidirectionally via compileEdgeDtcgTokens', () => {
    const synth = synthesizeEdgeDesignDirection({
      brand: 'Roundtrip Lab',
      aesthetic: 'spatial-bento',
      polarity: 'dual-polarity',
    });

    const fromDtcg = compileEdgeDtcgTokens({
      inputFormat: 'dtcg',
      content: JSON.stringify(synth.dtcgTokens),
      brand: 'Roundtrip Lab',
    });
    expect(fromDtcg.tokenCount).toBeGreaterThan(10);
    expect(fromDtcg.cssTokens).toContain('@theme inline');
    expect(fromDtcg.cssTokens).toContain('light-dark(');
    expect(fromDtcg.contrastReport.passed).toBe(true);

    const fromCssLegacy = compileEdgeDtcgTokens({
      inputFormat: 'css',
      content: fromDtcg.cssTokens,
      brand: 'Roundtrip Lab',
      legacyThemeSyntax: true,
    });
    expect(fromCssLegacy.cssTokens).toContain('@theme {');
    expect(fromCssLegacy.cssTokens).toContain(':root, [data-theme="light"]');
    expect(fromCssLegacy.cssTokens).toContain('.dark, [data-theme="dark"]');
    expect(fromCssLegacy.designMd).toContain('Roundtrip Lab');
  });

  it('compiles single-polarity tokens without light-dark() and parses multi-pair bullet + 2-col table DESIGN.md', () => {
    const lightSynth = synthesizeEdgeDesignDirection({
      brand: 'Daylight Mono',
      polarity: 'light-only',
      hue: 210,
    });
    const compiledLight = compileEdgeDtcgTokens({
      inputFormat: 'dtcg',
      content: JSON.stringify(lightSynth.dtcgTokens),
      brand: 'Daylight Mono',
    });
    expect(compiledLight.polarity).toBe('light-only');
    expect(compiledLight.tokenCount).toBe(15);
    expect(compiledLight.cssTokens).toContain('color-scheme: light;');
    expect(compiledLight.cssTokens).not.toContain('light-dark(');
    expect(compiledLight.cssTokens).not.toContain('.dark');
    expect('dark' in compiledLight.dtcgTokens.color).toBe(false);
    expect(compiledLight.designMd).not.toContain('Dark canvas:');
    expect(compiledLight.contrastReport.checks).toHaveLength(2);

    const roundtripCss = compileEdgeDtcgTokens({
      inputFormat: 'css',
      content: compiledLight.cssTokens,
      brand: 'Daylight Mono',
    });
    expect(roundtripCss.polarity).toBe('light-only');
    expect(roundtripCss.tokenCount).toBe(15);

    const sampleDesignMd = `# Acme Studio — DESIGN.md

## Palette & Polarity
- Dark canvas: #09090B, text: #FAFAFA, primary: #F59E0B, secondary: #FB7185
- Light canvas: #FFFFFF, text: #09090B, primary: #B45309, secondary: #E11D48`;

    const fromMd = compileEdgeDtcgTokens({
      inputFormat: 'design-md',
      content: sampleDesignMd,
      brand: 'Acme Studio',
    });
    const darkColor = fromMd.dtcgTokens.color.dark as Record<string, { $value: string }>;
    expect(darkColor.canvas.$value.toLowerCase()).toBe('#09090b');
    expect(darkColor.text.$value.toLowerCase()).toBe('#fafafa');
    expect(darkColor.brandPrimary.$value.toLowerCase()).toBe('#f59e0b');
    expect(darkColor.brandSecondary.$value.toLowerCase()).toBe('#fb7185');

    const twoColMd = `# Two Col Dark

## Dark Surface
| Token | Value |
| --- | --- |
| \`--surface-canvas\` | \`#101014\` |
| \`--text-primary\` | \`#f4f4f5\` |
| \`--brand-primary\` | \`#38bdf8\` |`;
    const fromTwoCol = compileEdgeDtcgTokens({
      inputFormat: 'design-md',
      content: twoColMd,
      brand: 'Two Col Dark',
    });
    expect(fromTwoCol.polarity).toBe('dark-only');
    expect((fromTwoCol.dtcgTokens.color.dark as Record<string, { $value: string }>).brandPrimary.$value.toLowerCase()).toBe('#38bdf8');
  });

  it('detects contrast regressions and improvements via diffEdgeDtcgContrast', () => {
    const baseline = JSON.stringify({
      color: {
        light: {
          canvas: { $value: '#ffffff', $type: 'color' },
          text: { $value: '#09090b', $type: 'color' },
          brandPrimary: { $value: '#0069ff', $type: 'color' },
          brandSecondary: { $value: '#047857', $type: 'color' },
        },
      },
    });
    const regressed = JSON.stringify({
      color: {
        light: {
          canvas: { $value: '#ffffff', $type: 'color' },
          text: { $value: '#9ca3af', $type: 'color' },
          brandPrimary: { $value: '#0069ff', $type: 'color' },
          brandSecondary: { $value: '#047857', $type: 'color' },
        },
      },
    });

    const regressionReport = diffEdgeDtcgContrast(baseline, regressed, 'Diff Test');
    expect(regressionReport.passed).toBe(false);
    expect(regressionReport.verdict).toBe('REGRESSION DETECTED');
    expect(regressionReport.regressions).toBeGreaterThanOrEqual(1);

    const improvementReport = diffEdgeDtcgContrast(regressed, baseline, 'Diff Test');
    expect(improvementReport.passed).toBe(true);
    expect(improvementReport.verdict).toBe('PASS');
    expect(improvementReport.improvements).toBeGreaterThanOrEqual(1);
  });

  it('maintains 6-locale parity for tokens-copy.ts without UI emojis or template leaks', () => {
    const enKeys = collectKeys(TOKENS_COPY.en);
    for (const locale of SUPPORTED_LOCALES) {
      const dict = TOKENS_COPY[locale];
      expect(collectKeys(dict)).toEqual(enKeys);
      for (const str of collectStrings(dict)) {
        expect(str.trim().length).toBeGreaterThan(0);
        expect(str).not.toMatch(/\{\{.*\}\}/);
        expect(str).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
      }
      expect(HOME_COPY[locale].playgroundExt.tokensCta.trim().length).toBeGreaterThan(0);
      expect(HOME_COPY[locale].playgroundExt.darkOnlyLabel.trim().length).toBeGreaterThan(0);
      expect(HOME_COPY[locale].playgroundExt.lightOnlyLabel.trim().length).toBeGreaterThan(0);
      expect(HOME_COPY[locale].quickStart.briefBuilderCta.trim().length).toBeGreaterThan(0);
      expect(HOME_COPY[locale].quickStart.briefBuilderCta).not.toMatch(/\{\{.*\}\}/);
      expect(HOME_COPY[locale].quickStart.briefBuilderCta).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    }
  });

  it('synthesizes custom primaryHex #1B4332 with WCAG AA across light-only, dark-only, and dual-polarity', () => {
    const lightOnly = synthesizeEdgeDesignDirection({
      brand: 'Forest',
      polarity: 'light-only',
      primaryHex: '#1B4332',
      secondaryHex: '#2D6A4F',
    });
    expect(lightOnly.direction.primaryHex).toBe('#1B4332');
    expect(lightOnly.palette.light?.primary).toBe('#1B4332');
    expect(lightOnly.contrastReport.light?.foregroundOnPrimary.aaPass).toBe(true);

    const darkOnly = synthesizeEdgeDesignDirection({
      brand: 'Forest Dark',
      polarity: 'dark-only',
      primaryHex: '#1B4332',
    });
    expect(darkOnly.direction.primaryHex).toBe('#1B4332');
    expect(darkOnly.palette.dark?.primary).not.toBe('#1B4332');
    expect(darkOnly.contrastReport.dark?.foregroundOnPrimary.aaPass).toBe(true);

    const dual = synthesizeEdgeDesignDirection({
      brand: 'Forest Dual',
      polarity: 'dual-polarity',
      primaryHex: '#1B4332',
    });
    expect(dual.palette.light?.primary).toBe('#1B4332');
    expect(dual.contrastReport.light?.foregroundOnPrimary.aaPass).toBe(true);
    expect(dual.contrastReport.dark?.foregroundOnPrimary.aaPass).toBe(true);
  });

  it('builds an Approved AI Prompt from a Brief scenario and synthesized direction', () => {
    expect(BRIEF_SCENARIOS).toHaveLength(8);
    expect(BRIEF_SCENARIO_MAP['custom']).toBeDefined();
    expect(BRIEF_SCENARIO_MAP['custom'].domain).toBe('custom-web-application');
    const scenario = BRIEF_SCENARIO_MAP['saas-pricing'];
    const directionResult = synthesizeEdgeDesignDirection({
      brand: 'Acme Cloud',
      domain: scenario.domain,
      aesthetic: scenario.aesthetic,
      layoutGrammar: scenario.layoutGrammar,
      motionArchetype: scenario.motionArchetype,
      polarity: 'dual-polarity',
      primaryHex: '#1B4332',
    });
    const prompt = buildApprovedAiPrompt({
      scenario,
      scope: 'brownfield',
      framework: 'react',
      assistant: 'claude',
      polarity: 'dual-polarity',
      brandName: 'Acme Cloud',
      visitorAction: 'Start a 14-day trial',
      primaryHex: '#1B4332',
      guards: {
        noEmoji: true,
        strictContrast: true,
        mobileTouchAndZoom: true,
        respectReducedMotion: true,
      },
      directionResult,
    });
    expect(prompt).toContain('Claude Code');
    expect(prompt).toContain('Acme Cloud');
    expect(prompt).toContain('Start a 14-day trial');
    expect(prompt).toContain('#1B4332');
    expect(prompt).toContain('pricing-and-booking-trust');
    expect(prompt).toContain('/r/pricing-and-booking-trust.json?framework=react');
    expect(prompt).toContain('Brownfield mode:');
  });

  it('keeps every BRIEF_SCENARIOS recommendedRecipes slug aligned with canonical RECIPES', () => {
    const canonicalSlugs = new Set(RECIPES.map((r) => r.slug));
    for (const scenario of BRIEF_SCENARIOS) {
      expect(scenario.recommendedRecipes.length).toBeGreaterThan(0);
      for (const slug of scenario.recommendedRecipes) {
        expect(canonicalSlugs.has(slug)).toBe(true);
      }
    }
    expect(BRIEF_SCENARIO_MAP['local-booking'].recommendedRecipes).toContain('pricing-and-booking-trust');
    expect(BRIEF_SCENARIO_MAP['auth-settings'].recommendedRecipes).toContain('auth-and-settings-flow');
  });

  it('ingests shadcn bare-HSL and hsl() globals.css (dual & single polarity) and emits shadcnCompat CSS bridge', () => {
    const shadcnDualCss = `
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: hsl(0, 0%, 100%);
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96.1%;
  --muted: 210 40% 96.1%;
  --border: 214.3 31.8% 91.4%;
  --radius: 0.5rem;
}
.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: hsla(222.2, 84%, 4.9%, 1);
  --primary: 217.2 91.2% 59.8%;
  --primary-foreground: 222.2 47.4% 11.2%;
  --secondary: 217.2 32.6% 17.5%;
  --muted: 217.2 32.6% 17.5%;
  --border: 217.2 32.6% 17.5%;
}`;

    const compiled = compileEdgeDtcgTokens({
      inputFormat: 'css',
      content: shadcnDualCss,
      brand: 'Shadcn Edge',
      shadcnCompat: true,
    });

    expect(compiled.polarity).toBe('dual');
    expect(compiled.contrastReport.passed).toBe(true);
    const lightGroup = compiled.dtcgTokens.color.light as Record<string, { $value: string }>;
    const darkGroup = compiled.dtcgTokens.color.dark as Record<string, { $value: string }>;
    expect(lightGroup.canvas.$value).toBe('#FFFFFF');
    expect(lightGroup.text.$value).toBe('#020817');
    expect(lightGroup.brandPrimary.$value).toBe('#2563EB');
    expect(lightGroup.brandSecondary.$value).toBe('#2563EB');
    expect(darkGroup.canvas.$value).toBe('#020817');
    expect(darkGroup.text.$value).toBe('#F8FAFC');
    expect((compiled.dtcgTokens.radius as Record<string, { $value: string }>).md.$value).toBe('0.5rem');

    expect(compiled.cssTokens).toContain('/* shadcn/ui & Radix Compatibility Bridge */');
    expect(compiled.cssTokens).toContain('--background: var(--surface-canvas);');
    expect(compiled.cssTokens).toContain('--radius: 0.5rem;');
    expect(compiled.cssTokens).toContain('--color-background: var(--background);');
    expect(compiled.cssTokens).toContain('--color-primary-foreground: var(--primary-foreground);');

    const singleCss = `
:root {
  --surface-canvas: #FAFAFA;
  --background: 222.2 84% 4.9%;
  --foreground: hsl(222.2deg 84% 4.9%);
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
}`;
    const single = compileEdgeDtcgTokens({
      inputFormat: 'css',
      content: singleCss,
      brand: 'Shadcn Single Edge',
    });
    expect(single.polarity).toBe('light-only');
    expect((single.dtcgTokens.color.light as Record<string, { $value: string }>).canvas.$value).toBe('#FAFAFA');
  });

  it('builds persistent repo AI rule files (.cursor/rules/precision-ui.mdc, CLAUDE.md, AGENTS.md) and CLI bootstrap snippets', () => {
    const scenario = BRIEF_SCENARIO_MAP['ai-workspace'];
    const directionResult = synthesizeEdgeDesignDirection({
      brand: 'Orbit AI',
      domain: scenario.domain,
      aesthetic: scenario.aesthetic,
      layoutGrammar: scenario.layoutGrammar,
      motionArchetype: scenario.motionArchetype,
      polarity: 'dark-only',
      primaryHex: '#38BDF8',
    });

    const baseInput = {
      scenario,
      scope: 'brownfield' as const,
      framework: 'react' as const,
      polarity: 'dark-only' as const,
      brandName: 'Orbit AI',
      visitorAction: 'Run agent workflow',
      primaryHex: '#38BDF8',
      guards: {
        noEmoji: true,
        strictContrast: true,
        mobileTouchAndZoom: true,
        respectReducedMotion: true,
      },
      directionResult,
    };

    const cursorRule = buildPersistentAgentRules({ ...baseInput, assistant: 'cursor' });
    expect(cursorRule.filename).toBe('precision-ui.mdc');
    expect(cursorRule.targetPath).toBe('.cursor/rules/precision-ui.mdc');
    expect(cursorRule.content).toContain('---\ndescription: Precision Lab UI design, accessibility, and token contract for Orbit AI');
    expect(cursorRule.content).toContain('globs: "**/*.{tsx,jsx,vue,svelte,css,html}"');
    expect(cursorRule.content).toContain('alwaysApply: false');
    expect(cursorRule.content).toContain('audit-ui.mjs ./src --ux --strict');
    expect(cursorRule.content).toContain('ai-agent-surface');

    const claudeRule = buildPersistentAgentRules({ ...baseInput, assistant: 'claude' });
    expect(claudeRule.filename).toBe('CLAUDE.md');
    expect(claudeRule.targetPath).toBe('CLAUDE.md');
    expect(claudeRule.content).toContain('## UI Design & Accessibility Contract (Orbit AI)');
    expect(claudeRule.content).toContain('audit-ui.mjs ./src --ux --strict');

    const codexRule = buildPersistentAgentRules({ ...baseInput, assistant: 'codex' });
    expect(codexRule.filename).toBe('AGENTS.md');
    expect(codexRule.targetPath).toBe('AGENTS.md');
    expect(codexRule.content).toContain('## UI Design & Accessibility Contract (Orbit AI)');

    const antigravityRule = buildPersistentAgentRules({ ...baseInput, assistant: 'antigravity' });
    expect(antigravityRule.filename).toBe('AGENTS.md');
    expect(antigravityRule.targetPath).toBe('AGENTS.md');
    expect(antigravityRule.content).toContain('## UI Design & Accessibility Contract (Orbit AI)');

    const brownfieldCli = buildCliBootstrapSnippet({ ...baseInput, assistant: 'cursor', scope: 'brownfield' });
    expect(brownfieldCli).toContain('npx skills add manhquydev/precision-lab-ui');
    expect(brownfieldCli).toContain('dtcg-compiler.mjs');
    expect(brownfieldCli).toContain('--shadcn-compat');
    expect(brownfieldCli).toContain('audit-ui.mjs ./src --ux --repair-prompt --agent cursor --strict');

    const greenfieldCli = buildCliBootstrapSnippet({ ...baseInput, assistant: 'claude', scope: 'greenfield' });
    expect(greenfieldCli).toContain('npx skills add manhquydev/precision-lab-ui');
    expect(greenfieldCli).toContain('init-tokens.mjs');
    expect(greenfieldCli).toContain("--brand 'Orbit AI'");
    expect(greenfieldCli).toContain('--polarity dark-only');
    expect(greenfieldCli).toContain("--primary '#38BDF8'");
    expect(greenfieldCli).toContain('--out ./src/styles --design-doc ./DESIGN.md');
    expect(greenfieldCli).toContain('audit-ui.mjs ./src --ux --repair-prompt --agent claude --strict');
  });

  it('locks an immutable ApprovedBriefSnapshot and invalidates on any single draft mutation', () => {
    const scenario = BRIEF_SCENARIO_MAP['custom'];
    const baseDraft: BriefDraftInput = {
      scenarioId: 'custom',
      customAesthetic: 'swiss-editorial',
      customLayoutGrammar: 'asymmetric-split',
      scope: 'greenfield',
      framework: 'react',
      assistant: 'claude',
      polarity: 'dual-polarity',
      brandName: 'Snapshot Studio',
      visitorAction: 'Request architecture review',
      primaryHex: '#1B4332',
      secondaryHex: '#2D6A4F',
      guards: {
        noEmoji: true,
        strictContrast: true,
        mobileTouchAndZoom: true,
        respectReducedMotion: true,
      },
    };

    const directionResult = synthesizeEdgeDesignDirection({
      brand: baseDraft.brandName,
      domain: scenario.domain,
      aesthetic: baseDraft.customAesthetic,
      layoutGrammar: baseDraft.customLayoutGrammar,
      motionArchetype: scenario.motionArchetype,
      polarity: baseDraft.polarity,
      primaryHex: baseDraft.primaryHex,
      secondaryHex: baseDraft.secondaryHex,
    });

    const fingerprint = computeBriefFingerprint(baseDraft);
    const snapshot = createApprovedBriefSnapshot(
      {
        scenario,
        customAesthetic: baseDraft.customAesthetic,
        customLayoutGrammar: baseDraft.customLayoutGrammar,
        scope: baseDraft.scope,
        framework: baseDraft.framework,
        assistant: baseDraft.assistant,
        polarity: baseDraft.polarity,
        brandName: baseDraft.brandName,
        visitorAction: baseDraft.visitorAction,
        primaryHex: baseDraft.primaryHex,
        secondaryHex: baseDraft.secondaryHex,
        guards: baseDraft.guards,
        directionResult,
      },
      fingerprint
    );

    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(snapshot.approvedPrompt).toContain(
      'Approval Status: User-approved brief snapshot (complete; apply directly without re-asking locked decisions)'
    );
    expect(snapshot.approvedPrompt).toContain('Snapshot Studio');
    expect(snapshot.approvedPrompt).toContain('Primary Domain Artifact:');
    expect(snapshot.designMd).toContain(directionResult.designMd);
    expect(snapshot.designMd).toContain('Primary Domain Artifact:');
    expect(snapshot.persistentRule.filename).toBe('CLAUDE.md');
    expect(snapshot.cliSnippet).toContain("--brand 'Snapshot Studio'");
    expect(isApprovedSnapshotCurrent(snapshot, baseDraft)).toBe(true);
    expect(isApprovedSnapshotCurrent(null, baseDraft)).toBe(false);

    const mutations: BriefDraftInput[] = [
      { ...baseDraft, scenarioId: 'saas-pricing' },
      { ...baseDraft, customAesthetic: 'neo-brutalist' },
      { ...baseDraft, customLayoutGrammar: 'bento-modular' },
      { ...baseDraft, scope: 'brownfield' },
      { ...baseDraft, framework: 'vue' },
      { ...baseDraft, assistant: 'cursor' },
      { ...baseDraft, polarity: 'dark-only' },
      { ...baseDraft, brandName: 'Other Studio' },
      { ...baseDraft, visitorAction: 'Book demo' },
      { ...baseDraft, primaryArtifact: 'Custom interactive queue inspector' },
      { ...baseDraft, primaryHex: '#0F172A' },
      { ...baseDraft, secondaryHex: '#334155' },
      { ...baseDraft, guards: { ...baseDraft.guards, noEmoji: false } },
      { ...baseDraft, guards: { ...baseDraft.guards, strictContrast: false } },
      { ...baseDraft, guards: { ...baseDraft.guards, mobileTouchAndZoom: false } },
      { ...baseDraft, guards: { ...baseDraft.guards, respectReducedMotion: false } },
    ];

    for (const mutated of mutations) {
      expect(isApprovedSnapshotCurrent(snapshot, mutated)).toBe(false);
    }
  });

  it('executes generated CLI bootstrap snippets in a real temp consumer directory with POSIX quoting', () => {
    expect(toInitTokensPolarity('dual-polarity')).toBe('dual');
    expect(toInitTokensPolarity('dark-only')).toBe('dark-only');
    expect(toInitTokensPolarity('light-only')).toBe('light-only');
    expect(quotePosixShellArg("Line1\nLine2\x00'Q'")).toBe("'Line1 Line2 '\\''Q'\\'''");

    const skillsRoot = path.resolve(process.cwd(), '..', 'skills', 'precision-lab-ui');
    const scenario = BRIEF_SCENARIO_MAP['saas-pricing'];

    function runBootstrapCommand(snippet: string, cwd: string) {
      const bootstrapLine = snippet
        .split('\n')
        .find((line) => line.includes('init-tokens.mjs') || line.includes('dtcg-compiler.mjs'));
      expect(bootstrapLine).toBeDefined();
      const localCmd = bootstrapLine!.replace('.agents/skills/precision-lab-ui', skillsRoot);
      execFileSync('/bin/sh', ['-c', localCmd], { cwd, stdio: 'pipe' });
    }

    // 1. Greenfield dual-polarity
    const dirDual = fs.mkdtempSync(path.join(os.tmpdir(), 'plui-brief-cli-dual-'));
    try {
      const directionResult = synthesizeEdgeDesignDirection({
        brand: 'Dual Studio',
        domain: scenario.domain,
        aesthetic: scenario.aesthetic,
        layoutGrammar: scenario.layoutGrammar,
        motionArchetype: scenario.motionArchetype,
        polarity: 'dual-polarity',
      });
      const snippet = buildCliBootstrapSnippet({
        scenario,
        scope: 'greenfield',
        framework: 'react',
        assistant: 'claude',
        polarity: 'dual-polarity',
        brandName: 'Dual Studio',
        visitorAction: 'Start trial',
        guards: { noEmoji: true, strictContrast: true, mobileTouchAndZoom: true, respectReducedMotion: true },
        directionResult,
      });
      expect(snippet).toContain('--polarity dual');
      runBootstrapCommand(snippet, dirDual);
      expect(fs.statSync(path.join(dirDual, 'src/styles/precision-tokens.css')).isFile()).toBe(true);
      expect(fs.statSync(path.join(dirDual, 'src/styles/precision-modern-ui.css')).isFile()).toBe(true);
      expect(fs.statSync(path.join(dirDual, 'DESIGN.md')).isFile()).toBe(true);
      expect(fs.existsSync(path.join(dirDual, 'src/styles/tokens.css'))).toBe(false);
    } finally {
      fs.rmSync(dirDual, { recursive: true, force: true });
    }

    // 2. Greenfield light-only with custom --primary and --secondary
    const dirLight = fs.mkdtempSync(path.join(os.tmpdir(), 'plui-brief-cli-light-'));
    try {
      const directionResult = synthesizeEdgeDesignDirection({
        brand: 'Forest Light',
        domain: scenario.domain,
        aesthetic: scenario.aesthetic,
        layoutGrammar: scenario.layoutGrammar,
        motionArchetype: scenario.motionArchetype,
        polarity: 'light-only',
        primaryHex: '#1B4332',
        secondaryHex: '#2D6A4F',
      });
      const snippet = buildCliBootstrapSnippet({
        scenario,
        scope: 'greenfield',
        framework: 'react',
        assistant: 'claude',
        polarity: 'light-only',
        brandName: 'Forest Light',
        visitorAction: 'Book tour',
        primaryHex: '#1B4332',
        secondaryHex: '#2D6A4F',
        guards: { noEmoji: true, strictContrast: true, mobileTouchAndZoom: true, respectReducedMotion: true },
        directionResult,
      });
      runBootstrapCommand(snippet, dirLight);
      const css = fs.readFileSync(path.join(dirLight, 'src/styles/precision-tokens.css'), 'utf8');
      const designMd = fs.readFileSync(path.join(dirLight, 'DESIGN.md'), 'utf8');
      expect(css.toUpperCase()).toContain('#1B4332');
      expect(css.toUpperCase()).toContain('#2D6A4F');
      expect(designMd.toUpperCase()).toContain('#1B4332');
      expect(designMd.toUpperCase()).toContain('#2D6A4F');
    } finally {
      fs.rmSync(dirLight, { recursive: true, force: true });
    }

    // 3. Greenfield dark-only with adversarial brand name (no shell expansion)
    const dirAdversarial = fs.mkdtempSync(path.join(os.tmpdir(), 'plui-brief-cli-adv-'));
    try {
      const adversarialBrand = 'Tiem Sach $HOME `id` "A\'B"';
      const directionResult = synthesizeEdgeDesignDirection({
        brand: adversarialBrand,
        domain: scenario.domain,
        aesthetic: scenario.aesthetic,
        layoutGrammar: scenario.layoutGrammar,
        motionArchetype: scenario.motionArchetype,
        polarity: 'dark-only',
      });
      const snippet = buildCliBootstrapSnippet({
        scenario,
        scope: 'greenfield',
        framework: 'react',
        assistant: 'codex',
        polarity: 'dark-only',
        brandName: adversarialBrand,
        visitorAction: 'Browse catalog',
        guards: { noEmoji: true, strictContrast: true, mobileTouchAndZoom: true, respectReducedMotion: true },
        directionResult,
      });
      runBootstrapCommand(snippet, dirAdversarial);
      const designMd = fs.readFileSync(path.join(dirAdversarial, 'DESIGN.md'), 'utf8');
      expect(designMd).toContain(adversarialBrand);
    } finally {
      fs.rmSync(dirAdversarial, { recursive: true, force: true });
    }

    // 4. Brownfield dtcg-compiler.mjs --shadcn-compat
    const dirBrownfield = fs.mkdtempSync(path.join(os.tmpdir(), 'plui-brief-cli-brown-'));
    try {
      fs.mkdirSync(path.join(dirBrownfield, 'src'), { recursive: true });
      fs.writeFileSync(
        path.join(dirBrownfield, 'src/globals.css'),
        `:root {\n  --background: 0 0% 100%;\n  --foreground: 222.2 84% 4.9%;\n  --primary: 221.2 83.2% 53.3%;\n  --primary-foreground: 210 40% 98%;\n}\n`,
        'utf8'
      );
      const directionResult = synthesizeEdgeDesignDirection({
        brand: 'Brownfield Co',
        domain: scenario.domain,
        aesthetic: scenario.aesthetic,
        layoutGrammar: scenario.layoutGrammar,
        motionArchetype: scenario.motionArchetype,
        polarity: 'dual-polarity',
      });
      const snippet = buildCliBootstrapSnippet({
        scenario,
        scope: 'brownfield',
        framework: 'react',
        assistant: 'cursor',
        polarity: 'dual-polarity',
        brandName: 'Brownfield Co',
        visitorAction: 'Sign in',
        guards: { noEmoji: true, strictContrast: true, mobileTouchAndZoom: true, respectReducedMotion: true },
        directionResult,
      });
      runBootstrapCommand(snippet, dirBrownfield);
      const tokensPath = path.join(dirBrownfield, 'src/styles/tokens.css');
      expect(fs.statSync(tokensPath).isFile()).toBe(true);
      expect(fs.readFileSync(tokensPath, 'utf8')).toContain('/* shadcn/ui & Radix Compatibility Bridge */');
    } finally {
      fs.rmSync(dirBrownfield, { recursive: true, force: true });
    }
  });

  it('includes persistent rules and CLI bootstrap copy keys across all 6 locales', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const briefCopy = TOKENS_COPY[locale].brief;
      expect(briefCopy.rulesOutputTitle.trim().length).toBeGreaterThan(0);
      expect(briefCopy.rulesOutputHint.trim().length).toBeGreaterThan(0);
      expect(briefCopy.copyRulesPrefix.trim().length).toBeGreaterThan(0);
      expect(briefCopy.downloadRulesPrefix.trim().length).toBeGreaterThan(0);
      expect(briefCopy.cliOutputTitle.trim().length).toBeGreaterThan(0);
      expect(briefCopy.copyCliBtn.trim().length).toBeGreaterThan(0);
      expect(briefCopy.brownfieldTitle.trim().length).toBeGreaterThan(0);
      expect(briefCopy.loadSampleTailwindBtn.trim().length).toBeGreaterThan(0);
      expect(briefCopy.loadSampleCssBtn.trim().length).toBeGreaterThan(0);
      expect(briefCopy.extractDraftBtn.trim().length).toBeGreaterThan(0);
      expect(briefCopy.extractedSummaryPrefix.trim().length).toBeGreaterThan(0);
    }
  });

  it('extracts tailwind.config and globals.css into Draft state without eval and invalidates prior approval', () => {
    const adversarialTw = `
      function exploit() { process.exit(1); throw new Error('never'); }
      export default {
        theme: {
          extend: {
            colors: {
              brand: { DEFAULT: '#0069FF', 500: '#0069FF', 400: '#4D9AFF' },
              secondary: '221.2 83.2% 53.3%',
              background: '#FFFFFF',
              foreground: '#09090B',
            },
          },
        },
      };
    `;
    expect(isTailwindConfigSource(adversarialTw)).toBe(true);
    const twParsed = parseTailwindConfigTokens(adversarialTw);
    expect(twParsed.light.brandPrimary).toBe('#0069FF');
    expect(twParsed.light.brandSecondary).toBe('#2563EB');
    expect(extractTailwindConfigColors(SAMPLE_TAILWIND_CONFIG).light.brandPrimary).toBe('#0069FF');

    expect(detectBrownfieldSourceFormat(SAMPLE_TAILWIND_CONFIG, 'tailwind.config.ts')).toBe('tailwind-config');
    expect(detectBrownfieldSourceFormat(SAMPLE_GLOBALS_CSS, 'globals.css')).toBe('css');

    const twDraft = extractBrownfieldFromTailwindConfig(SAMPLE_TAILWIND_CONFIG);
    expect(twDraft.detectedFormat).toBe('tailwind-config');
    expect(twDraft.primaryHex).toBe('#0069FF');
    expect(twDraft.secondaryHex).toBe('#0EA5E9');
    expect(twDraft.polarity).toBe('light-only');

    const compiledCss = compileEdgeDtcgTokens({
      inputFormat: 'css',
      content: SAMPLE_GLOBALS_CSS,
      outputFormats: ['dtcg'],
    });
    const cssDraft = extractBrownfieldFromCompiledDtcg(
      compiledCss.outputs.dtcg as Record<string, unknown>,
      'css'
    );
    expect(cssDraft.detectedFormat).toBe('css');
    expect(cssDraft.polarity).toBe('dual-polarity');
    expect(cssDraft.primaryHex).toBeTruthy();

    // Verify extracting into Draft invalidates an existing ApprovedBriefSnapshot
    const scenario = BRIEF_SCENARIO_MAP['brownfield-polish'];
    const baseDraft: BriefDraftInput = {
      scenarioId: scenario.id,
      scope: 'brownfield',
      framework: 'react',
      assistant: 'claude',
      polarity: 'dual-polarity',
      brandName: 'Acme Studio',
      visitorAction: 'Sign in',
      primaryHex: '#1B4332',
      guards: {
        noEmoji: true,
        strictContrast: true,
        mobileTouchAndZoom: true,
        respectReducedMotion: true,
      },
    };
    const directionResult = synthesizeEdgeDesignDirection({
      brand: 'Acme Studio',
      domain: scenario.domain,
      aesthetic: scenario.aesthetic,
      layoutGrammar: scenario.layoutGrammar,
      motionArchetype: scenario.motionArchetype,
      polarity: 'dual-polarity',
      primaryHex: '#1B4332',
    });
    const snapshot = createApprovedBriefSnapshot(
      {
        scenario,
        scope: 'brownfield',
        framework: 'react',
        assistant: 'claude',
        polarity: 'dual-polarity',
        brandName: 'Acme Studio',
        visitorAction: 'Sign in',
        primaryHex: '#1B4332',
        guards: baseDraft.guards,
        directionResult,
      },
      computeBriefFingerprint(baseDraft)
    );
    expect(isApprovedSnapshotCurrent(snapshot, baseDraft)).toBe(true);

    const afterExtractDraft: BriefDraftInput = {
      ...baseDraft,
      primaryHex: twDraft.primaryHex,
      secondaryHex: twDraft.secondaryHex,
      polarity: twDraft.polarity,
    };
    expect(isApprovedSnapshotCurrent(snapshot, afterExtractDraft)).toBe(false);
  });

  it('excludes brownfield componentsInventory guardrail when scope is greenfield', () => {
    const scenario = BRIEF_SCENARIO_MAP['brownfield-polish'];
    const extracted = extractBrownfieldFromComponentsJson(
      JSON.stringify({
        style: 'new-york',
        aliases: { ui: '@/components/ui' },
        iconLibrary: 'lucide',
      })
    );
    const inventory = extracted.componentsInventory;
    expect(inventory?.valid).toBe(true);

    const directionResult = synthesizeEdgeDesignDirection({
      brand: 'Greenfield App',
      domain: scenario.domain,
      aesthetic: scenario.aesthetic,
      layoutGrammar: scenario.layoutGrammar,
      motionArchetype: scenario.motionArchetype,
      polarity: 'light-only',
      primaryHex: '#2563EB',
    });

    const greenfieldInput = {
      scenario,
      scope: 'greenfield' as const,
      framework: 'react' as const,
      assistant: 'claude' as const,
      polarity: 'light-only' as const,
      brandName: 'Greenfield App',
      visitorAction: 'Sign up',
      primaryHex: '#2563EB',
      guards: {
        noEmoji: true,
        strictContrast: true,
        mobileTouchAndZoom: true,
        respectReducedMotion: true,
      },
      directionResult,
      componentsInventory: inventory,
    };

    const greenfieldSnap = createApprovedBriefSnapshot(
      greenfieldInput,
      computeBriefFingerprint({
        scenarioId: scenario.id,
        scope: 'greenfield',
        framework: 'react',
        assistant: 'claude',
        polarity: 'light-only',
        brandName: 'Greenfield App',
        visitorAction: 'Sign up',
        primaryHex: '#2563EB',
        guards: greenfieldInput.guards,
        componentsInventory: inventory,
      })
    );
    expect(greenfieldSnap.approvedPrompt).not.toContain('Existing UI Components Inventory');
    expect(greenfieldSnap.designMd).not.toContain('Existing UI Components Inventory');
    expect(greenfieldSnap.persistentRule.content).not.toContain('Existing UI Components Inventory');

    const brownfieldSnap = createApprovedBriefSnapshot(
      { ...greenfieldInput, scope: 'brownfield' },
      computeBriefFingerprint({
        scenarioId: scenario.id,
        scope: 'brownfield',
        framework: 'react',
        assistant: 'claude',
        polarity: 'light-only',
        brandName: 'Greenfield App',
        visitorAction: 'Sign up',
        primaryHex: '#2563EB',
        guards: greenfieldInput.guards,
        componentsInventory: inventory,
      })
    );
    expect(brownfieldSnap.approvedPrompt).toContain('Existing UI Components Inventory');
    expect(brownfieldSnap.designMd).toContain('Existing UI Components Inventory');
    expect(brownfieldSnap.persistentRule.content).toContain('Existing UI Components Inventory');
  });

  it('preserves Vue and Svelte framework choices for non-React components.json and across brownfield -> greenfield -> brownfield', () => {
    const vueComponentsJson = JSON.stringify({
      style: 'new-york',
      tsx: false,
      tailwind: { baseColor: 'zinc' },
      aliases: { components: '@/components', utils: '@/lib/utils', ui: '@/components/ui' },
    });
    const svelteComponentsJson = JSON.stringify({
      style: 'default',
      tailwind: { baseColor: 'slate' },
      aliases: { components: '$lib/components', utils: '$lib/utils' },
    });
    const reactComponentsJson = JSON.stringify({
      style: 'new-york',
      rsc: true,
      tsx: true,
      tailwind: { baseColor: 'neutral' },
      aliases: { components: '@/components', utils: '@/lib/utils' },
    });

    const vueExtracted = extractBrownfieldFromComponentsJson(vueComponentsJson);
    expect(vueExtracted.componentsInventory?.valid).toBe(true);
    expect(vueExtracted.frameworkHint).toBeUndefined();

    const svelteExtracted = extractBrownfieldFromComponentsJson(svelteComponentsJson);
    expect(svelteExtracted.componentsInventory?.valid).toBe(true);
    expect(svelteExtracted.frameworkHint).toBeUndefined();

    const reactExtracted = extractBrownfieldFromComponentsJson(reactComponentsJson);
    expect(reactExtracted.componentsInventory?.valid).toBe(true);
    expect(reactExtracted.frameworkHint).toBe('react');

    // Simulate user choosing 'vue' in brownfield mode, extracting vue components.json,
    // toggling brownfield -> greenfield -> brownfield, and verifying framework + inventory survive.
    const scenario = BRIEF_SCENARIO_MAP['saas-pricing'];
    const directionResult = synthesizeEdgeDesignDirection({
      brand: 'Vue SaaS',
      domain: scenario.domain,
      aesthetic: scenario.aesthetic,
      layoutGrammar: scenario.layoutGrammar,
      motionArchetype: scenario.motionArchetype,
      polarity: 'light-only',
      primaryHex: '#2563EB',
    });

    const baseDraft = {
      scenario,
      scope: 'brownfield' as const,
      framework: vueExtracted.frameworkHint ?? ('vue' as const),
      assistant: 'claude' as const,
      polarity: 'light-only' as const,
      brandName: 'Vue SaaS',
      visitorAction: 'Start trial',
      primaryHex: '#2563EB',
      guards: {
        noEmoji: true,
        strictContrast: true,
        mobileTouchAndZoom: true,
        respectReducedMotion: true,
      },
      directionResult,
      componentsInventory: vueExtracted.componentsInventory,
    };

    const greenfieldDraft = { ...baseDraft, scope: 'greenfield' as const };
    const roundTrippedBrownfield = { ...greenfieldDraft, scope: 'brownfield' as const };

    expect(roundTrippedBrownfield.framework).toBe('vue');
    expect(roundTrippedBrownfield.componentsInventory).toEqual(vueExtracted.componentsInventory);

    const fp = computeBriefFingerprint({
      scenarioId: scenario.id,
      scope: roundTrippedBrownfield.scope,
      framework: roundTrippedBrownfield.framework,
      assistant: roundTrippedBrownfield.assistant,
      polarity: roundTrippedBrownfield.polarity,
      brandName: roundTrippedBrownfield.brandName,
      visitorAction: roundTrippedBrownfield.visitorAction,
      primaryHex: roundTrippedBrownfield.primaryHex,
      guards: roundTrippedBrownfield.guards,
      componentsInventory: roundTrippedBrownfield.componentsInventory,
    });
    const snap = createApprovedBriefSnapshot(roundTrippedBrownfield, fp);
    expect(snap.approvedPrompt).toContain('- Target Framework: Vue');
    expect(snap.approvedPrompt).toContain('?framework=vue');
    expect(snap.approvedPrompt).toContain('Existing UI Components Inventory');
  });

  it('uses imported components.json tailwind.css in brownfield CLI snippet and rejects unsafe paths', () => {
    const scenario = BRIEF_SCENARIO_MAP['brownfield-polish'];
    const directionResult = synthesizeEdgeDesignDirection({
      brand: 'App Router Co',
      domain: scenario.domain,
      aesthetic: scenario.aesthetic,
      layoutGrammar: scenario.layoutGrammar,
      motionArchetype: scenario.motionArchetype,
      polarity: 'dual-polarity',
    });

    const validImported = extractBrownfieldFromComponentsJson(
      JSON.stringify({
        style: 'new-york',
        tailwind: { css: 'app/globals.css' },
        aliases: { ui: '@/components/ui' },
      })
    );
    const validSnippet = buildCliBootstrapSnippet({
      scenario,
      scope: 'brownfield',
      framework: 'react',
      assistant: 'claude',
      polarity: 'dual-polarity',
      brandName: 'App Router Co',
      visitorAction: 'Sign in',
      guards: { noEmoji: true, strictContrast: true, mobileTouchAndZoom: true, respectReducedMotion: true },
      directionResult,
      componentsInventory: validImported.componentsInventory,
    });
    expect(validSnippet).toContain("--input './app/globals.css'");

    const unsafeImported = extractBrownfieldFromComponentsJson(
      JSON.stringify({
        style: 'new-york',
        tailwind: { css: '../outside/secret.css' },
        aliases: { ui: '@/components/ui' },
      })
    );
    const unsafeSnippet = buildCliBootstrapSnippet({
      scenario,
      scope: 'brownfield',
      framework: 'react',
      assistant: 'claude',
      polarity: 'dual-polarity',
      brandName: 'App Router Co',
      visitorAction: 'Sign in',
      guards: { noEmoji: true, strictContrast: true, mobileTouchAndZoom: true, respectReducedMotion: true },
      directionResult,
      componentsInventory: unsafeImported.componentsInventory,
    });
    expect(unsafeSnippet).toContain('--input ./src/globals.css');
    expect(unsafeSnippet).not.toContain('outside/secret.css');
  });

  it('grounds Domain-Artifact in BRIEF_SCENARIOS, URL search params (da max 120 chars), and exported artifacts', () => {
    for (const spec of BRIEF_SCENARIOS) {
      expect(typeof spec.defaultArtifact).toBe('string');
      expect(spec.defaultArtifact.trim().length).toBeGreaterThan(10);
    }

    const overlong = '  Split-pane\n\tinspector   ' + 'x'.repeat(140);
    const params = encodeBriefToSearchParams({
      scenarioId: 'admin-ops',
      scope: 'greenfield',
      framework: 'react',
      assistant: 'claude',
      polarity: 'dark-only',
      brandName: 'Ops Co',
      visitorAction: 'Triage urgent queue',
      primaryArtifact: overlong,
      guards: { noEmoji: true, strictContrast: true, mobileTouchAndZoom: true, respectReducedMotion: true },
    });
    const rawDa = params.get('da') ?? '';
    expect(rawDa.length).toBe(120);
    expect(rawDa).not.toMatch(/[\n\t]/);

    const decoded = decodeBriefFromSearchParams(params);
    expect(decoded.scenarioId).toBe('admin-ops');
    expect(decoded.primaryArtifact).toBe(rawDa);

    const scenario = BRIEF_SCENARIO_MAP['admin-ops'];
    const directionResult = synthesizeEdgeDesignDirection({
      brand: 'Ops Co',
      domain: scenario.domain,
      aesthetic: scenario.aesthetic,
      layoutGrammar: scenario.layoutGrammar,
      motionArchetype: scenario.motionArchetype,
      polarity: 'dark-only',
    });
    const draft: BriefDraftInput = {
      scenarioId: 'admin-ops',
      scope: 'greenfield',
      framework: 'react',
      assistant: 'claude',
      polarity: 'dark-only',
      brandName: 'Ops Co',
      visitorAction: 'Triage urgent queue',
      primaryArtifact: 'Split-pane operational triage queue',
      guards: { noEmoji: true, strictContrast: true, mobileTouchAndZoom: true, respectReducedMotion: true },
    };
    const snap = createApprovedBriefSnapshot(
      {
        scenario,
        scope: draft.scope,
        framework: draft.framework,
        assistant: draft.assistant,
        polarity: draft.polarity,
        brandName: draft.brandName,
        visitorAction: draft.visitorAction,
        primaryArtifact: draft.primaryArtifact,
        guards: draft.guards,
        directionResult,
      },
      computeBriefFingerprint(draft)
    );
    expect(snap.approvedPrompt).toContain('Primary Domain Artifact: Split-pane operational triage queue');
    expect(snap.approvedPrompt).toContain('generic 3-column SaaS feature card grids');
    expect(snap.designMd).toContain('Primary Domain Artifact: Split-pane operational triage queue');
    expect(isApprovedSnapshotCurrent(snap, draft)).toBe(true);
    expect(isApprovedSnapshotCurrent(snap, { ...draft, primaryArtifact: 'Another artifact' })).toBe(false);
  });

  it('recommends brief presets from bilingual EN/VI plain-language intent and keeps all 6 locales complete', () => {
    const ops = recommendBriefFromIntent('Linear-style dark ops triage queue');
    expect(ops.scenarioId).toBe('admin-ops');
    expect(ops.polarity).toBe('dark-only');
    expect(ops.aesthetic).toBe('high-craft-monochrome');
    expect(ops.confidence).toBeGreaterThan(0.5);

    const viBooking = recommendBriefFromIntent('Đặt lịch phòng khám ấm áp');
    expect(viBooking.scenarioId).toBe('local-booking');
    expect(viBooking.polarity).toBe('light-only');
    expect(viBooking.recommendedRecipes).toContain('pricing-and-booking-trust');

    const fallback = recommendBriefFromIntent('');
    expect(fallback.scenarioId).toBe('saas-pricing');
    expect(fallback.confidence).toBe(0.35);

    for (const loc of SUPPORTED_LOCALES) {
      expect(TOKENS_COPY[loc].brief.intentTitle.length).toBeGreaterThan(3);
      expect(TOKENS_COPY[loc].brief.intentSamples).toHaveLength(4);
      expect(TOKENS_COPY[loc].brief.dualPreviewTitle.length).toBeGreaterThan(3);
      expect(TOKENS_COPY[loc].brief.dualPreviewSubtitle.length).toBeGreaterThan(5);
      expect(TOKENS_COPY[loc].brief.downloadHtmlPreviewBtn.length).toBeGreaterThan(5);
      expect(TOKENS_COPY[loc].brief.mobileViewportLabel).toContain('375px');
      expect(TOKENS_COPY[loc].brief.desktopViewportLabel).toContain('1440px');
    }
  });
});
