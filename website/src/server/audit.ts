import { createServerFn } from '@tanstack/react-start';
import {
  auditUxSurfaceContent,
  RULE_SEVERITY,
  type RepairTargetAgent,
  type UxAuditResult,
} from '@/lib/audit-engine';
import { PRESET_OPTIONS, type PresetOption } from '@/lib/theme';

export interface AuditServerInput {
  code: string;
  filename: string;
  strict: boolean;
  targetAgent?: RepairTargetAgent;
}

export interface AuditServerResponse extends UxAuditResult {
  strict: boolean;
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
  const rawAgent = obj.targetAgent;
  const targetAgent: RepairTargetAgent =
    rawAgent === 'claude' ||
    rawAgent === 'cursor' ||
    rawAgent === 'codex' ||
    rawAgent === 'antigravity' ||
    rawAgent === 'generic'
      ? rawAgent
      : 'generic';
  return { code, filename, strict, targetAgent };
}

export const auditCodeServerFn = createServerFn({ method: 'POST' })
  .validator(validateAuditInput)
  .handler(async ({ data }): Promise<AuditServerResponse> => {
    const result = auditUxSurfaceContent(
      data.code,
      data.filename,
      data.strict,
      data.targetAgent
    );
    return {
      ...result,
      strict: data.strict,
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
