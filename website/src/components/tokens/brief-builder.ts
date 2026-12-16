import type { SynthesizedDesignDirection } from '@/server/edge-mcp';

export type BriefScenarioId =
  | 'saas-pricing'
  | 'local-booking'
  | 'admin-ops'
  | 'ai-workspace'
  | 'auth-settings'
  | 'docs-editorial'
  | 'brownfield-polish'
  | 'custom';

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
  {
    id: 'custom',
    domain: 'custom-web-application',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'asymmetric-split',
    motionArchetype: 'calm-zero-motion',
    defaultPolarity: 'dual-polarity',
    recommendedRecipes: ['navigation-chrome', 'form-validation-kit', 'feedback-primitives', 'footer-architectures'],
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

/**
 * Strips control characters/newlines and wraps a string in POSIX single quotes
 * so shell metacharacters ($, backticks, quotes) are never expanded.
 */
export function quotePosixShellArg(raw: string): string {
  const sanitized = raw.replace(/[\x00-\x1F\x7F]+/g, ' ').trim();
  return `'${sanitized.replace(/'/g, `'\\''`)}'`;
}

/**
 * Maps BriefPolarity to init-tokens.mjs --polarity CLI argument values.
 */
export function toInitTokensPolarity(polarity: BriefPolarity): 'dual' | 'dark-only' | 'light-only' {
  if (polarity === 'dual-polarity') return 'dual';
  return polarity;
}

export interface BriefDraftInput {
  scenarioId: BriefScenarioId;
  customAesthetic?: string;
  customLayoutGrammar?: string;
  scope: BriefScope;
  framework: BriefFramework;
  assistant: BriefAssistant;
  polarity: BriefPolarity;
  brandName: string;
  visitorAction: string;
  primaryHex?: string;
  secondaryHex?: string;
  guards: BriefGuards;
}

export interface BuildApprovedPromptInput {
  scenario: BriefScenarioSpec;
  customAesthetic?: string;
  customLayoutGrammar?: string;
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

export interface PersistentAgentRuleArtifact {
  filename: string;
  targetPath: string;
  label: string;
  content: string;
}

export interface ApprovedBriefSnapshot {
  readonly fingerprint: string;
  readonly directionResult: SynthesizedDesignDirection;
  readonly approvedPrompt: string;
  readonly designMd: string;
  readonly persistentRule: PersistentAgentRuleArtifact;
  readonly cliSnippet: string;
}

/**
 * Computes a deterministic fingerprint over all draft fields that affect synthesized or exported brief artifacts.
 */
export function computeBriefFingerprint(draft: BriefDraftInput): string {
  return JSON.stringify({
    scenarioId: draft.scenarioId,
    customAesthetic: draft.scenarioId === 'custom' ? (draft.customAesthetic ?? '') : '',
    customLayoutGrammar: draft.scenarioId === 'custom' ? (draft.customLayoutGrammar ?? '') : '',
    scope: draft.scope,
    framework: draft.framework,
    assistant: draft.assistant,
    polarity: draft.polarity,
    brandName: draft.brandName.trim(),
    visitorAction: draft.visitorAction.trim(),
    primaryHex: draft.primaryHex?.trim().toUpperCase() || '',
    secondaryHex: draft.secondaryHex?.trim().toUpperCase() || '',
    guards: {
      noEmoji: Boolean(draft.guards.noEmoji),
      strictContrast: Boolean(draft.guards.strictContrast),
      mobileTouchAndZoom: Boolean(draft.guards.mobileTouchAndZoom),
      respectReducedMotion: Boolean(draft.guards.respectReducedMotion),
    },
  });
}

function buildGuardLines(guards: BriefGuards): string[] {
  const lines: string[] = [];
  if (guards.noEmoji) {
    lines.push('- Zero UI emojis: use crisp 1.6-2px stroke Lucide/SVG icons only.');
  }
  if (guards.strictContrast) {
    lines.push('- WCAG 2.2 AA contrast: >= 4.5:1 body text, >= 3.0:1 UI/large text, verified primary/secondary foreground ink.');
  }
  if (guards.mobileTouchAndZoom) {
    lines.push('- Mobile ergonomics: minimum 44x44px (`min-h-11`) touch targets and `text-base md:text-sm` (>= 16px on mobile) on all form inputs/selects.');
  }
  if (guards.respectReducedMotion) {
    lines.push('- Motion safety: wrap transitions/animations in `prefers-reduced-motion: reduce` guards.');
  }
  return lines;
}

function resolveBriefContext(input: BuildApprovedPromptInput) {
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

  const guardLines = buildGuardLines(input.guards);

  return {
    brand,
    action,
    assistantName,
    frameworkName,
    direction,
    activePalette,
    cssTokens,
    antiCookieCutterNotes,
    scopeDirective,
    guardLines,
  };
}

/**
 * Generates an Approved AI Prompt from the selected Brief configuration and synthesized direction.
 */
export function buildApprovedAiPrompt(input: BuildApprovedPromptInput): string {
  const {
    brand,
    action,
    assistantName,
    frameworkName,
    direction,
    activePalette,
    cssTokens,
    antiCookieCutterNotes,
    scopeDirective,
    guardLines,
  } = resolveBriefContext(input);

  const lines = [
    `# Approved UI Engineering Brief (${assistantName})`,
    ``,
    `## 1. Project & Outcome Contract`,
    `- Approval Status: User-approved brief snapshot (complete; apply directly without re-asking locked decisions)`,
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

/**
 * Generates a persistent repository AI rule file (.cursor/rules/precision-ui.mdc, CLAUDE.md, or AGENTS.md)
 * locking the approved direction, polarity, tokens, guards, recipes, and audit-ui verification step.
 */
export function buildPersistentAgentRules(input: BuildApprovedPromptInput): PersistentAgentRuleArtifact {
  const {
    brand,
    action,
    assistantName,
    frameworkName,
    direction,
    activePalette,
    cssTokens,
    antiCookieCutterNotes,
    scopeDirective,
    guardLines,
  } = resolveBriefContext(input);

  const contractSections = [
    `## UI Design & Accessibility Contract (${brand})`,
    ``,
    `- Scenario: \`${input.scenario.id}\` (domain: \`${direction.domain}\`)`,
    `- Primary Visitor Action: ${action}`,
    `- Target Framework: ${frameworkName}`,
    `- Delivery Scope: ${scopeDirective}`,
    ``,
    `### Locked Direction & Polarity`,
    `- Aesthetic Archetype: ${direction.aestheticLabel} (\`${direction.aesthetic}\`)`,
    `- Layout Grammar: ${direction.layoutLabel} (\`${direction.layoutGrammar}\`)`,
    `- Motion Archetype: ${direction.motionLabel} (\`${direction.motionArchetype}\`)`,
    `- Theme Polarity: \`${direction.polarity}\``,
    input.primaryHex ? `- Custom Primary Brand Hex: \`${direction.primaryHex ?? input.primaryHex}\`` : `- Synthesized Hue: ${direction.hue}deg`,
    input.secondaryHex ? `- Custom Secondary Brand Hex: \`${direction.secondaryHex ?? input.secondaryHex}\`` : `- Secondary Hue: ${direction.secondaryHue}deg`,
    activePalette
      ? `- Verified Primary Surface: \`${activePalette.primary}\` (foreground \`${activePalette.primaryForeground}\`, canvas \`${activePalette.canvas}\`)`
      : '',
    `- Recommended Recipes: ${input.scenario.recommendedRecipes.map((r) => `\`${r}\``).join(', ')}`,
    ``,
    `### Accessibility & Anti-Slop Guards`,
    ...(guardLines.length > 0 ? guardLines : ['- Follow Precision Lab Layer 1 invariant laws and WCAG 2.2 AA contrast.']),
    ...antiCookieCutterNotes.map((note) => `- ${note}`),
    ``,
    `### Approved CSS Tokens`,
    `\`\`\`css`,
    cssTokens,
    `\`\`\``,
    ``,
    `### Mandatory Verification`,
    `Run before reporting UI work complete:`,
    `\`\`\`bash`,
    `node .agents/skills/precision-lab-ui/scripts/audit-ui.mjs ./src --ux --strict`,
    `\`\`\``,
  ]
    .filter((line) => line !== '')
    .join('\n');

  if (input.assistant === 'cursor') {
    const frontmatter = [
      `---`,
      `description: Precision Lab UI design, accessibility, and token contract for ${brand}`,
      `globs: "**/*.{tsx,jsx,vue,svelte,css,html}"`,
      `alwaysApply: false`,
      `---`,
      ``,
    ].join('\n');

    return {
      filename: 'precision-ui.mdc',
      targetPath: '.cursor/rules/precision-ui.mdc',
      label: `${assistantName} Rule (.cursor/rules/precision-ui.mdc)`,
      content: `${frontmatter}${contractSections}`,
    };
  }

  if (input.assistant === 'claude') {
    return {
      filename: 'CLAUDE.md',
      targetPath: 'CLAUDE.md',
      label: `${assistantName} Contract (CLAUDE.md)`,
      content: contractSections,
    };
  }

  return {
    filename: 'AGENTS.md',
    targetPath: 'AGENTS.md',
    label: `${assistantName} Contract (AGENTS.md)`,
    content: contractSections,
  };
}

/**
 * Generates copy-ready terminal commands to install the skill, bootstrap tokens, and run strict UX/UI audit.
 */
export function buildCliBootstrapSnippet(input: BuildApprovedPromptInput): string {
  const brand = input.brandName.trim() || input.directionResult.direction.brand || 'Precision Lab';
  const quotedBrand = quotePosixShellArg(brand);
  const primaryFlag =
    input.primaryHex && isValidHexColor(input.primaryHex)
      ? ` --primary ${quotePosixShellArg(input.primaryHex.trim().toUpperCase())}`
      : '';
  const secondaryFlag =
    input.secondaryHex && isValidHexColor(input.secondaryHex)
      ? ` --secondary ${quotePosixShellArg(input.secondaryHex.trim().toUpperCase())}`
      : '';

  const tokenBootstrapCmd =
    input.scope === 'brownfield'
      ? `node .agents/skills/precision-lab-ui/scripts/dtcg-compiler.mjs --input ./src/globals.css --out ./src/styles/tokens.css --brand ${quotedBrand} --shadcn-compat`
      : `node .agents/skills/precision-lab-ui/scripts/init-tokens.mjs --brand ${quotedBrand} --polarity ${toInitTokensPolarity(input.polarity)}${primaryFlag}${secondaryFlag} --out ./src/styles --design-doc ./DESIGN.md`;

  return [
    `# 1. Install Precision Lab UI skill`,
    `npx skills add manhquydev/precision-lab-ui`,
    ``,
    `# 2. Bootstrap semantic CSS tokens (${input.scope})`,
    tokenBootstrapCmd,
    ``,
    `# 3. Run strict UX & accessibility audit with repair prompt`,
    `node .agents/skills/precision-lab-ui/scripts/audit-ui.mjs ./src --ux --repair-prompt --agent ${input.assistant} --strict`,
  ].join('\n');
}

/**
 * Builds an immutable ApprovedBriefSnapshot containing all 4 synchronized export artifacts.
 */
export function createApprovedBriefSnapshot(
  input: BuildApprovedPromptInput,
  fingerprint: string
): ApprovedBriefSnapshot {
  const approvedPrompt = buildApprovedAiPrompt(input);
  const designMd = input.directionResult.designMd;
  const persistentRule = Object.freeze(buildPersistentAgentRules(input));
  const cliSnippet = buildCliBootstrapSnippet(input);

  return Object.freeze({
    fingerprint,
    directionResult: input.directionResult,
    approvedPrompt,
    designMd,
    persistentRule,
    cliSnippet,
  });
}

/**
 * Returns true only when a non-null ApprovedBriefSnapshot matches the current draft fingerprint.
 */
export function isApprovedSnapshotCurrent(
  snapshot: ApprovedBriefSnapshot | null,
  currentDraft: BriefDraftInput
): boolean {
  if (!snapshot) return false;
  return snapshot.fingerprint === computeBriefFingerprint(currentDraft);
}
