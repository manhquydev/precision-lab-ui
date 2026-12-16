import type { SynthesizedDesignDirection } from '@/server/edge-mcp';

export type BriefScenarioId =
  | 'saas-pricing'
  | 'local-booking'
  | 'admin-ops'
  | 'ai-workspace'
  | 'auth-settings'
  | 'docs-editorial'
  | 'brownfield-polish';

export type BriefScope = 'brownfield' | 'greenfield';
export type BriefFramework = 'react' | 'vue' | 'svelte' | 'web-components';
export type BriefAssistant = 'claude' | 'cursor' | 'codex' | 'antigravity';
export type BriefPolarity = 'light-only' | 'dark-only' | 'dual-polarity';

export interface BriefGuards {
  noEmoji: boolean;
  strictContrast: boolean;
  mobileTouchAndZoom: boolean;
  respectReducedMotion: boolean;
}

export interface BriefScenarioSpec {
  id: BriefScenarioId;
  domain: string;
  aesthetic: string;
  layoutGrammar: string;
  motionArchetype: string;
  defaultPolarity: BriefPolarity;
  recommendedRecipes: readonly string[];
}

export const BRIEF_SCENARIOS: readonly BriefScenarioSpec[] = [
  {
    id: 'saas-pricing',
    domain: 'saas-platform',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'asymmetric-split',
    motionArchetype: 'calm-zero-motion',
    defaultPolarity: 'dual-polarity',
    recommendedRecipes: ['pricing-and-booking-trust', 'adaptive-bento-grid', 'navigation-chrome', 'footer-architectures'],
  },
  {
    id: 'local-booking',
    domain: 'hospitality-booking',
    aesthetic: 'warm-organic',
    layoutGrammar: 'narrative-scroll',
    motionArchetype: 'parallax-depth-2_5d',
    defaultPolarity: 'light-only',
    recommendedRecipes: ['pricing-and-booking-trust', 'form-validation-kit', 'bottom-sheet', 'footer-architectures'],
  },
  {
    id: 'admin-ops',
    domain: 'enterprise-operations',
    aesthetic: 'high-craft-monochrome',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'tactical-canvas-2d',
    defaultPolarity: 'dark-only',
    recommendedRecipes: ['admin-data-table', 'admin-surface-patterns', 'accessible-combobox', 'command-palette', 'onboarding-and-async-states'],
  },
  {
    id: 'ai-workspace',
    domain: 'ai-workbench',
    aesthetic: 'spatial-bento',
    layoutGrammar: 'bento-modular',
    motionArchetype: 'tactical-canvas-2d',
    defaultPolarity: 'dark-only',
    recommendedRecipes: ['ai-agent-surface', 'command-palette', 'loading-system', 'feedback-primitives', 'upload-and-media-dropzone'],
  },
  {
    id: 'auth-settings',
    domain: 'identity-security',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    defaultPolarity: 'dual-polarity',
    recommendedRecipes: ['auth-and-settings-flow', 'form-validation-kit', 'tabs-and-accordion', 'feedback-primitives'],
  },
  {
    id: 'docs-editorial',
    domain: 'developer-documentation',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    defaultPolarity: 'dual-polarity',
    recommendedRecipes: ['navigation-chrome', 'tabs-and-accordion', 'command-palette', 'footer-architectures'],
  },
  {
    id: 'brownfield-polish',
    domain: 'existing-product-modernization',
    aesthetic: 'high-craft-monochrome',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'calm-zero-motion',
    defaultPolarity: 'dual-polarity',
    recommendedRecipes: ['navigation-chrome', 'form-validation-kit', 'feedback-primitives', 'loading-system', 'onboarding-and-async-states', 'upload-and-media-dropzone'],
  },
] as const;

export const BRIEF_SCENARIO_MAP: Record<BriefScenarioId, BriefScenarioSpec> = Object.fromEntries(
  BRIEF_SCENARIOS.map((s) => [s.id, s])
) as Record<BriefScenarioId, BriefScenarioSpec>;

export const ASSISTANT_LABELS: Record<BriefAssistant, string> = {
  claude: 'Claude Code',
  cursor: 'Cursor',
  codex: 'Codex',
  antigravity: 'Antigravity',
};

export const FRAMEWORK_LABELS: Record<BriefFramework, string> = {
  react: 'React',
  vue: 'Vue',
  svelte: 'Svelte',
  'web-components': 'Web Components',
};

export function isValidHexColor(value: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

export interface BuildApprovedPromptInput {
  scenario: BriefScenarioSpec;
  scope: BriefScope;
  framework: BriefFramework;
  assistant: BriefAssistant;
  polarity: BriefPolarity;
  brandName: string;
  visitorAction: string;
  primaryHex?: string;
  secondaryHex?: string;
  guards: BriefGuards;
  directionResult: SynthesizedDesignDirection;
}

export function buildApprovedAiPrompt(input: BuildApprovedPromptInput): string {
  const brand = input.brandName.trim() || input.directionResult.direction.brand;
  const action = input.visitorAction.trim() || 'Complete primary onboarding or core workflow';
  const assistantName = ASSISTANT_LABELS[input.assistant];
  const frameworkName = FRAMEWORK_LABELS[input.framework];
  const { direction, palette, cssTokens, antiCookieCutterNotes } = input.directionResult;

  const activePalette =
    input.polarity === 'dark-only'
      ? palette.dark
      : input.polarity === 'light-only'
        ? palette.light
        : (palette.light ?? palette.dark);

  const scopeDirective =
    input.scope === 'brownfield'
      ? 'Brownfield mode: preserve all existing business logic, API contracts, routes, and state management. Upgrade only visual tokens, layout hierarchy, typography, and accessible interactive states.'
      : 'Greenfield mode: scaffold clean, modular UI components with semantic CSS variables, strict TypeScript types, and zero placeholder scaffolding.';

  const guardLines: string[] = [];
  if (input.guards.noEmoji) {
    guardLines.push('- Zero UI emojis: use crisp 1.6-2px stroke Lucide/SVG icons only.');
  }
  if (input.guards.strictContrast) {
    guardLines.push('- WCAG 2.2 AA contrast: >= 4.5:1 body text, >= 3.0:1 UI/large text, verified primary/secondary foreground ink.');
  }
  if (input.guards.mobileTouchAndZoom) {
    guardLines.push('- Mobile ergonomics: minimum 44x44px (`min-h-11`) touch targets and `text-base md:text-sm` (>= 16px on mobile) on all form inputs/selects.');
  }
  if (input.guards.respectReducedMotion) {
    guardLines.push('- Motion safety: wrap transitions/animations in `prefers-reduced-motion: reduce` guards.');
  }

  const lines = [
    `# Approved UI Engineering Brief (${assistantName})`,
    ``,
    `## 1. Project & Outcome Contract`,
    `- Brand / Project: ${brand}`,
    `- Scenario: ${input.scenario.id} (domain: ${direction.domain})`,
    `- Primary Visitor Action: ${action}`,
    `- Target Framework: ${frameworkName}`,
    `- Delivery Scope: ${scopeDirective}`,
    ``,
    `## 2. Locked Design Direction`,
    `- Aesthetic Archetype: ${direction.aestheticLabel} (\`${direction.aesthetic}\`)`,
    `- Layout Grammar: ${direction.layoutLabel} (\`${direction.layoutGrammar}\`)`,
    `- Motion Archetype: ${direction.motionLabel} (\`${direction.motionArchetype}\`)`,
    `- Theme Polarity: \`${direction.polarity}\``,
    input.primaryHex ? `- Custom Primary Brand Hex: \`${direction.primaryHex ?? input.primaryHex}\`` : `- Synthesized Hue: ${direction.hue}deg`,
    input.secondaryHex ? `- Custom Secondary Brand Hex: \`${direction.secondaryHex ?? input.secondaryHex}\`` : `- Secondary Hue: ${direction.secondaryHue}deg`,
    activePalette
      ? `- Verified Primary Surface: \`${activePalette.primary}\` with foreground \`${activePalette.primaryForeground}\` on canvas \`${activePalette.canvas}\``
      : '',
    `- Recommended Precision Lab Recipes: ${input.scenario.recommendedRecipes.map((r) => `\`${r}\``).join(', ')}`,
    `- Recipe Registry Endpoints (${frameworkName}): ${input.scenario.recommendedRecipes.map((r) => `\`/r/${r}.json?framework=${input.framework}\``).join(', ')}`,
    ``,
    `## 3. Anti-Slop & Accessibility Guards`,
    ...(guardLines.length > 0 ? guardLines : ['- Follow Precision Lab Layer 1 invariant laws and WCAG 2.2 AA contrast.']),
    ...antiCookieCutterNotes.map((note) => `- ${note}`),
    ``,
    `## 4. Approved CSS Tokens`,
    `\`\`\`css`,
    cssTokens,
    `\`\`\``,
    ``,
    `## 5. Verification Before Reporting Done`,
    `- Verify 0 horizontal overflow at 375px mobile and 1440px desktop viewports.`,
    `- Verify keyboard focus-visible rings on all interactive controls and zero console/runtime errors.`,
  ];

  return lines.filter((line) => line !== '').join('\n');
}
