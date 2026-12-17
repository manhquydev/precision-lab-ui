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

export interface RouteShellInfo {
  routeDir: string | null;
  routeCount: number;
  dominantMaxWidth: string | null;
  shellWrappers: string[];
}

export interface ProjectScanPayloadsInput {
  packageJson?: Record<string, unknown> | string | null;
  componentsJson?: Record<string, unknown> | string | null;
  cssContent?: string | null;
  tailwindConfig?: string | null;
  componentFiles?: ProjectComponentFileInput[];
  routeFiles?: ProjectComponentFileInput[];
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
  routeShell: RouteShellInfo;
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
const ROUTE_DIRS = ['src/routes', 'src/pages', 'src/app', 'app', 'pages'] as const;
const MAX_ROUTE_FILES = 30;
const SHELL_WRAPPER_NAME_RE = /(?:Shell|Layout|Header|Container|Frame|Page)/i;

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

function matchRouteDir(normPath: string): string | null {
  for (const dir of ROUTE_DIRS) {
    if (normPath.startsWith(`${dir}/`)) return dir;
  }
  return null;
}

function isSkippedRoutePath(normPath: string): boolean {
  if (!normPath || isIgnoredComponentPath(normPath)) return true;
  if (normPath.endsWith('.d.ts')) return true;
  const baseName = normPath.slice(normPath.lastIndexOf('/') + 1);
  if (baseName.startsWith('.env')) return true;
  if (/^api\./i.test(baseName) || /\/api\//i.test(normPath)) return true;
  if (/\.(test|spec|stories)\.[^.]+$/i.test(baseName)) return true;
  const ext = getFileExt(normPath);
  if (!COMPONENT_EXTENSIONS.has(ext)) return true;
  const stem = getFileStem(normPath, ext);
  if (stem === '__root' || stem === '_app' || stem === '_document') return true;
  return false;
}

function extractRouteMaxWidthTokens(source: string): string[] {
  if (!source) return [];
  const tokens: string[] = [];
  const containerTagRe = /<(?:main|div|section)\b[^>]*\bclass(?:Name)?\s*=\s*(?:["'`][^"'`]*["'`]|\{[^}]*\})/gi;
  let match: RegExpExecArray | null;
  while ((match = containerTagRe.exec(source)) !== null) {
    const tagText = match[0];
    if (!/\bmx-auto\b/.test(tagText)) continue;
    const maxWMatches = tagText.match(
      /\bmax-w-(?:2xl|3xl|4xl|5xl|6xl|7xl|full|prose|screen-(?:sm|md|lg|xl|2xl)|\[[^\]]+\])/g
    );
    if (maxWMatches) {
      for (const token of maxWMatches) tokens.push(token);
    }
  }
  if (tokens.length > 0) return tokens;

  const fallbackMatches = source.match(/\bmax-w-(?:3xl|4xl|5xl|6xl|7xl|screen-(?:md|lg|xl|2xl))\b/g);
  return fallbackMatches ? Array.from(fallbackMatches) : [];
}

function extractRouteShellWrappers(source: string): string[] {
  if (!source) return [];
  const found: string[] = [];
  const jsxTagRe = /<([A-Z][A-Za-z0-9]*(?:Shell|Layout|Header|Container|Frame|Page))\b/g;
  let match: RegExpExecArray | null;
  while ((match = jsxTagRe.exec(source)) !== null) {
    found.push(match[1]);
  }
  return found;
}

function analyzeRouteShell(
  routeFiles: ProjectComponentFileInput[],
  customWrappers: CustomWrapperEntry[]
): RouteShellInfo {
  const dirCounts = new Map<string, number>();
  const maxWidthCounts = new Map<string, number>();
  const shellWrapperSet = new Set<string>();
  const inspectedPaths = new Set<string>();

  for (const wrapper of customWrappers) {
    if (SHELL_WRAPPER_NAME_RE.test(wrapper.name) || SHELL_WRAPPER_NAME_RE.test(wrapper.path)) {
      shellWrapperSet.add(wrapper.name);
    }
  }

  let routeCount = 0;
  for (const item of Array.isArray(routeFiles) ? routeFiles : []) {
    if (routeCount >= MAX_ROUTE_FILES) break;
    if (!item || typeof item !== 'object') continue;
    const normPath = normalizeComponentFilePath(item.path);
    if (!normPath || inspectedPaths.has(normPath)) continue;
    const matchedDir = matchRouteDir(normPath);
    if (!matchedDir || isSkippedRoutePath(normPath)) continue;

    inspectedPaths.add(normPath);
    routeCount += 1;
    dirCounts.set(matchedDir, (dirCounts.get(matchedDir) || 0) + 1);

    const source = typeof item.content === 'string' ? item.content : typeof item.source === 'string' ? item.source : '';
    const tokens = Array.from(new Set(extractRouteMaxWidthTokens(source)));
    for (const token of tokens) {
      maxWidthCounts.set(token, (maxWidthCounts.get(token) || 0) + 1);
    }
    for (const wrapperName of extractRouteShellWrappers(source)) {
      shellWrapperSet.add(wrapperName);
    }
  }

  let routeDir: string | null = null;
  let bestDirCount = 0;
  for (const dir of ROUTE_DIRS) {
    const count = dirCounts.get(dir) || 0;
    if (count > bestDirCount) {
      bestDirCount = count;
      routeDir = dir;
    }
  }

  let dominantMaxWidth: string | null = null;
  let bestMaxWidthCount = 0;
  for (const [token, count] of maxWidthCounts.entries()) {
    if (count > bestMaxWidthCount) {
      bestMaxWidthCount = count;
      dominantMaxWidth = token;
    }
  }

  return {
    routeDir,
    routeCount,
    dominantMaxWidth,
    shellWrappers: Array.from(shellWrapperSet),
  };
}

export function scanProjectPayloads({
  packageJson = null,
  componentsJson: rawComponentsInput = null,
  cssContent = null,
  tailwindConfig = null,
  componentFiles = [],
  routeFiles = [],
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

  const customWrappers = wrapperEntries.slice(0, MAX_CUSTOM_WRAPPERS);
  const effectiveRouteFiles =
    Array.isArray(routeFiles) && routeFiles.length > 0
      ? routeFiles
      : (Array.isArray(componentFiles) ? componentFiles : []).filter((item) => {
          const norm = normalizeComponentFilePath(item?.path);
          return Boolean(norm && matchRouteDir(norm));
        });
  const routeShell = analyzeRouteShell(effectiveRouteFiles, customWrappers);

  return {
    packageName: typeof pkg?.name === 'string' ? pkg.name : null,
    framework,
    typescript,
    primitiveBase,
    iconLibrary,
    tailwindVersion,
    uiStack,
    componentsJson,
    customWrappers,
    routeShell,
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

  const shellWrappers = Array.isArray(scanResult.routeShell?.shellWrappers)
    ? scanResult.routeShell.shellWrappers
    : [];
  const dominantMaxWidth = scanResult.routeShell?.dominantMaxWidth || null;

  const lines = [
    `## Existing UI Components Inventory (Reuse — Do Not Reinvent)`,
    ``,
    `- Reuse existing UI primitives in \`${uiDirLabel}\`: ${componentList}. Do not create duplicate local wrappers.`,
    ...(customWrapperList ? [`- Reuse existing customWrappers (${customWrapperList}) before creating new shared components.`] : []),
    primitiveRule,
    ...(scanResult.iconLibrary !== 'none' ? [`- Icon library is \`${scanResult.iconLibrary}\` — reuse it consistently.`] : []),
    tailwindRule,
    `- Reuse existing semantic tokens from \`${tokenSource}\`; do not hardcode arbitrary hex colors.`,
    ``,
    `### Page Composition & Async State Contract`,
    ...(shellWrappers.length > 0
      ? [
          `- Reuse detected page shell wrapper(s) (${shellWrappers.map((w) => `\`${w}\``).join(', ')}) instead of inventing ad-hoc page layouts.`,
        ]
      : [
          `- Reuse existing page shell/layout wrappers when present instead of duplicating top-level navigation or chrome.`,
        ]),
    ...(dominantMaxWidth
      ? [`- Page Max-Width: \`${dominantMaxWidth}\` — keep top-level route containers aligned to this width.`]
      : []),
    `- Always write mobile-first grids (\`grid-cols-1\` base before \`md:grid-cols-*\` or \`lg:grid-cols-*\`) so multi-column layouts collapse cleanly on narrow viewports.`,
    `- Implement all 3 async states on data-fetching views: \`loading\` skeleton (\`aria-busy="true"\`), \`empty\` CTA state, and \`error\` alert (\`role="alert"\`) with retry.`,
  ];

  if (target === 'cursor') {
    return [`---`, `description: Precision Lab UI — Reuse existing UI primitives and tokens`, `alwaysApply: true`, `---`, ``, ...lines].join('\n');
  }
  if (target === 'claude' || target === 'agents') {
    return [`<!-- Precision Lab UI — Anti-Reinvention Rules -->`, ``, ...lines].join('\n');
  }
  return lines.join('\n');
}

export type DoctorCheckId =
  | 'design-contract'
  | 'agent-guardrails'
  | 'realtime-hook'
  | 'token-architecture'
  | 'primitive-inventory';

export type DoctorCheckStatus = 'pass' | 'warn' | 'fail';

export interface DoctorCheckResult {
  id: DoctorCheckId;
  label: string;
  status: DoctorCheckStatus;
  score: number;
  maxScore: number;
  summary: string;
  evidence: string[];
}

export interface DoctorActionItem {
  priority: number;
  checkId: DoctorCheckId;
  title: string;
  reason: string;
  command: string;
}

export interface ProjectDoctorContext {
  projectDir?: string | null;
  designMdPresent?: boolean;
  designMdContent?: string | null;
  claudeMdPresent?: boolean;
  agentsMdPresent?: boolean;
  cursorRulesPresent?: boolean;
  guardrailFiles?: string[];
  claudeSettingsContent?: string | null;
  cursorHooksContent?: string | null;
  preCommitHookContent?: string | null;
  cssContent?: string | null;
  tailwindConfig?: string | null;
}

export interface ProjectDoctorReport {
  projectDir: string | null;
  readinessScore: number;
  maxScore: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  framework: string;
  tailwindVersion: TailwindVersion;
  checks: DoctorCheckResult[];
  ownedPrimitives: string[];
  customWrappers: CustomWrapperEntry[];
  actionPlan: DoctorActionItem[];
}

function computeDoctorGrade(score: number): 'A' | 'B' | 'C' | 'D' | 'F' {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 65) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

function evaluateDesignContract(
  designMdPresent?: boolean,
  designMdContent?: string | null
): DoctorCheckResult {
  const maxScore = 25;
  const content = typeof designMdContent === 'string' ? designMdContent : '';
  const present = Boolean(designMdPresent || content.trim().length > 0);
  if (!present) {
    return {
      id: 'design-contract',
      label: 'Design Contract (DESIGN.md)',
      status: 'fail',
      score: 0,
      maxScore,
      summary: 'DESIGN.md is missing; AI agents lack an authoritative polarity and token contract.',
      evidence: [],
    };
  }

  const hasPolarity = /\b(light|dark|dual|polarity|color-scheme)\b/i.test(content);
  const hasTokens =
    /#[0-9a-fA-F]{3,8}\b|--[a-z0-9-]+|\b(?:oklch|hsl|rgb)\s*\(|\b(?:tokens?|surface|foreground|primary|accent)\b/i.test(
      content
    );
  const evidence = ['DESIGN.md'];
  if (hasPolarity) evidence.push('polarity specified');
  if (hasTokens) evidence.push('tokens specified');

  if (hasPolarity && hasTokens) {
    return {
      id: 'design-contract',
      label: 'Design Contract (DESIGN.md)',
      status: 'pass',
      score: maxScore,
      maxScore,
      summary: 'DESIGN.md is present and defines polarity and color/design tokens.',
      evidence,
    };
  }

  return {
    id: 'design-contract',
    label: 'Design Contract (DESIGN.md)',
    status: 'warn',
    score: 12,
    maxScore,
    summary: `DESIGN.md is present but incomplete (missing ${!hasPolarity && !hasTokens ? 'polarity and tokens' : !hasPolarity ? 'polarity' : 'tokens'}).`,
    evidence,
  };
}

function evaluateAgentGuardrails(ctx: ProjectDoctorContext): DoctorCheckResult {
  const maxScore = 20;
  const files = Array.isArray(ctx.guardrailFiles) ? [...ctx.guardrailFiles] : [];
  if (ctx.claudeMdPresent && !files.includes('CLAUDE.md')) files.push('CLAUDE.md');
  if (ctx.agentsMdPresent && !files.includes('AGENTS.md')) files.push('AGENTS.md');
  if (ctx.cursorRulesPresent && !files.includes('.cursor/rules')) files.push('.cursor/rules');

  if (files.length > 0) {
    return {
      id: 'agent-guardrails',
      label: 'Agent Guardrails (CLAUDE.md / AGENTS.md / .cursor/rules)',
      status: 'pass',
      score: maxScore,
      maxScore,
      summary: `Agent guardrail file(s) present: ${files.join(', ')}.`,
      evidence: files,
    };
  }

  return {
    id: 'agent-guardrails',
    label: 'Agent Guardrails (CLAUDE.md / AGENTS.md / .cursor/rules)',
    status: 'fail',
    score: 0,
    maxScore,
    summary: 'No CLAUDE.md, AGENTS.md, or .cursor/rules found to enforce anti-reinvention rules.',
    evidence: [],
  };
}

function evaluateRealtimeHook(ctx: ProjectDoctorContext): DoctorCheckResult {
  const maxScore = 20;
  const hookSources: Array<{ name: string; content: string | null | undefined }> = [
    { name: '.claude/settings.json', content: ctx.claudeSettingsContent },
    { name: '.cursor/hooks.json', content: ctx.cursorHooksContent },
    { name: '.git/hooks/pre-commit', content: ctx.preCommitHookContent },
  ];

  const wiredFull: string[] = [];
  const wiredPartial: string[] = [];

  for (const src of hookSources) {
    if (typeof src.content !== 'string' || !src.content.trim()) continue;
    const mentionsAudit = /precision-lab-audit|audit-ui\.mjs/i.test(src.content);
    const hasHookStdin = /--hook-stdin\b/.test(src.content);
    if (mentionsAudit && (hasHookStdin || src.name === '.git/hooks/pre-commit')) {
      wiredFull.push(hasHookStdin ? `${src.name} (--hook-stdin)` : src.name);
    } else if (mentionsAudit) {
      wiredPartial.push(src.name);
    }
  }

  if (wiredFull.length > 0) {
    return {
      id: 'realtime-hook',
      label: 'Realtime Audit Hook (--hook-stdin)',
      status: 'pass',
      score: maxScore,
      maxScore,
      summary: `Realtime precision-lab-audit hook wired in ${wiredFull.join(', ')}.`,
      evidence: wiredFull,
    };
  }

  if (wiredPartial.length > 0) {
    return {
      id: 'realtime-hook',
      label: 'Realtime Audit Hook (--hook-stdin)',
      status: 'warn',
      score: 10,
      maxScore,
      summary: `Audit reference found in ${wiredPartial.join(', ')}, but missing --hook-stdin for realtime PostToolUse enforcement.`,
      evidence: wiredPartial,
    };
  }

  return {
    id: 'realtime-hook',
    label: 'Realtime Audit Hook (--hook-stdin)',
    status: 'fail',
    score: 0,
    maxScore,
    summary:
      'No .claude/settings.json, .cursor/hooks.json, or .git/hooks/pre-commit wired to precision-lab-audit (--hook-stdin).',
    evidence: [],
  };
}

function evaluateTokenArchitecture(
  scanResult: Partial<ProjectScanResult>,
  ctx: ProjectDoctorContext
): DoctorCheckResult {
  const maxScore = 20;
  const cssContent = typeof ctx.cssContent === 'string' ? ctx.cssContent : '';
  const tailwindVersion: TailwindVersion = scanResult.tailwindVersion ?? 'none';
  const tokens = scanResult.tokens ?? {
    found: false,
    sourceFile: null,
    cssFile: null,
    tailwindConfigFile: null,
    polarity: null,
    primaryHex: null,
    secondaryHex: null,
    tokenCount: 0,
  };

  const hasV4ImportOrTheme =
    /@import\s+["']tailwindcss["']/.test(cssContent) || /@theme(?:\s+inline)?\s*\{/.test(cssContent);
  const hasThemeInline = /@theme\s+inline\s*\{/.test(cssContent);
  const hasV3Directives = /@tailwind\s+(?:utilities|base|components)\b/.test(cssContent);
  const hasCssVars =
    Boolean(tokens.cssFile && tokens.tokenCount > 0) ||
    /--(?:background|foreground|primary|surface|accent|border)\s*:/.test(cssContent);

  const hasMixedDrift =
    (hasV4ImportOrTheme && hasV3Directives) ||
    (tailwindVersion === 'v4' &&
      Boolean(tokens.tailwindConfigFile) &&
      !/@config\s+/.test(cssContent));

  const evidence: string[] = [];
  if (tailwindVersion !== 'none') evidence.push(`tailwind:${tailwindVersion}`);
  if (hasThemeInline) evidence.push('@theme inline');
  if (tokens.cssFile) evidence.push(tokens.cssFile);
  if (tokens.tailwindConfigFile) evidence.push(tokens.tailwindConfigFile);
  if (tokens.tokenCount > 0) evidence.push(`${tokens.tokenCount} tokens`);

  if (hasMixedDrift) {
    return {
      id: 'token-architecture',
      label: 'Token Architecture',
      status: 'warn',
      score: 10,
      maxScore,
      summary:
        'Mixed Tailwind v3/v4 token configuration detected; consolidate on Tailwind v4 @theme inline or clean v3 config.',
      evidence,
    };
  }

  if (hasThemeInline || hasCssVars) {
    return {
      id: 'token-architecture',
      label: 'Token Architecture',
      status: 'pass',
      score: maxScore,
      maxScore,
      summary: hasThemeInline
        ? 'Tailwind v4 @theme inline and semantic CSS variables configured cleanly.'
        : 'Semantic CSS variables configured without mixed v3/v4 drift.',
      evidence,
    };
  }

  if (tokens.found) {
    return {
      id: 'token-architecture',
      label: 'Token Architecture',
      status: 'warn',
      score: 10,
      maxScore,
      summary:
        'Token config detected, but no semantic CSS variables or Tailwind v4 @theme inline block found.',
      evidence,
    };
  }

  return {
    id: 'token-architecture',
    label: 'Token Architecture',
    status: 'fail',
    score: 0,
    maxScore,
    summary: 'No Tailwind v4 @theme inline or semantic CSS variables detected.',
    evidence,
  };
}

function evaluatePrimitiveInventory(
  scanResult: Partial<ProjectScanResult>,
  hasGovernanceContract: boolean
): { ownedPrimitives: string[]; check: DoctorCheckResult } {
  const maxScore = 15;
  const ownedPrimitives = Array.isArray(scanResult.inventory?.components)
    ? Array.from(new Set(scanResult.inventory.components)).sort()
    : [];
  const uiDirs = Array.isArray(scanResult.inventory?.uiDirectories)
    ? scanResult.inventory.uiDirectories
    : [];

  const evidence = [...uiDirs, ...(ownedPrimitives.length ? [`${ownedPrimitives.length} primitives`] : [])];

  if (ownedPrimitives.length === 0) {
    return {
      ownedPrimitives,
      check: {
        id: 'primitive-inventory',
        label: 'Primitive Inventory (components/ui/*)',
        status: 'fail',
        score: 0,
        maxScore,
        summary: 'No UI primitives discovered in components/ui/*; agents may invent ad-hoc components.',
        evidence,
      },
    };
  }

  if (hasGovernanceContract) {
    return {
      ownedPrimitives,
      check: {
        id: 'primitive-inventory',
        label: 'Primitive Inventory (components/ui/*)',
        status: 'pass',
        score: maxScore,
        maxScore,
        summary: `${ownedPrimitives.length} UI primitive(s) inventoried and protected against AI reinvention.`,
        evidence,
      },
    };
  }

  return {
    ownedPrimitives,
    check: {
      id: 'primitive-inventory',
      label: 'Primitive Inventory (components/ui/*)',
      status: 'warn',
      score: 8,
      maxScore,
      summary: `${ownedPrimitives.length} UI primitive(s) discovered, but no DESIGN.md or agent guardrails protect them from reinvention.`,
      evidence,
    },
  };
}

function buildDoctorActionPlan(checks: DoctorCheckResult[]): DoctorActionItem[] {
  const actions: Array<Omit<DoctorActionItem, 'priority'>> = [];
  const checkMap = Object.fromEntries(checks.map((c) => [c.id, c])) as Partial<
    Record<DoctorCheckId, DoctorCheckResult>
  >;

  if (checkMap['design-contract'] && checkMap['design-contract'].status !== 'pass') {
    actions.push({
      checkId: 'design-contract',
      title:
        checkMap['design-contract'].status === 'fail'
          ? 'Create DESIGN.md polarity and token contract'
          : 'Complete DESIGN.md with explicit polarity and tokens',
      reason: checkMap['design-contract'].summary,
      command: 'precision-lab-scan . --bootstrap --dry-run',
    });
  }

  if (checkMap['agent-guardrails'] && checkMap['agent-guardrails'].status !== 'pass') {
    actions.push({
      checkId: 'agent-guardrails',
      title: 'Add agent anti-reinvention guardrails (CLAUDE.md / AGENTS.md / .cursor/rules)',
      reason: checkMap['agent-guardrails'].summary,
      command: 'precision-lab-scan . --bootstrap --dry-run',
    });
  }

  if (checkMap['realtime-hook'] && checkMap['realtime-hook'].status !== 'pass') {
    actions.push({
      checkId: 'realtime-hook',
      title: 'Wire realtime precision-lab-audit --hook-stdin enforcement',
      reason: checkMap['realtime-hook'].summary,
      command: 'precision-lab-scan . --bootstrap --dry-run',
    });
  }

  if (checkMap['token-architecture'] && checkMap['token-architecture'].status !== 'pass') {
    actions.push({
      checkId: 'token-architecture',
      title: 'Inspect and align CSS token architecture (Tailwind v4 @theme inline / semantic CSS vars)',
      reason: checkMap['token-architecture'].summary,
      command: 'node skills/precision-lab-ui/scripts/scan-project.mjs . --format json',
    });
  }

  if (checkMap['primitive-inventory'] && checkMap['primitive-inventory'].status !== 'pass') {
    actions.push({
      checkId: 'primitive-inventory',
      title: 'Inventory and protect components/ui/* primitives against AI reinvention',
      reason: checkMap['primitive-inventory'].summary,
      command: 'node skills/precision-lab-ui/scripts/scan-project.mjs . --emit-rules agents',
    });
  }

  return actions.map((item, idx) => ({
    priority: idx + 1,
    ...item,
  }));
}

export function diagnoseProjectUiReadiness(
  scanResult: Partial<ProjectScanResult> & { projectDir?: string | null },
  context: ProjectDoctorContext = {}
): ProjectDoctorReport {
  const safeScan = scanResult || {};
  const projectDir = context.projectDir ?? safeScan.projectDir ?? null;

  const designCheck = evaluateDesignContract(context.designMdPresent, context.designMdContent);
  const guardrailsCheck = evaluateAgentGuardrails(context);
  const hookCheck = evaluateRealtimeHook(context);
  const tokenCheck = evaluateTokenArchitecture(safeScan, context);
  const hasGovernanceContract =
    designCheck.status !== 'fail' || guardrailsCheck.status === 'pass';
  const { ownedPrimitives, check: primitiveCheck } = evaluatePrimitiveInventory(
    safeScan,
    hasGovernanceContract
  );

  const checks = [designCheck, guardrailsCheck, hookCheck, tokenCheck, primitiveCheck];
  const readinessScore = checks.reduce((sum, c) => sum + c.score, 0);
  const maxScore = checks.reduce((sum, c) => sum + c.maxScore, 0);
  const grade = computeDoctorGrade(readinessScore);
  const actionPlan = buildDoctorActionPlan(checks);

  return {
    projectDir,
    readinessScore,
    maxScore,
    grade,
    framework: safeScan.framework ?? 'unknown',
    tailwindVersion: safeScan.tailwindVersion ?? 'none',
    checks,
    ownedPrimitives,
    customWrappers: Array.isArray(safeScan.customWrappers) ? safeScan.customWrappers : [],
    actionPlan,
  };
}

export const VALID_BOOTSTRAP_AGENTS = ['claude', 'cursor', 'agents', 'all'] as const;
export type BootstrapAgent = (typeof VALID_BOOTSTRAP_AGENTS)[number];
export type BootstrapAction = 'create' | 'overwrite' | 'skip-existing';

export interface BootstrapPlannedFile {
  path: string;
  kind: 'design-contract' | 'guardrail' | 'realtime-hook';
  exists: boolean;
  action: BootstrapAction;
  content: string;
}

export interface ProjectBootstrapPlan {
  agent: BootstrapAgent;
  force: boolean;
  files: BootstrapPlannedFile[];
}

export interface BootstrapPlanOptions {
  agent?: BootstrapAgent;
  force?: boolean;
}

function synthesizeDesignMd(scanResult: ProjectScanResult): string {
  const brand = scanResult.packageName || 'Project';
  const polarity = scanResult.tokens?.polarity || 'dual';
  const primaryHex = scanResult.tokens?.primaryHex || '#0F62FE';
  const secondaryHex = scanResult.tokens?.secondaryHex || null;
  const tokenSource =
    scanResult.tokens?.cssFile || scanResult.tokens?.tailwindConfigFile || 'semantic CSS variables';

  const headerLines = [
    `# ${brand} — Design Contract`,
    ``,
    `## Brand & Polarity`,
    `- Polarity: \`${polarity}\``,
    `- Primary Token: \`${primaryHex}\` (\`--primary\`)`,
    ...(secondaryHex ? [`- Secondary Token: \`${secondaryHex}\` (\`--secondary\`)`] : []),
    `- Token Source: \`${tokenSource}\``,
    `- Framework: \`${scanResult.framework || 'unknown'}\``,
    ``,
  ];

  return `${headerLines.join('\n')}${formatAntiReinventionRules(scanResult, 'design-md')}\n`;
}

function buildClaudeHookSettingsJson(): string {
  return `${JSON.stringify(
    {
      hooks: {
        PostToolUse: [
          {
            matcher: 'Write|Edit|MultiEdit',
            hooks: [
              {
                type: 'command',
                command: 'node skills/precision-lab-ui/scripts/audit-ui.mjs --hook-stdin --ux --strict',
              },
            ],
          },
        ],
      },
    },
    null,
    2
  )}\n`;
}

function buildCursorHooksJson(): string {
  return `${JSON.stringify(
    {
      version: 1,
      hooks: {
        afterFileEdit: [
          {
            command: 'node skills/precision-lab-ui/scripts/audit-ui.mjs --hook-stdin --ux --strict',
          },
        ],
      },
    },
    null,
    2
  )}\n`;
}

export function planProjectUiBootstrap(
  scanResult: ProjectScanResult,
  doctorContext: ProjectDoctorContext & {
    claudeSettingsPresent?: boolean;
    cursorHooksPresent?: boolean;
  } = {},
  options: BootstrapPlanOptions = {}
): ProjectBootstrapPlan {
  const agent = options.agent ?? 'all';
  if (!VALID_BOOTSTRAP_AGENTS.includes(agent)) {
    throw new Error(
      `Invalid --agent "${agent}". Expected one of: ${VALID_BOOTSTRAP_AGENTS.join(', ')}`
    );
  }
  const force = Boolean(options.force);
  const claudeSettingsPresent = Boolean(
    doctorContext.claudeSettingsPresent ??
      (typeof doctorContext.claudeSettingsContent === 'string' &&
        doctorContext.claudeSettingsContent.trim().length > 0)
  );
  const cursorHooksPresent = Boolean(
    doctorContext.cursorHooksPresent ??
      (typeof doctorContext.cursorHooksContent === 'string' &&
        doctorContext.cursorHooksContent.trim().length > 0)
  );

  const candidates: Array<Omit<BootstrapPlannedFile, 'action'>> = [
    {
      path: 'DESIGN.md',
      kind: 'design-contract',
      exists: Boolean(doctorContext.designMdPresent),
      content: synthesizeDesignMd(scanResult),
    },
  ];

  if (agent === 'agents' || agent === 'all') {
    candidates.push({
      path: 'AGENTS.md',
      kind: 'guardrail',
      exists: Boolean(doctorContext.agentsMdPresent),
      content: formatAntiReinventionRules(scanResult, 'agents'),
    });
  }

  if (agent === 'claude' || agent === 'all') {
    candidates.push({
      path: 'CLAUDE.md',
      kind: 'guardrail',
      exists: Boolean(doctorContext.claudeMdPresent),
      content: formatAntiReinventionRules(scanResult, 'claude'),
    });
    candidates.push({
      path: '.claude/settings.json',
      kind: 'realtime-hook',
      exists: claudeSettingsPresent,
      content: buildClaudeHookSettingsJson(),
    });
  }

  if (agent === 'cursor' || agent === 'all') {
    candidates.push({
      path: '.cursor/rules/precision-lab-ui.mdc',
      kind: 'guardrail',
      exists: Boolean(doctorContext.cursorRulesPresent),
      content: formatAntiReinventionRules(scanResult, 'cursor'),
    });
    candidates.push({
      path: '.cursor/hooks.json',
      kind: 'realtime-hook',
      exists: cursorHooksPresent,
      content: buildCursorHooksJson(),
    });
  }

  return {
    agent,
    force,
    files: candidates.map((item) => ({
      ...item,
      action: item.exists ? (force ? 'overwrite' : 'skip-existing') : 'create',
    })),
  };
}
