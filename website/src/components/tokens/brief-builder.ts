import type { SynthesizedDesignDirection } from '@/server/edge-mcp';
import {
  extractTailwindConfigColors,
  isTailwindConfigSource,
} from '@/lib/tailwind-config-extractor';
import {
  isComponentsJsonSource,
  parseComponentsJsonInventory,
  type ComponentsJsonInventory,
} from '@/lib/components-json-importer';
import {
  extractBrandTokensFromWebSource,
  type BrandFontScale,
  type ContrastRepair,
} from '@/lib/brand-extractor';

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
  defaultArtifact: string;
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
    defaultArtifact: 'Interactive billing tier comparator with annual/monthly toggle and live seat calculator',
    recommendedRecipes: ['pricing-and-booking-trust', 'adaptive-bento-grid', 'navigation-chrome', 'footer-architectures'],
  },
  {
    id: 'local-booking',
    domain: 'hospitality-booking',
    aesthetic: 'warm-organic',
    layoutGrammar: 'narrative-scroll',
    motionArchetype: 'parallax-depth-2_5d',
    defaultPolarity: 'light-only',
    defaultArtifact: 'Live availability slot picker with instant appointment summary and transparent pricing',
    recommendedRecipes: ['pricing-and-booking-trust', 'form-validation-kit', 'bottom-sheet', 'footer-architectures'],
  },
  {
    id: 'admin-ops',
    domain: 'enterprise-operations',
    aesthetic: 'high-craft-monochrome',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'tactical-canvas-2d',
    defaultPolarity: 'dark-only',
    defaultArtifact: 'Split-pane operational triage queue with keyboard navigation and inline detail inspector',
    recommendedRecipes: ['admin-data-table', 'admin-surface-patterns', 'accessible-combobox', 'command-palette', 'onboarding-and-async-states'],
  },
  {
    id: 'ai-workspace',
    domain: 'ai-workbench',
    aesthetic: 'spatial-bento',
    layoutGrammar: 'bento-modular',
    motionArchetype: 'tactical-canvas-2d',
    defaultPolarity: 'dark-only',
    defaultArtifact: 'Multi-step agent prompt composer with streaming diff review and approval controls',
    recommendedRecipes: ['ai-agent-surface', 'command-palette', 'loading-system', 'feedback-primitives', 'upload-and-media-dropzone'],
  },
  {
    id: 'auth-settings',
    domain: 'identity-security',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    defaultPolarity: 'dual-polarity',
    defaultArtifact: 'Two-column security and session management ledger with instant key revocation',
    recommendedRecipes: ['auth-and-settings-flow', 'form-validation-kit', 'tabs-and-accordion', 'feedback-primitives'],
  },
  {
    id: 'docs-editorial',
    domain: 'developer-documentation',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    defaultPolarity: 'dual-polarity',
    defaultArtifact: 'Sticky section-indexed specification reader with runnable code tabs and keyboard search',
    recommendedRecipes: ['navigation-chrome', 'tabs-and-accordion', 'command-palette', 'footer-architectures'],
  },
  {
    id: 'brownfield-polish',
    domain: 'existing-product-modernization',
    aesthetic: 'high-craft-monochrome',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'calm-zero-motion',
    defaultPolarity: 'dual-polarity',
    defaultArtifact: 'Existing primary workflow preserved with upgraded contrast, focus rings, and 44px targets',
    recommendedRecipes: ['navigation-chrome', 'form-validation-kit', 'feedback-primitives', 'loading-system', 'onboarding-and-async-states', 'upload-and-media-dropzone'],
  },
  {
    id: 'custom',
    domain: 'custom-web-application',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'asymmetric-split',
    motionArchetype: 'calm-zero-motion',
    defaultPolarity: 'dual-polarity',
    defaultArtifact: 'Primary domain workbench artifact tailored to the user workflow',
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

export const MAX_PRIMARY_ARTIFACT_LENGTH = 120;

export function sanitizePrimaryArtifact(raw: string | null | undefined): string {
  if (!raw) return '';
  return raw
    .replace(/[\x00-\x1F\x7F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_PRIMARY_ARTIFACT_LENGTH);
}

export interface DesignBriefState {
  scenarioId: BriefScenarioId;
  customAesthetic?: string;
  customLayoutGrammar?: string;
  scope: BriefScope;
  framework: BriefFramework;
  assistant: BriefAssistant;
  polarity: BriefPolarity;
  brandName: string;
  visitorAction: string;
  primaryArtifact: string;
  primaryHex?: string;
  secondaryHex?: string;
  guards: BriefGuards;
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
  primaryArtifact?: string;
  primaryHex?: string;
  secondaryHex?: string;
  guards: BriefGuards;
  componentsInventory?: ComponentsJsonInventory | null;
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
  primaryArtifact?: string;
  primaryHex?: string;
  secondaryHex?: string;
  guards: BriefGuards;
  directionResult: SynthesizedDesignDirection;
  componentsInventory?: ComponentsJsonInventory | null;
}

export function encodeBriefToSearchParams(state: Partial<DesignBriefState>): URLSearchParams {
  const params = new URLSearchParams();
  params.set('tab', 'brief');
  if (state.scenarioId) {
    params.set('scenario', state.scenarioId);
  }
  if (state.scenarioId === 'custom') {
    if (state.customAesthetic) params.set('cAes', state.customAesthetic);
    if (state.customLayoutGrammar) params.set('cLay', state.customLayoutGrammar);
  }
  if (state.scope) params.set('scope', state.scope);
  if (state.framework) params.set('fw', state.framework);
  if (state.assistant) params.set('agent', state.assistant);
  if (state.polarity) params.set('bPol', state.polarity);
  if (state.brandName !== undefined) {
    params.set('brand', state.brandName.trim() || 'Acme Studio');
  }
  if (state.primaryHex?.trim()) params.set('pHex', state.primaryHex.trim());
  if (state.secondaryHex?.trim()) params.set('sHex', state.secondaryHex.trim());
  if (state.visitorAction?.trim()) params.set('action', state.visitorAction.trim());
  const sanitizedArtifact = sanitizePrimaryArtifact(state.primaryArtifact);
  if (sanitizedArtifact) {
    params.set('da', sanitizedArtifact);
  }
  if (state.guards) {
    const guardsBitstring = `${state.guards.noEmoji ? '1' : '0'}${state.guards.strictContrast ? '1' : '0'}${state.guards.mobileTouchAndZoom ? '1' : '0'}${state.guards.respectReducedMotion ? '1' : '0'}`;
    if (guardsBitstring !== '1111') {
      params.set('guards', guardsBitstring);
    }
  }
  return params;
}

export function decodeBriefFromSearchParams(params: URLSearchParams): Partial<DesignBriefState> {
  const decoded: Partial<DesignBriefState> = {};
  const qScenario = params.get('scenario');
  if (qScenario && Object.prototype.hasOwnProperty.call(BRIEF_SCENARIO_MAP, qScenario)) {
    decoded.scenarioId = qScenario as BriefScenarioId;
  }
  const qCustomAes = params.get('cAes')?.trim();
  if (qCustomAes) decoded.customAesthetic = qCustomAes;
  const qCustomLay = params.get('cLay')?.trim();
  if (qCustomLay) decoded.customLayoutGrammar = qCustomLay;
  const qScope = params.get('scope');
  if (qScope === 'brownfield' || qScope === 'greenfield') decoded.scope = qScope;
  const qFw = params.get('fw');
  if (qFw === 'react' || qFw === 'vue' || qFw === 'svelte' || qFw === 'web-components') {
    decoded.framework = qFw;
  }
  const qAgent = params.get('agent');
  if (qAgent === 'claude' || qAgent === 'cursor' || qAgent === 'codex' || qAgent === 'antigravity') {
    decoded.assistant = qAgent;
  }
  const qBriefPol = params.get('bPol');
  if (qBriefPol === 'light-only' || qBriefPol === 'dark-only' || qBriefPol === 'dual-polarity') {
    decoded.polarity = qBriefPol;
  }
  const qBrand = params.get('brand')?.trim();
  if (qBrand) decoded.brandName = qBrand;
  const qPHex = params.get('pHex')?.trim();
  if (qPHex && isValidHexColor(qPHex)) decoded.primaryHex = qPHex.toUpperCase();
  const qSHex = params.get('sHex')?.trim();
  if (qSHex && isValidHexColor(qSHex)) decoded.secondaryHex = qSHex.toUpperCase();
  const qAction = params.get('action')?.trim();
  if (qAction) decoded.visitorAction = qAction;
  const qArtifact = sanitizePrimaryArtifact(params.get('da'));
  if (qArtifact) decoded.primaryArtifact = qArtifact;
  const qGuards = params.get('guards');
  if (qGuards && /^[01]{4}$/.test(qGuards)) {
    decoded.guards = {
      noEmoji: qGuards[0] === '1',
      strictContrast: qGuards[1] === '1',
      mobileTouchAndZoom: qGuards[2] === '1',
      respectReducedMotion: qGuards[3] === '1',
    };
  }
  return decoded;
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
    primaryArtifact: sanitizePrimaryArtifact(draft.primaryArtifact),
    primaryHex: draft.primaryHex?.trim().toUpperCase() || '',
    secondaryHex: draft.secondaryHex?.trim().toUpperCase() || '',
    guards: {
      noEmoji: Boolean(draft.guards.noEmoji),
      strictContrast: Boolean(draft.guards.strictContrast),
      mobileTouchAndZoom: Boolean(draft.guards.mobileTouchAndZoom),
      respectReducedMotion: Boolean(draft.guards.respectReducedMotion),
    },
    componentsGuardrail:
      draft.scope !== 'greenfield' && draft.componentsInventory?.valid
        ? draft.componentsInventory.guardrailBlock
        : '',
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
  const primaryArtifact =
    sanitizePrimaryArtifact(input.primaryArtifact) || input.scenario.defaultArtifact;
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
    primaryArtifact,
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
    primaryArtifact,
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
    `- Primary Domain Artifact: ${primaryArtifact}`,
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
    `- Domain-Artifact Grounding: Anchor the hero and primary canvas around "${primaryArtifact}". Never replace domain-specific interactive artifacts with generic 3-column SaaS feature card grids.`,
    ...antiCookieCutterNotes.map((note) => `- ${note}`),
    ``,
    `## 4. Approved CSS Tokens`,
    `\`\`\`css`,
    cssTokens,
    `\`\`\``,
    ``,
    ...(input.scope !== 'greenfield' &&
    input.componentsInventory?.valid &&
    input.componentsInventory.guardrailBlock
      ? [input.componentsInventory.guardrailBlock, ``]
      : []),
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
    primaryArtifact,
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
    `- Primary Domain Artifact: ${primaryArtifact}`,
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
    `- Domain-Artifact Grounding: Anchor the primary canvas around "${primaryArtifact}" and reject generic 3-column feature card grids.`,
    ...antiCookieCutterNotes.map((note) => `- ${note}`),
    ``,
    `### Approved CSS Tokens`,
    `\`\`\`css`,
    cssTokens,
    `\`\`\``,
    ``,
    ...(input.scope !== 'greenfield' &&
    input.componentsInventory?.valid &&
    input.componentsInventory.guardrailBlock
      ? [input.componentsInventory.guardrailBlock, ``]
      : []),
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

  let brownfieldInputArg = './src/globals.css';
  if (input.scope === 'brownfield' && input.componentsInventory?.valid && input.componentsInventory.cssPath) {
    const rawCss = input.componentsInventory.cssPath.trim().replace(/\\/g, '/');
    const hasControlChars = /[\x00-\x1F\x7F]/.test(rawCss);
    const hasTraversal = rawCss.split('/').some((seg) => seg === '..');
    if (rawCss && !hasControlChars && !hasTraversal && !rawCss.startsWith('-')) {
      const normalizedCss = rawCss.startsWith('./') || rawCss.startsWith('/') ? rawCss : `./${rawCss}`;
      brownfieldInputArg = quotePosixShellArg(normalizedCss);
    }
  }

  const tokenBootstrapCmd =
    input.scope === 'brownfield'
      ? `node .agents/skills/precision-lab-ui/scripts/dtcg-compiler.mjs --input ${brownfieldInputArg} --out ./src/styles/tokens.css --brand ${quotedBrand} --shadcn-compat`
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
  const { primaryArtifact } = resolveBriefContext(input);
  const baseDesignMd = input.directionResult.designMd;
  const artifactSection = [
    `## Domain-Artifact Grounding`,
    `- Primary Domain Artifact: ${primaryArtifact}`,
    `- Anti-3-Card Grounding Rule: Anchor the primary canvas around "${primaryArtifact}" rather than generic 3-column SaaS feature card grids.`,
  ].join('\n');
  const designMdWithArtifact = `${baseDesignMd.trimEnd()}\n\n${artifactSection}\n`;
  const designMd =
    input.scope !== 'greenfield' &&
    input.componentsInventory?.valid &&
    input.componentsInventory.guardrailBlock
      ? `${designMdWithArtifact.trimEnd()}\n\n${input.componentsInventory.guardrailBlock}\n`
      : designMdWithArtifact;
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

export const SAMPLE_TAILWIND_CONFIG = `import type { Config } from 'tailwindcss';

export default {
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0069FF',
          500: '#0069FF',
          400: '#4D9AFF',
        },
        secondary: '#0EA5E9',
        background: '#FFFFFF',
        foreground: '#09090B',
      },
    },
  },
} satisfies Config;`;

export const SAMPLE_GLOBALS_CSS = `:root {
  --background: 0 0% 100%;
  --foreground: 240 10% 3.9%;
  --primary: 158 64% 32%;
  --secondary: 160 84% 39%;
  --border: 240 5.9% 90%;
}

.dark {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
  --primary: 158 64% 48%;
  --secondary: 160 84% 45%;
  --border: 240 3.7% 15.9%;
}`;

export const SAMPLE_COMPONENTS_JSON = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "zinc",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "ui": "@/components/ui",
    "utils": "@/lib/utils"
  }
}
Components: Button, Card, Dialog, Input, Select`;

export interface BrownfieldExtractionResult {
  detectedFormat: 'tailwind-config' | 'css' | 'dtcg' | 'components-json' | 'web-source';
  primaryHex?: string;
  secondaryHex?: string;
  polarity: BriefPolarity;
  tokenCount: number;
  extractedColors: Record<string, string>;
  frameworkHint?: BriefFramework;
  componentsInventory?: ComponentsJsonInventory;
  fonts?: BrandFontScale;
  contrastRepairs?: ContrastRepair[];
}

export function extractBrownfieldFromWebSource(source: string): BrownfieldExtractionResult {
  const extracted = extractBrandTokensFromWebSource(source);
  const polarity: BriefPolarity =
    extracted.polarity === 'dual'
      ? 'dual-polarity'
      : extracted.polarity === 'dark-only'
        ? 'dark-only'
        : 'light-only';
  const extractedColors: Record<string, string> = {
    primary: extracted.primary,
    secondary: extracted.secondary,
    surfaceCanvas: extracted.surfaceCanvas,
    surfaceElevated: extracted.surfaceElevated,
    textPrimary: extracted.textPrimary,
    borderHairline: extracted.borderHairline,
  };
  return {
    detectedFormat: 'web-source',
    primaryHex: extracted.primary,
    secondaryHex: extracted.secondary,
    polarity,
    tokenCount: Object.keys(extractedColors).length,
    extractedColors,
    fonts: extracted.fonts,
    contrastRepairs: extracted.contrastRepairs,
  };
}

export function extractBrownfieldFromComponentsJson(source: string): BrownfieldExtractionResult {
  const inventory = parseComponentsJsonInventory(source);
  return {
    detectedFormat: 'components-json',
    polarity: 'dual-polarity',
    tokenCount: inventory.components.length,
    extractedColors: {},
    frameworkHint: inventory.rsc === true || inventory.tsx === true ? 'react' : undefined,
    componentsInventory: inventory,
  };
}

function readDtcgColorValue(node: unknown): string | undefined {
  if (!node || typeof node !== 'object') return undefined;
  const obj = node as Record<string, unknown>;
  const val = obj.$value ?? obj.hex;
  if (typeof val === 'string' && isValidHexColor(val)) {
    return val.trim().toUpperCase();
  }
  if (val && typeof val === 'object' && typeof (val as Record<string, unknown>).hex === 'string') {
    const hex = (val as Record<string, unknown>).hex as string;
    if (isValidHexColor(hex)) return hex.trim().toUpperCase();
  }
  return undefined;
}

export function extractBrownfieldFromTailwindConfig(source: string): BrownfieldExtractionResult {
  const parsed = extractTailwindConfigColors(source);
  const primaryHex =
    parsed.light.brandPrimary ??
    parsed.dark.brandPrimary ??
    Object.values(parsed.extractedColors)[0];
  const secondaryHex =
    parsed.light.brandSecondary ??
    parsed.dark.brandSecondary;

  const polarity: BriefPolarity =
    parsed.polarity === 'dual'
      ? 'dual-polarity'
      : parsed.polarity === 'dark-only'
        ? 'dark-only'
        : 'light-only';

  return {
    detectedFormat: 'tailwind-config',
    primaryHex,
    secondaryHex,
    polarity,
    tokenCount: parsed.tokenCount,
    extractedColors: parsed.extractedColors,
  };
}

export function extractBrownfieldFromCompiledDtcg(
  dtcgTokens: Record<string, unknown>,
  detectedFormat: 'css' | 'dtcg'
): BrownfieldExtractionResult {
  const colorRoot = (dtcgTokens.color && typeof dtcgTokens.color === 'object'
    ? dtcgTokens.color
    : {}) as Record<string, unknown>;
  const hasLight = Boolean(colorRoot.light && typeof colorRoot.light === 'object');
  const hasDark = Boolean(colorRoot.dark && typeof colorRoot.dark === 'object');

  const polarity: BriefPolarity =
    hasLight && hasDark ? 'dual-polarity' : hasDark ? 'dark-only' : 'light-only';

  const activeGroup = ((hasLight ? colorRoot.light : hasDark ? colorRoot.dark : colorRoot) ??
    {}) as Record<string, unknown>;
  const brandGroup = (activeGroup.brand && typeof activeGroup.brand === 'object'
    ? activeGroup.brand
    : {}) as Record<string, unknown>;

  const primaryHex =
    readDtcgColorValue(brandGroup.primary) ?? readDtcgColorValue(activeGroup.brandPrimary);
  const secondaryHex =
    readDtcgColorValue(brandGroup.secondary) ?? readDtcgColorValue(activeGroup.brandSecondary);

  const extractedColors: Record<string, string> = {};
  const collect = (node: unknown, prefix = '') => {
    if (!node || typeof node !== 'object') return;
    const hex = readDtcgColorValue(node);
    if (hex) {
      extractedColors[prefix || 'color'] = hex;
      return;
    }
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (k.startsWith('$')) continue;
      collect(v, prefix ? `${prefix}.${k}` : k);
    }
  };
  collect(activeGroup);

  return {
    detectedFormat,
    primaryHex,
    secondaryHex,
    polarity,
    tokenCount: Object.keys(extractedColors).length,
    extractedColors,
  };
}

export function detectBrownfieldSourceFormat(
  source: string,
  filename = ''
): 'tailwind-config' | 'components-json' | 'dtcg' | 'css' | 'web-source' {
  if (isTailwindConfigSource(source, filename)) {
    return 'tailwind-config';
  }
  if (isComponentsJsonSource(source)) {
    return 'components-json';
  }
  const trimmed = source.trim();
  if (/^\s*(?:<!doctype|<html|<style|<head|<body|<div|<main|<section)\b/i.test(trimmed) || /<(?:html|style|head|body)\b/i.test(trimmed)) {
    return 'web-source';
  }
  if (trimmed.startsWith('{')) {
    return trimmed.includes('"$value"') ? 'dtcg' : 'web-source';
  }
  if (!trimmed.includes('@theme') && !/--[a-z0-9-]+\s*:/i.test(trimmed) && /\b(?:color|background|background-color|font-family)\s*:/i.test(trimmed)) {
    return 'web-source';
  }
  return 'css';
}

export interface IntentRecommendation {
  scenarioId: BriefScenarioId;
  domain: string;
  aesthetic: string;
  layoutGrammar: string;
  motionArchetype: string;
  polarity: BriefPolarity;
  suggestedHue: number;
  primaryArtifact: string;
  confidence: number;
  matchedKeywords: string[];
  recommendedRecipes: string[];
}

interface BriefIntentArchetype {
  scenarioId: BriefScenarioId;
  domain: string;
  aesthetic: string;
  layoutGrammar: string;
  motionArchetype: string;
  polarity: BriefPolarity;
  suggestedHue: number;
  primaryArtifact: string;
  recommendedRecipes: string[];
  keywords: string[];
}

const BRIEF_INTENT_ARCHETYPES: readonly BriefIntentArchetype[] = [
  {
    scenarioId: 'admin-ops',
    domain: 'enterprise-operations',
    aesthetic: 'high-craft-monochrome',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dark-only',
    suggestedHue: 240,
    primaryArtifact:
      'Split-pane operational triage queue with keyboard navigation and inline detail inspector',
    recommendedRecipes: [
      'admin-data-table',
      'admin-surface-patterns',
      'accessible-combobox',
      'command-palette',
      'async-lifecycle-data-view',
    ],
    keywords: [
      'linear',
      'vercel',
      'ops',
      'triage',
      'admin',
      'queue',
      'backlog',
      'incident',
      'workbench',
      'high-density',
      'quản trị',
      'vận hành',
      'hàng đợi',
      'xử lý sự cố',
      'bảng điều khiển',
    ],
  },
  {
    scenarioId: 'saas-pricing',
    domain: 'saas-platform',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'asymmetric-split',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dual-polarity',
    suggestedHue: 215,
    primaryArtifact:
      'Interactive billing tier comparator with annual/monthly toggle and live seat calculator',
    recommendedRecipes: [
      'billing-and-quota-plans',
      'pricing-and-booking-trust',
      'adaptive-bento-grid',
      'navigation-chrome',
    ],
    keywords: [
      'stripe',
      'saas',
      'billing',
      'pricing',
      'subscription',
      'checkout',
      'invoice',
      'plan',
      'tier',
      'quota',
      'thanh toán',
      'bảng giá',
      'gói cước',
      'hóa đơn',
      'đăng ký',
    ],
  },
  {
    scenarioId: 'local-booking',
    domain: 'hospitality-booking',
    aesthetic: 'warm-organic',
    layoutGrammar: 'narrative-scroll',
    motionArchetype: 'parallax-depth-2_5d',
    polarity: 'light-only',
    suggestedHue: 28,
    primaryArtifact:
      'Live availability slot picker with instant appointment summary and transparent pricing',
    recommendedRecipes: [
      'pricing-and-booking-trust',
      'form-validation-kit',
      'bottom-sheet',
      'footer-architectures',
    ],
    keywords: [
      'clinic',
      'bookshop',
      'bookstore',
      'hospitality',
      'booking',
      'reservation',
      'appointment',
      'salon',
      'spa',
      'cafe',
      'restaurant',
      'hotel',
      'warm',
      'phòng khám',
      'nhà sách',
      'đặt lịch',
      'đặt bàn',
      'khách sạn',
      'lịch hẹn',
      'ấm áp',
    ],
  },
  {
    scenarioId: 'ai-workspace',
    domain: 'ai-workbench',
    aesthetic: 'spatial-bento',
    layoutGrammar: 'bento-modular',
    motionArchetype: 'tactical-canvas-2d',
    polarity: 'dark-only',
    suggestedHue: 235,
    primaryArtifact:
      'Multi-step agent prompt composer with streaming diff review and approval controls',
    recommendedRecipes: [
      'ai-agent-surface',
      'ai-prompt-composer',
      'ai-approval-and-diff-review',
      'command-palette',
    ],
    keywords: [
      'ai',
      'chat',
      'agent',
      'copilot',
      'llm',
      'prompt',
      'diff',
      'stream',
      'assistant',
      'trí tuệ nhân tạo',
      'trợ lý',
      'trò chuyện',
      'so sánh mã',
      'tác nhân',
    ],
  },
  {
    scenarioId: 'docs-editorial',
    domain: 'developer-documentation',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dual-polarity',
    suggestedHue: 215,
    primaryArtifact:
      'Sticky section-indexed specification reader with runnable code tabs and keyboard search',
    recommendedRecipes: [
      'navigation-chrome',
      'tabs-and-accordion',
      'command-palette',
      'footer-architectures',
    ],
    keywords: [
      'docs',
      'documentation',
      'api',
      'spec',
      'reference',
      'sdk',
      'changelog',
      'developer',
      'tài liệu',
      'đặc tả',
      'hướng dẫn',
      'lập trình viên',
    ],
  },
  {
    scenarioId: 'auth-settings',
    domain: 'identity-security',
    aesthetic: 'swiss-editorial',
    layoutGrammar: 'editorial-monograph',
    motionArchetype: 'calm-zero-motion',
    polarity: 'dual-polarity',
    suggestedHue: 220,
    primaryArtifact:
      'Two-column security and session management ledger with instant key revocation',
    recommendedRecipes: [
      'auth-and-settings-flow',
      'form-validation-kit',
      'tabs-and-accordion',
      'feedback-primitives',
    ],
    keywords: [
      'auth',
      'login',
      'security',
      'settings',
      'password',
      'sso',
      'mfa',
      '2fa',
      'rbac',
      'session',
      'đăng nhập',
      'bảo mật',
      'cài đặt',
      'mật khẩu',
      'phân quyền',
      'xác thực',
    ],
  },
  {
    scenarioId: 'admin-ops',
    domain: 'telemetry-analytics',
    aesthetic: 'spatial-bento',
    layoutGrammar: 'dashboard-workbench',
    motionArchetype: 'tactical-canvas-2d',
    polarity: 'dark-only',
    suggestedHue: 200,
    primaryArtifact:
      'Async telemetry KPI strip with sparkline trends and filterable deployment lifecycle table',
    recommendedRecipes: [
      'async-lifecycle-data-view',
      'kpi-and-sparkline-telemetry',
      'responsive-app-shell',
      'faceted-filter-and-wizard',
    ],
    keywords: [
      'analytics',
      'telemetry',
      'metrics',
      'kpi',
      'chart',
      'sparkline',
      'dashboard',
      'observability',
      'latency',
      'throughput',
      'phân tích',
      'thống kê',
      'biểu đồ',
      'chỉ số',
      'đo lường',
      'giám sát',
    ],
  },
  {
    scenarioId: 'custom',
    domain: 'creative-studio',
    aesthetic: 'neo-brutalist',
    layoutGrammar: 'asymmetric-split',
    motionArchetype: 'kinetic-type-choreography',
    polarity: 'light-only',
    suggestedHue: 38,
    primaryArtifact:
      'High-contrast asymmetric launch showcase with hard ink borders and kinetic headline grid',
    recommendedRecipes: [
      'cinematic-wordmark',
      'adaptive-bento-grid',
      'motion-primitives',
      'footer-architectures',
    ],
    keywords: [
      'neo-brutalist',
      'brutalist',
      'launch',
      'creative',
      'studio',
      'portfolio',
      'agency',
      'manifesto',
      'campaign',
      'poster',
      'sáng tạo',
      'ra mắt',
      'chiến dịch',
      'cá tính',
      'phá cách',
    ],
  },
];

function normalizeBriefIntentText(input: string): string {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function recommendBriefFromIntent(query = ''): IntentRecommendation {
  const rawLower = String(query || '').toLowerCase().trim();
  const normalized = normalizeBriefIntentText(query);

  let best: BriefIntentArchetype | null = null;
  let bestScore = 0;
  let bestMatched: string[] = [];

  if (normalized) {
    for (const arch of BRIEF_INTENT_ARCHETYPES) {
      const matched: string[] = [];
      let score = 0;
      for (const kw of arch.keywords) {
        const normKw = normalizeBriefIntentText(kw);
        const isShortAscii = /^[a-z0-9]{1,3}$/.test(normKw);
        const hit = isShortAscii
          ? new RegExp(`(?:^|[^a-z0-9])${normKw}(?:$|[^a-z0-9])`).test(normalized)
          : rawLower.includes(kw.toLowerCase()) || normalized.includes(normKw);
        if (hit) {
          matched.push(kw);
          score += kw.includes(' ') || kw.includes('-') ? 2 : 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = arch;
        bestMatched = matched;
      }
    }
  }

  const chosen = best || BRIEF_INTENT_ARCHETYPES[1];
  const confidence =
    bestScore > 0 ? Math.min(0.98, Number((0.46 + bestScore * 0.13).toFixed(2))) : 0.35;

  return {
    scenarioId: chosen.scenarioId,
    domain: chosen.domain,
    aesthetic: chosen.aesthetic,
    layoutGrammar: chosen.layoutGrammar,
    motionArchetype: chosen.motionArchetype,
    polarity: chosen.polarity,
    suggestedHue: chosen.suggestedHue,
    primaryArtifact: chosen.primaryArtifact,
    confidence,
    matchedKeywords: bestMatched,
    recommendedRecipes: [...chosen.recommendedRecipes],
  };
}
