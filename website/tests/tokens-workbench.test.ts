import { describe, expect, it } from 'vitest';
import { HOME_COPY } from '../src/components/home/home-copy';
import {
  BRIEF_SCENARIOS,
  BRIEF_SCENARIO_MAP,
  buildApprovedAiPrompt,
  buildCliBootstrapSnippet,
  buildPersistentAgentRules,
} from '../src/components/tokens/brief-builder';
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
    expect(BRIEF_SCENARIOS).toHaveLength(7);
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
    expect(greenfieldCli).toContain('--brand "Orbit AI"');
    expect(greenfieldCli).toContain('audit-ui.mjs ./src --ux --repair-prompt --agent claude --strict');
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
    }
  });
});
