/**
 * Zero-eval static importer for shadcn/ui `components.json` + optional component inventory list.
 * Pure TypeScript — zero node:fs, zero eval, zero new Function.
 */

export interface ComponentsJsonInventory {
  valid: boolean;
  style: string | null;
  cssPath: string | null;
  uiAlias: string | null;
  registries: Record<string, string> | null;
  components: string[];
  guardrailBlock: string;
  rsc?: boolean | null;
  tsx?: boolean | null;
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function extractLeadingJsonObject(raw: string): { jsonText: string; trailingText: string } | null {
  const trimmed = raw.trim();
  const startIdx = trimmed.indexOf('{');
  if (startIdx === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = startIdx; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return {
          jsonText: trimmed.slice(startIdx, i + 1),
          trailingText: trimmed.slice(i + 1),
        };
      }
    }
  }

  return null;
}

function safeParseComponentsJson(raw: string): { obj: Record<string, unknown>; trailingText: string } | null {
  const extracted = extractLeadingJsonObject(raw);
  if (!extracted) return null;

  try {
    const parsed = JSON.parse(extracted.jsonText) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return {
      obj: parsed as Record<string, unknown>,
      trailingText: extracted.trailingText,
    };
  } catch {
    return null;
  }
}

function hasComponentsJsonMarkers(obj: Record<string, unknown>): boolean {
  if (typeof obj.$schema === 'string' && obj.$schema.includes('shadcn')) return true;
  if (obj.aliases && typeof obj.aliases === 'object' && !Array.isArray(obj.aliases)) {
    const aliases = obj.aliases as Record<string, unknown>;
    if (typeof aliases.ui === 'string' || typeof aliases.components === 'string') return true;
  }
  if (obj.tailwind && typeof obj.tailwind === 'object' && !Array.isArray(obj.tailwind)) {
    const tw = obj.tailwind as Record<string, unknown>;
    if (typeof tw.css === 'string' || typeof tw.config === 'string' || typeof tw.baseColor === 'string') {
      return true;
    }
  }
  if (typeof obj.style === 'string' && ('rsc' in obj || 'tsx' in obj || 'aliases' in obj || 'tailwind' in obj)) {
    return true;
  }
  if (obj.registries && typeof obj.registries === 'object' && !Array.isArray(obj.registries)) {
    return true;
  }
  return false;
}

function parseComponentNames(trailingText: string, jsonComponents: unknown): string[] {
  const names = new Set<string>();

  if (Array.isArray(jsonComponents)) {
    for (const item of jsonComponents) {
      if (typeof item === 'string') {
        const clean = item.trim();
        if (clean && /^[A-Za-z0-9_.-]+$/.test(clean) && !FORBIDDEN_KEYS.has(clean)) {
          names.add(clean);
        }
      }
    }
  }

  const cleanedTrailing = trailingText
    .replace(/^(?:#+\s*)?(?:components|existing\s+components|ui\s+components)\s*:\s*/i, '')
    .trim();

  if (cleanedTrailing) {
    const tokens = cleanedTrailing
      .split(/[\n,]+/)
      .map((part) => part.replace(/^\s*[-*•]\s*/, '').trim())
      .filter(Boolean);

    for (const token of tokens) {
      // Allow space-separated PascalCase list on a single line if no commas were used
      const subTokens = token.includes(' ') ? token.split(/\s+/) : [token];
      for (const sub of subTokens) {
        const clean = sub.replace(/^[`"']|[`"']$/g, '').trim();
        if (clean && /^[A-Za-z0-9_.-]+$/.test(clean) && !FORBIDDEN_KEYS.has(clean)) {
          names.add(clean);
        }
      }
    }
  }

  return Array.from(names);
}

/**
 * Returns true if `raw` starts with (or contains) a valid shadcn/ui `components.json` object.
 */
export function isComponentsJsonSource(raw: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const parsed = safeParseComponentsJson(raw);
  if (!parsed) return false;
  return hasComponentsJsonMarkers(parsed.obj);
}

/**
 * Safely parses pasted `components.json` + optional component names list into a structured inventory
 * and an anti-reinvention guardrail markdown block.
 */
export function parseComponentsJsonInventory(raw: string): ComponentsJsonInventory {
  const emptyResult: ComponentsJsonInventory = {
    valid: false,
    style: null,
    cssPath: null,
    uiAlias: null,
    registries: null,
    components: [],
    guardrailBlock: '',
    rsc: null,
    tsx: null,
  };

  if (!raw || typeof raw !== 'string') return emptyResult;
  const parsed = safeParseComponentsJson(raw);
  if (!parsed || !hasComponentsJsonMarkers(parsed.obj)) {
    return emptyResult;
  }

  const { obj, trailingText } = parsed;
  const style = typeof obj.style === 'string' && obj.style.trim() ? obj.style.trim() : null;
  const rsc = typeof obj.rsc === 'boolean' ? obj.rsc : null;
  const tsx = typeof obj.tsx === 'boolean' ? obj.tsx : null;

  const tailwind =
    obj.tailwind && typeof obj.tailwind === 'object' && !Array.isArray(obj.tailwind)
      ? (obj.tailwind as Record<string, unknown>)
      : null;
  const cssPath =
    tailwind && typeof tailwind.css === 'string' && tailwind.css.trim()
      ? tailwind.css.trim()
      : null;

  const aliases =
    obj.aliases && typeof obj.aliases === 'object' && !Array.isArray(obj.aliases)
      ? (obj.aliases as Record<string, unknown>)
      : null;
  const uiAlias =
    aliases && typeof aliases.ui === 'string' && aliases.ui.trim()
      ? aliases.ui.trim()
      : aliases && typeof aliases.components === 'string' && aliases.components.trim()
        ? aliases.components.trim()
        : null;

  let registries: Record<string, string> | null = null;
  if (obj.registries && typeof obj.registries === 'object' && !Array.isArray(obj.registries)) {
    const cleanRegs: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj.registries as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      if (typeof v === 'string' && v.trim()) {
        cleanRegs[k] = v.trim();
      } else if (v && typeof v === 'object' && typeof (v as Record<string, unknown>).url === 'string') {
        cleanRegs[k] = ((v as Record<string, unknown>).url as string).trim();
      }
    }
    if (Object.keys(cleanRegs).length > 0) {
      registries = cleanRegs;
    }
  }

  const components = parseComponentNames(trailingText, obj.components);
  const targetDir = uiAlias || '@/components/ui';
  const componentSummary =
    components.length > 0
      ? components.join(', ')
      : 'inspect existing primitives in this alias directory before creating new UI files';

  const lines = [
    `## Existing UI Components Inventory (Reuse — Do Not Reinvent)`,
    `- Reuse existing UI primitives in \`${targetDir}\`: ${componentSummary}. Do not create duplicate local wrappers; stop and ask if a primitive is missing.`,
    style ? `- shadcn/ui style: \`${style}\`${rsc !== null ? ` (rsc: \`${rsc}\`)` : ''}${tsx !== null ? ` (tsx: \`${tsx}\`)` : ''}` : '',
    cssPath ? `- Token CSS source: \`${cssPath}\`` : '',
    registries
      ? `- Configured registries: ${Object.entries(registries)
          .map(([k, v]) => `\`${k}\` (${v})`)
          .join(', ')}`
      : '',
  ].filter(Boolean);

  return {
    valid: true,
    style,
    cssPath,
    uiAlias,
    registries,
    components,
    guardrailBlock: lines.join('\n'),
    rsc,
    tsx,
  };
}
