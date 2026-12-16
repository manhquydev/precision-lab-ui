import { createServerFn } from '@tanstack/react-start';
import {
  compileEdgeDtcgTokens,
  diffEdgeDtcgContrast,
  synthesizeEdgeDesignDirection,
  type ContrastDiffReport,
  type SynthesizedDesignDirection,
} from '@/server/edge-mcp';

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface CompileDtcgResponse {
  brand: string;
  inputFormat: 'dtcg' | 'css' | 'design-md' | 'resolver';
  outputFormats: Array<'css' | 'dtcg' | 'design-md'>;
  outputs: {
    css?: string;
    dtcg?: { [key: string]: JsonValue };
    designMd?: string;
  };
  sourceFormat: 'dtcg' | 'css' | 'design-md' | 'resolver';
  targetFormat: 'all' | 'dtcg' | 'css' | 'design-md';
  dtcgTokens: { [key: string]: JsonValue };
  cssTokens: string;
  designMd: string;
  contrastReport: {
    passed: boolean;
    checks: Array<{
      polarity: string;
      pair: string;
      fg: string;
      bg: string;
      wcagRatio: number;
      wcagAA: boolean;
      apcaLc: number;
    }>;
  };
  tokenCount: number;
  resolvedTokens?: { [key: string]: JsonValue };
}

export interface SynthesizeDirectionInput {
  brand?: string;
  domain?: string;
  aesthetic?: string;
  layoutGrammar?: string;
  motionArchetype?: string;
  polarity?: 'dark-first' | 'light-first' | 'dual-polarity' | 'dark-only' | 'light-only';
  hue?: number;
  secondaryHue?: number;
  primaryHex?: string;
  secondaryHex?: string;
}

export interface CompileDtcgInput {
  sourceFormat?: 'auto' | 'dtcg' | 'css' | 'design-md' | 'resolver';
  content: string;
  brand?: string;
  legacyThemeSyntax?: boolean;
  shadcnCompat?: boolean;
}

function validateSynthesizeInput(raw: unknown): SynthesizeDirectionInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid design direction payload.');
  }
  const obj = raw as Record<string, unknown>;
  const out: SynthesizeDirectionInput = {};
  if (typeof obj.brand === 'string') out.brand = obj.brand;
  if (typeof obj.domain === 'string') out.domain = obj.domain;
  if (typeof obj.aesthetic === 'string') out.aesthetic = obj.aesthetic;
  if (typeof obj.layoutGrammar === 'string') out.layoutGrammar = obj.layoutGrammar;
  if (typeof obj.motionArchetype === 'string') out.motionArchetype = obj.motionArchetype;
  if (typeof obj.polarity === 'string') {
    out.polarity = obj.polarity as SynthesizeDirectionInput['polarity'];
  }
  if (typeof obj.hue === 'number' && Number.isFinite(obj.hue)) out.hue = obj.hue;
  if (typeof obj.secondaryHue === 'number' && Number.isFinite(obj.secondaryHue)) {
    out.secondaryHue = obj.secondaryHue;
  }
  if (typeof obj.primaryHex === 'string') out.primaryHex = obj.primaryHex;
  if (typeof obj.secondaryHex === 'string') out.secondaryHex = obj.secondaryHex;
  return out;
}

function validateCompileDtcgInput(raw: unknown): CompileDtcgInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid DTCG compiler payload.');
  }
  const obj = raw as Record<string, unknown>;
  const content = typeof obj.content === 'string' ? obj.content : '';
  if (!content.trim()) {
    throw new Error('Provide non-empty DTCG JSON, Resolver JSON, CSS, or DESIGN.md content.');
  }
  const sourceFormat =
    typeof obj.sourceFormat === 'string'
      ? (obj.sourceFormat as CompileDtcgInput['sourceFormat'])
      : 'auto';
  const brand = typeof obj.brand === 'string' ? obj.brand : undefined;
  const legacyThemeSyntax = Boolean(obj.legacyThemeSyntax);
  const shadcnCompat = Boolean(obj.shadcnCompat);
  return { sourceFormat, content, brand, legacyThemeSyntax, shadcnCompat };
}

function detectFormatFromContent(content: string): 'dtcg' | 'css' | 'design-md' | 'resolver' {
  const trimmed = content.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      if (parsed && typeof parsed === 'object' && parsed.version === '2025.10' && Array.isArray(parsed.resolutionOrder)) {
        return 'resolver';
      }
      return 'dtcg';
    } catch {
      return 'dtcg';
    }
  }
  if (trimmed.startsWith('#') || trimmed.includes('## ')) {
    return 'design-md';
  }
  return 'css';
}

export const runSynthesizeDirection = createServerFn({ method: 'POST' })
  .validator(validateSynthesizeInput)
  .handler(async ({ data }): Promise<SynthesizedDesignDirection> => {
    return synthesizeEdgeDesignDirection(data as Record<string, unknown>);
  });

export const runCompileDtcg = createServerFn({ method: 'POST' })
  .validator(validateCompileDtcgInput)
  .handler(async ({ data }): Promise<CompileDtcgResponse> => {
    const format =
      data.sourceFormat && data.sourceFormat !== 'auto'
        ? data.sourceFormat
        : detectFormatFromContent(data.content);

    return compileEdgeDtcgTokens({
      inputFormat: format,
      content: data.content,
      brand: data.brand,
      legacyThemeSyntax: data.legacyThemeSyntax,
      shadcnCompat: data.shadcnCompat,
      outputFormats: ['css', 'dtcg', 'design-md'],
    }) as unknown as CompileDtcgResponse;
  });

export interface DiffDtcgInput {
  beforeContent: string;
  afterContent: string;
  brand?: string;
}

function validateDiffDtcgInput(raw: unknown): DiffDtcgInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid contrast diff payload.');
  }
  const obj = raw as Record<string, unknown>;
  const beforeContent = typeof obj.beforeContent === 'string' ? obj.beforeContent : '';
  const afterContent = typeof obj.afterContent === 'string' ? obj.afterContent : '';
  if (!beforeContent.trim() || !afterContent.trim()) {
    throw new Error('Provide both Before and After DTCG JSON, CSS, or DESIGN.md tokens to compare.');
  }
  const brand = typeof obj.brand === 'string' ? obj.brand : undefined;
  return { beforeContent, afterContent, brand };
}

export const runDiffDtcg = createServerFn({ method: 'POST' })
  .validator(validateDiffDtcgInput)
  .handler(async ({ data }): Promise<ContrastDiffReport> => {
    return diffEdgeDtcgContrast(data.beforeContent, data.afterContent, data.brand);
  });
