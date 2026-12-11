import { createServerFn } from '@tanstack/react-start';
import { auditContent, RULE_SEVERITY, type AuditResult } from '@/lib/audit-engine';
import { PRESET_OPTIONS, type PresetOption } from '@/lib/theme';

export interface AuditServerInput {
  code: string;
  filename: string;
  strict: boolean;
}

export interface AuditServerResponse extends AuditResult {
  strict: boolean;
  effectivePassed: boolean;
}

export interface TokensInspectionResponse {
  presets: PresetOption[];
  semantics: {
    verdictPass: string;
    verdictFail: string;
    verdictKill: string;
    darkCanvas: string;
    darkSurface: string;
    lightCanvas: string;
    lightSurface: string;
  };
  rules: typeof RULE_SEVERITY;
}

function validateAuditInput(raw: unknown): AuditServerInput {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid audit payload.');
  }
  const obj = raw as Record<string, unknown>;
  const code = typeof obj.code === 'string' ? obj.code : '';
  const filename =
    typeof obj.filename === 'string' && obj.filename.trim().length > 0
      ? obj.filename.trim()
      : 'inline.tsx';
  const strict = Boolean(obj.strict);
  return { code, filename, strict };
}

export const auditCodeServerFn = createServerFn({ method: 'POST' })
  .validator(validateAuditInput)
  .handler(async ({ data }): Promise<AuditServerResponse> => {
    const result = auditContent(data.code, data.filename);
    const effectivePassed = data.strict ? result.strictPassed : result.passed;
    return {
      ...result,
      strict: data.strict,
      effectivePassed,
    };
  });

export const getTokensServerFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<TokensInspectionResponse> => {
    return {
      presets: PRESET_OPTIONS,
      semantics: {
        verdictPass: '#10B981',
        verdictFail: '#EF4444',
        verdictKill: '#D63A2F',
        darkCanvas: '#09090B',
        darkSurface: '#111115',
        lightCanvas: '#FFFFFF',
        lightSurface: '#FAFAFA',
      },
      rules: RULE_SEVERITY,
    };
  }
);
