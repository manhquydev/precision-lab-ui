export type PrimitiveBase =
  | 'radix'
  | 'base-ui'
  | 'headlessui'
  | 'react-aria'
  | 'ark-ui'
  | 'reka-ui'
  | 'bits-ui'
  | 'none';

export type TailwindVersion = 'v4' | 'v3' | 'none';

export interface ProjectComponentFileInput {
  path: string;
  content?: string;
  source?: string;
  exports?: string[];
}

export interface CustomWrapperEntry {
  name: string;
  path: string;
}

export interface ProjectScanPayloadsInput {
  packageJson?: Record<string, unknown> | string | null;
  componentsJson?: Record<string, unknown> | string | null;
  cssContent?: string | null;
  tailwindConfig?: string | null;
  componentFiles?: ProjectComponentFileInput[];
  cssFile?: string | null;
  tailwindConfigFile?: string | null;
  hasTsConfig?: boolean;
  hasTailwindConfigFile?: boolean;
  uiDirectories?: string[] | null;
}

export interface ProjectScanResult {
  packageName: string | null;
  framework: string;
  typescript: boolean;
  primitiveBase: PrimitiveBase;
  iconLibrary: string;
  tailwindVersion: TailwindVersion;
  uiStack: string[];
  componentsJson: {
    present: boolean;
    style: string | null;
    rsc: boolean | null;
    tsx: boolean | null;
    tailwind: Record<string, unknown> | null;
    aliases: Record<string, unknown> | null;
    registries: Record<string, unknown> | null;
    iconLibrary: string | null;
  };
  customWrappers: CustomWrapperEntry[];
  inventory: {
    uiDirectories: string[];
    files: Array<{ path: string; name: string; exports: string[] }>;
    components: string[];
  };
  tokens: {
    found: boolean;
    sourceFile: string | null;
    cssFile: string | null;
    tailwindConfigFile: string | null;
    polarity: string | null;
    primaryHex: string | null;
    secondaryHex: string | null;
    tokenCount: number;
  };
}

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.nuxt',
  '.svelte-kit',
  'coverage',
  '.turbo',
]);

const COMPONENT_EXTENSIONS = new Set(['.tsx', '.jsx', '.ts', '.js', '.vue', '.svelte']);

const UI_STACK_PACKAGES = [
  'tailwindcss',
  '@tailwindcss/vite',
  '@tailwindcss/postcss',
  'shadcn-ui',
  'class-variance-authority',
  'clsx',
  'tailwind-merge',
  'lucide-react',
  'lucide-vue-next',
  'lucide-svelte',
  'framer-motion',
  'motion',
  '@tanstack/react-table',
  'cmdk',
  'sonner',
  'vaul',
  'recharts',
  'zod',
  'react-hook-form',
  'radix-vue',
  'reka-ui',
  'bits-ui',
];

const ICON_LIBRARY_PACKAGES = [
  'lucide-react',
  'lucide-vue-next',
  'lucide-svelte',
  '@phosphor-icons/react',
  '@heroicons/react',
  '@tabler/icons-react',
  '@radix-ui/react-icons',
];

const CUSTOM_WRAPPER_SUBDIRS = [
  'src/components/layout',
  'src/components/common',
  'src/components/shared',
  'src/components/app',
  'components/layout',
  'components/common',
  'components/shared',
];

const CUSTOM_WRAPPER_ROOTS = ['src/components', 'components'];
const MAX_CUSTOM_WRAPPERS = 40;

function parseJsonPayload(input: unknown): Record<string, unknown> | null {
  if (!input) return null;
  if (typeof input === 'string') {
    try {
      const parsed: unknown = JSON.parse(input);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }
  return typeof input === 'object' && !Array.isArray(input)
    ? (input as Record<string, unknown>)
    : null;
}

function detectFramework(deps: Record<string, string>): string {
  if (deps.next) return 'nextjs';
  if (deps.nuxt) return 'nuxt';
  if (deps['@sveltejs/kit']) return 'sveltekit';
  if (deps.svelte) return 'svelte';
  if (deps.vue) return 'vue';
  if (deps.react || deps['react-dom']) return 'react';
  if (deps.astro) return 'astro';
  if (deps['solid-js']) return 'solid';
  if (deps.lit) return 'web-components';
  return 'unknown';
}

function detectUiStack(deps: Record<string, string>): string[] {
  const stack: string[] = [];
  for (const pkg of UI_STACK_PACKAGES) {
    if (deps[pkg]) stack.push(pkg);
  }
  const keys = Object.keys(deps);
  if (keys.some((name) => name.startsWith('@radix-ui/'))) stack.push('@radix-ui');
  if (keys.some((name) => name.startsWith('@headlessui/'))) stack.push('@headlessui');
  if (keys.some((name) => name.startsWith('@ark-ui/'))) stack.push('@ark-ui');
  return Array.from(new Set(stack));
}

function detectPrimitiveBase(
  deps: Record<string, string>,
  componentsJson: Record<string, unknown> | null
): PrimitiveBase {
  const keys = Object.keys(deps);
  const style = typeof componentsJson?.style === 'string' ? componentsJson.style : '';
  if (
    keys.some((name) => name === '@base-ui/react' || name.startsWith('@base-ui-components/')) ||
    style.startsWith('base-')
  ) {
    return 'base-ui';
  }
  if (keys.some((name) => name.startsWith('@radix-ui/') || name === 'radix-ui' || name === 'radix-vue')) {
    return 'radix';
  }
  if (keys.some((name) => name.startsWith('@headlessui/'))) return 'headlessui';
  if (
    keys.some(
      (name) =>
        name === 'react-aria' || name === 'react-aria-components' || name.startsWith('@react-aria/')
    )
  ) {
    return 'react-aria';
  }
  if (keys.some((name) => name.startsWith('@ark-ui/'))) return 'ark-ui';
  if (deps['reka-ui']) return 'reka-ui';
  if (deps['bits-ui']) return 'bits-ui';
  return 'none';
}

function detectIconLibrary(
  deps: Record<string, string>,
  componentsJson: Record<string, unknown> | null
): string {
  if (typeof componentsJson?.iconLibrary === 'string' && componentsJson.iconLibrary.trim()) {
    return componentsJson.iconLibrary.trim();
  }
  for (const pkg of ICON_LIBRARY_PACKAGES) {
    if (deps[pkg]) return pkg;
  }
  return 'none';
}

function detectTailwindVersion(
  deps: Record<string, string>,
  cssContent: string | null,
  tailwindConfig: string | null,
  hasTailwindConfigFile: boolean
): TailwindVersion {
  const twVersion = typeof deps.tailwindcss === 'string' ? deps.tailwindcss.trim() : '';
  const hasV4Dep =
    Boolean(deps['@tailwindcss/vite']) ||
    Boolean(deps['@tailwindcss/postcss']) ||
    /^(?:\^|~|>=|>|=)?\s*4(?:\.|$|x)/i.test(twVersion);
  const hasV4Css =
    typeof cssContent === 'string' &&
    (/@import\s+["']tailwindcss["']/.test(cssContent) || /@theme(?:\s+inline)?\s*\{/.test(cssContent));
  if (hasV4Dep || hasV4Css) return 'v4';

  const hasV3Dep = /^(?:\^|~|>=|>|=)?\s*3(?:\.|$|x)/i.test(twVersion);
  const hasV3Css =
    typeof cssContent === 'string' && /@tailwind\s+(?:utilities|base|components)\b/.test(cssContent);
  const hasV3Config =
    hasTailwindConfigFile || (typeof tailwindConfig === 'string' && tailwindConfig.trim().length > 0);
  if (hasV3Dep || hasV3Css || hasV3Config) return 'v3';

  return 'none';
}

function toPascalCaseFromFilename(stem: string): string {
  return stem
    .split(/[-_.\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function extractPascalCaseExports(source: string, ext: string, fileStem: string): string[] {
  const found = new Set<string>();
  for (const m of source.matchAll(/export\s+(?:async\s+)?function\s+([A-Z][A-Za-z0-9_]*)\b/g)) {
    found.add(m[1]);
  }
  for (const m of source.matchAll(/export\s+(?:const|let|var|class)\s+([A-Z][A-Za-z0-9_]*)\b/g)) {
    found.add(m[1]);
  }
  for (const m of source.matchAll(/export\s+default\s+(?:async\s+)?(?:function\s+|class\s+)?([A-Z][A-Za-z0-9_]*)\b/g)) {
    found.add(m[1]);
  }
  for (const m of source.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const rawEntry of m[1].split(',')) {
      const cleaned = rawEntry.replace(/\btype\s+/g, '').trim();
      if (!cleaned) continue;
      const asMatch = cleaned.match(/^([A-Za-z0-9_$]+)\s+as\s+([A-Za-z0-9_$]+)$/);
      const exportedName = asMatch ? asMatch[2] : cleaned;
      if (/^[A-Z][A-Za-z0-9_]*$/.test(exportedName)) found.add(exportedName);
    }
  }
  if (found.size === 0 && (ext === '.vue' || ext === '.svelte')) {
    const derived = toPascalCaseFromFilename(fileStem);
    if (/^[A-Z][A-Za-z0-9_]*$/.test(derived)) found.add(derived);
  }
  return Array.from(found).sort();
}

function normalizeComponentFilePath(rawPath: string): string {
  return String(rawPath || '').trim().replace(/\\/g, '/').replace(/^\.\//, '');
}

function getFileExt(filePath: string): string {
  const idx = filePath.lastIndexOf('.');
  return idx >= 0 ? filePath.slice(idx).toLowerCase() : '';
}

function getFileStem(filePath: string, ext: string): string {
  const base = filePath.slice(filePath.lastIndexOf('/') + 1);
  return ext ? base.slice(0, -ext.length) : base;
}

function isIgnoredComponentPath(normPath: string): boolean {
  return normPath.split('/').filter(Boolean).some((part) => IGNORED_DIRS.has(part));
}

function isUiComponentPath(normPath: string, uiPrefixes: string[]): boolean {
  return uiPrefixes.some((prefix) => normPath.startsWith(`${prefix}/`));
}

function isCustomWrapperPath(normPath: string, uiPrefixes: string[]): boolean {
  if (!normPath || isIgnoredComponentPath(normPath) || isUiComponentPath(normPath, uiPrefixes)) {
    return false;
  }
  const ext = getFileExt(normPath);
  if (!COMPONENT_EXTENSIONS.has(ext)) return false;
  if (normPath.endsWith('.d.ts') || /\.(test|spec|stories)\.[^.]+$/i.test(normPath)) return false;
  if (getFileStem(normPath, ext) === 'index') return false;

  for (const dir of CUSTOM_WRAPPER_SUBDIRS) {
    if (normPath.startsWith(`${dir}/`)) return true;
  }
  for (const root of CUSTOM_WRAPPER_ROOTS) {
    if (normPath.startsWith(`${root}/`)) {
      const rest = normPath.slice(root.length + 1);
      if (!rest.includes('/') && ext === '.tsx') return true;
    }
  }
  return false;
}

function summarizeTokensLite(
  cssContent: string | null,
  cssFile: string | null,
  tailwindConfig: string | null,
  tailwindConfigFile: string | null
): ProjectScanResult['tokens'] {
  const hasCss = typeof cssContent === 'string' && cssContent.trim().length > 0;
  const hasTw = typeof tailwindConfig === 'string' && tailwindConfig.trim().length > 0;
  const hexMatch = (hasCss ? cssContent : tailwindConfig)?.match(/#(?:[0-9a-f]{3}|[0-9a-f]{6})\b/i);
  const hasDark = Boolean(cssContent && /(?:\.dark|\[data-theme=['"]?dark['"]?\]|light-dark\()/i.test(cssContent));
  const hasLight = Boolean(cssContent && /(?::root|\.light|\[data-theme=['"]?light['"]?\]|light-dark\()/i.test(cssContent));

  return {
    found: Boolean(hasCss || hasTw),
    sourceFile: hasCss ? cssFile || 'globals.css' : hasTw ? tailwindConfigFile || 'tailwind.config.ts' : null,
    cssFile: hasCss ? cssFile || 'globals.css' : null,
    tailwindConfigFile: hasTw ? tailwindConfigFile || 'tailwind.config.ts' : null,
    polarity: hasCss ? (hasDark && hasLight ? 'dual' : hasDark ? 'dark-only' : 'light-only') : null,
    primaryHex: hexMatch ? hexMatch[0].toUpperCase() : null,
    secondaryHex: null,
    tokenCount: hasCss ? (cssContent.match(/--[a-z0-9-]+\s*:/gi) || []).length : 0,
  };
}

export function scanProjectPayloads({
  packageJson = null,
  componentsJson: rawComponentsInput = null,
  cssContent = null,
  tailwindConfig = null,
  componentFiles = [],
  cssFile = null,
  tailwindConfigFile = null,
  hasTsConfig = false,
  hasTailwindConfigFile = false,
  uiDirectories: explicitUiDirs = null,
}: ProjectScanPayloadsInput = {}): ProjectScanResult {
  const pkg = parseJsonPayload(packageJson);
  const rawComponentsJson = parseJsonPayload(rawComponentsInput);

  const allDeps: Record<string, string> = {
    ...((pkg?.dependencies as Record<string, string>) || {}),
    ...((pkg?.devDependencies as Record<string, string>) || {}),
    ...((pkg?.peerDependencies as Record<string, string>) || {}),
  };

  const framework = detectFramework(allDeps);
  const uiStack = detectUiStack(allDeps);
  const typescript = Boolean(allDeps.typescript) || Boolean(hasTsConfig);
  const primitiveBase = detectPrimitiveBase(allDeps, rawComponentsJson);
  const iconLibrary = detectIconLibrary(allDeps, rawComponentsJson);
  const tailwindVersion = detectTailwindVersion(
    allDeps,
    cssContent,
    tailwindConfig,
    hasTailwindConfigFile || Boolean(tailwindConfigFile)
  );

  const componentsJson = rawComponentsJson
    ? {
        present: true,
        style: typeof rawComponentsJson.style === 'string' ? rawComponentsJson.style : null,
        rsc: typeof rawComponentsJson.rsc === 'boolean' ? rawComponentsJson.rsc : null,
        tsx: typeof rawComponentsJson.tsx === 'boolean' ? rawComponentsJson.tsx : null,
        tailwind:
          rawComponentsJson.tailwind && typeof rawComponentsJson.tailwind === 'object'
            ? (rawComponentsJson.tailwind as Record<string, unknown>)
            : null,
        aliases:
          rawComponentsJson.aliases && typeof rawComponentsJson.aliases === 'object'
            ? (rawComponentsJson.aliases as Record<string, unknown>)
            : null,
        registries:
          rawComponentsJson.registries && typeof rawComponentsJson.registries === 'object'
            ? (rawComponentsJson.registries as Record<string, unknown>)
            : null,
        iconLibrary: typeof rawComponentsJson.iconLibrary === 'string' ? rawComponentsJson.iconLibrary : null,
      }
    : {
        present: false,
        style: null,
        rsc: null,
        tsx: null,
        tailwind: null,
        aliases: null,
        registries: null,
        iconLibrary: null,
      };

  const uiPrefixes = ['src/components/ui', 'components/ui', 'app/components/ui'];
  const aliasUi = componentsJson.aliases?.ui;
  if (typeof aliasUi === 'string' && aliasUi.trim()) {
    const cleaned = aliasUi.trim().replace(/\\/g, '/').replace(/^(@\/|~\/)/, '').replace(/^\.\//, '');
    if (cleaned) uiPrefixes.unshift(cleaned, `src/${cleaned}`);
  }
  const uniqueUiPrefixes = Array.from(new Set(uiPrefixes));

  const uiFiles: Array<{ path: string; name: string; exports: string[] }> = [];
  const componentNames = new Set<string>();
  const discoveredUiDirs = new Set<string>(Array.isArray(explicitUiDirs) ? explicitUiDirs : []);
  const wrapperFileInfos: Array<{ path: string; name: string; exports: string[] }> = [];

  for (const item of Array.isArray(componentFiles) ? componentFiles : []) {
    if (!item || typeof item !== 'object') continue;
    const normPath = normalizeComponentFilePath(item.path);
    if (!normPath || isIgnoredComponentPath(normPath)) continue;

    const ext = getFileExt(normPath);
    if (!COMPONENT_EXTENSIONS.has(ext)) continue;
    if (normPath.endsWith('.d.ts') || /\.(test|spec|stories)\.[^.]+$/i.test(normPath)) continue;
    const stem = getFileStem(normPath, ext);
    if (stem === 'index') continue;

    const source = typeof item.content === 'string' ? item.content : typeof item.source === 'string' ? item.source : '';
    const exportsList = Array.isArray(item.exports) ? item.exports : extractPascalCaseExports(source, ext, stem);
    const fileInfo = { path: normPath, name: stem, exports: exportsList };

    if (isUiComponentPath(normPath, uniqueUiPrefixes)) {
      uiFiles.push(fileInfo);
      const matchedPrefix = uniqueUiPrefixes.find((p) => normPath.startsWith(`${p}/`));
      if (matchedPrefix) discoveredUiDirs.add(matchedPrefix);
      if (exportsList.length > 0) {
        for (const exp of exportsList) componentNames.add(exp);
      } else {
        componentNames.add(toPascalCaseFromFilename(stem));
      }
    } else if (isCustomWrapperPath(normPath, uniqueUiPrefixes)) {
      wrapperFileInfos.push(fileInfo);
    }
  }

  const wrapperEntries: CustomWrapperEntry[] = [];
  const seenWrappers = new Set<string>();
  for (const fileInfo of wrapperFileInfos) {
    const exportsList =
      fileInfo.exports.length > 0
        ? fileInfo.exports
        : [toPascalCaseFromFilename(fileInfo.name)].filter((n) => /^[A-Z][A-Za-z0-9_]*$/.test(n));
    for (const exp of exportsList) {
      const key = `${exp}::${fileInfo.path}`;
      if (seenWrappers.has(key)) continue;
      seenWrappers.add(key);
      wrapperEntries.push({ name: exp, path: fileInfo.path });
    }
  }
  wrapperEntries.sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path));

  return {
    packageName: typeof pkg?.name === 'string' ? pkg.name : null,
    framework,
    typescript,
    primitiveBase,
    iconLibrary,
    tailwindVersion,
    uiStack,
    componentsJson,
    customWrappers: wrapperEntries.slice(0, MAX_CUSTOM_WRAPPERS),
    inventory: {
      uiDirectories: Array.from(discoveredUiDirs),
      files: uiFiles,
      components: Array.from(componentNames).sort(),
    },
    tokens: summarizeTokensLite(cssContent, cssFile, tailwindConfig, tailwindConfigFile),
  };
}

export const VALID_RULE_TARGETS = ['design-md', 'claude', 'cursor', 'agents'] as const;
export type RuleTarget = (typeof VALID_RULE_TARGETS)[number];

export function formatAntiReinventionRules(scanResult: ProjectScanResult, target: RuleTarget = 'design-md'): string {
  if (!VALID_RULE_TARGETS.includes(target)) {
    throw new Error(`Unsupported target "${target}". Expected one of: ${VALID_RULE_TARGETS.join(', ')}.`);
  }
  const uiDirLabel =
    scanResult.inventory.uiDirectories.length > 0
      ? scanResult.inventory.uiDirectories.join(', ')
      : scanResult.componentsJson?.aliases?.ui || 'src/components/ui';
  const componentList =
    scanResult.inventory.components.length > 0 ? scanResult.inventory.components.join(', ') : 'None detected yet';
  const customWrapperList =
    scanResult.customWrappers.length > 0
      ? scanResult.customWrappers.map((w) => `\`${w.name}\` (\`${w.path}\`)`).join(', ')
      : null;
  const tokenSource = scanResult.tokens.cssFile || scanResult.tokens.tailwindConfigFile || 'semantic CSS variables';
  const primitiveRule =
    scanResult.primitiveBase !== 'none'
      ? `- Primitive base is \`${scanResult.primitiveBase}\` — never install a second primitive library.`
      : `- Never install multiple competing primitive libraries.`;
  const tailwindRule =
    scanResult.tailwindVersion === 'v4'
      ? `- Tailwind \`v4\` detected — use \`@import "tailwindcss"\` and \`@theme\` CSS variables; never mix v3 \`@tailwind\` directives.`
      : scanResult.tailwindVersion === 'v3'
        ? `- Tailwind \`v3\` detected — use \`tailwind.config.*\` and \`@tailwind\` directives; never mix v4 \`@theme\` syntax.`
        : `- Keep styling syntax consistent with the existing CSS setup; never mix Tailwind v3 and v4 syntax.`;

  const lines = [
    `## Existing UI Components Inventory (Reuse — Do Not Reinvent)`,
    ``,
    `- Reuse existing UI primitives in \`${uiDirLabel}\`: ${componentList}. Do not create duplicate local wrappers.`,
    ...(customWrapperList ? [`- Reuse existing customWrappers (${customWrapperList}) before creating new shared components.`] : []),
    primitiveRule,
    ...(scanResult.iconLibrary !== 'none' ? [`- Icon library is \`${scanResult.iconLibrary}\` — reuse it consistently.`] : []),
    tailwindRule,
    `- Reuse existing semantic tokens from \`${tokenSource}\`; do not hardcode arbitrary hex colors.`,
  ];

  if (target === 'cursor') {
    return [`---`, `description: Precision Lab UI — Reuse existing UI primitives and tokens`, `alwaysApply: true`, `---`, ``, ...lines].join('\n');
  }
  if (target === 'claude' || target === 'agents') {
    return [`<!-- Precision Lab UI — Anti-Reinvention Rules -->`, ``, ...lines].join('\n');
  }
  return lines.join('\n');
}
