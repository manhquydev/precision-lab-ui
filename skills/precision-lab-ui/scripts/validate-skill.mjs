#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RULE_SEVERITY, auditDirectory } from './audit-ui.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_SKILL_DIR = path.resolve(__dirname, '..');
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

const mcpToolsPath = path.resolve(__dirname, '../../../mcp/tools.mjs');
const mcpResourcesPath = path.resolve(__dirname, '../../../mcp/resources.mjs');
let TOOL_DEFINITIONS = null;
let searchPatternRegistry = null;
let lookupUiTerminology = null;
let listResources = null;

if (fs.existsSync(mcpToolsPath) && fs.existsSync(mcpResourcesPath)) {
  const toolsMod = await import(pathToFileURL(mcpToolsPath).href);
  const resMod = await import(pathToFileURL(mcpResourcesPath).href);
  TOOL_DEFINITIONS = toolsMod.TOOL_DEFINITIONS;
  searchPatternRegistry = toolsMod.searchPatternRegistry;
  lookupUiTerminology = toolsMod.lookupUiTerminology;
  listResources = resMod.listResources;
}

const EMOJI_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;
const KEBAB_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const REQUIRED_EVAL_CATEGORIES = ['positive', 'near_miss', 'adjacent_negative', 'no_skill'];

export function parseFrontmatter(markdown) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(markdown);
  if (!match) {
    return { error: 'Missing YAML frontmatter delimited by ---' };
  }
  const raw = match[1];
  const lines = raw.split(/\r?\n/);
  const data = {};
  let currentKey = null;
  let blockMode = null;
  let blockLines = [];

  function flushBlock() {
    if (currentKey && blockMode) {
      data[currentKey] =
        blockMode === '>'
          ? blockLines.map((l) => l.trim()).join(' ').trim()
          : blockLines.join('\n').trim();
      blockMode = null;
      blockLines = [];
    }
  }

  for (const line of lines) {
    if (blockMode) {
      if (/^[ \t]+/.test(line) || line.trim() === '') {
        blockLines.push(line.replace(/^[ \t]{2}/, ''));
        continue;
      }
      flushBlock();
    }

    if (!line.trim() || /^\s*#/.test(line)) continue;

    const topMatch = /^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (topMatch) {
      currentKey = topMatch[1];
      const val = topMatch[2].trim();
      if (val === '|' || val === '>' || val === '|-' || val === '>-') {
        blockMode = val[0];
        blockLines = [];
      } else if (val === '') {
        data[currentKey] = {};
      } else {
        data[currentKey] = val.replace(/^['"]|['"]$/g, '');
      }
    } else if (/^[ \t]+([a-zA-Z0-9_-]+)\s*:\s*(.*)$/.exec(line) && currentKey && typeof data[currentKey] === 'object') {
      const subMatch = /^[ \t]+([a-zA-Z0-9_-]+)\s*:\s*(.*)$/.exec(line);
      data[currentKey][subMatch[1]] = subMatch[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }
  flushBlock();

  return { data };
}

function stripCodeFences(markdown) {
  const lines = markdown.split(/\r?\n/);
  const out = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      out.push('');
    } else {
      out.push(inFence ? '' : line);
    }
  }
  return out.join('\n');
}

function collectFilesRecursive(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results.sort();
}

function validateMarkdownLinks(filePath, content, errors) {
  const scrubbed = stripCodeFences(content);
  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = linkRe.exec(scrubbed)) !== null) {
    const rawTarget = match[1].trim().split(/\s+/)[0];
    if (
      !rawTarget ||
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('mailto:') ||
      rawTarget.startsWith('#')
    ) {
      continue;
    }
    const cleanTarget = rawTarget.split('#')[0];
    if (!cleanTarget) continue;
    const resolved = path.resolve(path.dirname(filePath), cleanTarget);
    if (!fs.existsSync(resolved)) {
      errors.push(`Broken relative link "${rawTarget}" in ${filePath}`);
    }
  }
}

function checkNoEmojisAndTemplates(filePath, content, { allowTemplates }, errors) {
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (EMOJI_RE.test(line)) {
      errors.push(`UI emoji detected in ${filePath}:${i + 1}`);
    }
    if (!allowTemplates) {
      const noJsxProps = line.replace(/\w+\s*=\s*\{\{[^}]*\}\}/g, '');
      if (/\{\{[^{}]+\}\}/.test(noJsxProps)) {
        errors.push(`Unfinished template marker {{...}} in ${filePath}:${i + 1}`);
      }
    }
  }
}

function checkNoLegacyKeyframePrefix(filePath, content, errors) {
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const match = /\bmq-[a-z0-9-]*/i.exec(lines[i]);
    if (match) {
      errors.push(`Legacy "mq-" keyframe/class prefix "${match[0]}" in ${filePath}:${i + 1}; use "pl-" instead.`);
    }
  }
}

function hasMcpServerWiring(mcpEntry) {
  if (!mcpEntry || typeof mcpEntry !== 'object') return false;
  const args = Array.isArray(mcpEntry.args) ? mcpEntry.args.join(' ') : '';
  return typeof mcpEntry.command === 'string' && args.includes('mcp/server.mjs');
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function hasValidPngSignature(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const buf = fs.readFileSync(filePath);
  if (buf.length < PNG_SIGNATURE.length) return false;
  return buf.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE);
}

function validateManifests(repoRoot, errors) {
  const manifestPaths = [];
  for (const dir of ['.claude-plugin', '.codex-plugin', '.agents', '.gemini', '.antigravity-plugin']) {
    const fullDir = path.join(repoRoot, dir);
    for (const file of collectFilesRecursive(fullDir)) {
      if (file.endsWith('.json')) manifestPaths.push(file);
    }
  }
  const geminiExt = path.join(repoRoot, 'gemini-extension.json');
  if (fs.existsSync(geminiExt)) {
    manifestPaths.push(geminiExt);
  }
  const mcpConfigJson = path.join(repoRoot, 'mcp_config.json');
  if (!fs.existsSync(mcpConfigJson)) {
    errors.push('Missing root mcp_config.json manifest.');
  } else {
    manifestPaths.push(mcpConfigJson);
  }

  const iconPath = path.join(repoRoot, 'assets', 'icon.png');
  if (!fs.existsSync(iconPath)) {
    errors.push('Missing plugin icon: assets/icon.png');
  } else if (!hasValidPngSignature(iconPath)) {
    errors.push('Invalid PNG signature in assets/icon.png');
  }

  for (const manifestPath of manifestPaths) {
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in manifest ${manifestPath}: ${err.message}`);
      continue;
    }

    const rel = path.relative(repoRoot, manifestPath).split(path.sep).join('/');

    if (rel === 'mcp_config.json') {
      const server = parsed?.mcpServers?.['precision-lab-ui'];
      if (!hasMcpServerWiring(server) || server?.cwd !== './' || !Array.isArray(server?.args) || !server.args.includes('--plugin-cwd')) {
        errors.push('Root mcp_config.json must wire mcpServers["precision-lab-ui"] to mcp/server.mjs with "--plugin-cwd" and "cwd": "./".');
      }
      continue;
    }

    if (rel === '.claude-plugin/plugin.json') {
      if (!hasMcpServerWiring(parsed?.mcpServers?.['precision-lab-ui'])) {
        errors.push(`Manifest ${rel} must wire mcpServers["precision-lab-ui"] to mcp/server.mjs.`);
      }
      if (typeof parsed?.icon !== 'string' || !parsed.icon) {
        errors.push('Manifest .claude-plugin/plugin.json must set "icon".');
      }
    }

    if (rel === '.antigravity-plugin/plugin.json') {
      if (parsed?.mcpServers !== undefined) {
        errors.push('Manifest .antigravity-plugin/plugin.json must not include "mcpServers".');
      }
      if (typeof parsed?.logo !== 'string' || !parsed.logo) {
        errors.push('Manifest .antigravity-plugin/plugin.json must set "logo".');
      }
    }

    if (rel === 'gemini-extension.json') {
      const server = parsed?.mcpServers?.['precision-lab-ui'];
      if (!hasMcpServerWiring(server)) {
        errors.push('Manifest gemini-extension.json must wire mcpServers["precision-lab-ui"] to mcp/server.mjs.');
      }
      if (server?.cwd !== undefined) {
        errors.push('Manifest gemini-extension.json must not set "cwd" so relative project paths resolve in the caller workspace.');
      }
    }

    if (rel === '.codex-plugin/plugin.json') {
      const caps = parsed?.interface?.capabilities;
      if (parsed.mcpServers !== './mcp_config.json') {
        errors.push('Manifest .codex-plugin/plugin.json must set "mcpServers": "./mcp_config.json".');
      }
      if (!Array.isArray(caps) || !caps.includes('mcp')) {
        errors.push('Manifest .codex-plugin/plugin.json interface.capabilities must include "mcp".');
      }
    }

    if (parsed.skills !== undefined) {
      const skillEntries = Array.isArray(parsed.skills) ? parsed.skills : [parsed.skills];
      const valid = skillEntries.some((entry) => {
        if (typeof entry !== 'string') return false;
        const resolved = path.resolve(repoRoot, entry);
        return (
          entry.includes('skills/precision-lab-ui') ||
          fs.existsSync(path.join(resolved, 'precision-lab-ui', 'SKILL.md')) ||
          fs.existsSync(path.join(resolved, 'SKILL.md'))
        );
      });
      if (!valid) {
        errors.push(`Manifest ${rel} "skills" field does not point to skills/precision-lab-ui`);
      }
    }

    if (Array.isArray(parsed.plugins)) {
      const hasValidPlugin = parsed.plugins.some((p) => {
        const src = typeof p?.source === 'string' ? p.source : p?.source?.path;
        if (!src) return false;
        const resolved = path.resolve(repoRoot, src);
        return (
          fs.existsSync(path.join(resolved, 'skills', 'precision-lab-ui', 'SKILL.md')) ||
          fs.existsSync(path.join(resolved, 'SKILL.md'))
        );
      });
      if (!hasValidPlugin) {
        errors.push(`Marketplace manifest ${rel} does not reference a path containing skills/precision-lab-ui`);
      }
    }
  }

  return manifestPaths.length;
}

function validateTerminology(assetsDir, errors) {
  const termPath = path.join(assetsDir, 'terminology.json');
  if (!fs.existsSync(termPath)) {
    return 0;
  }

  const raw = fs.readFileSync(termPath, 'utf8');
  if (EMOJI_RE.test(raw)) {
    errors.push('terminology.json must contain zero UI emojis.');
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    errors.push(`Invalid JSON in terminology.json: ${err.message}`);
    return 0;
  }

  if (!Array.isArray(parsed.disciplines) || parsed.disciplines.length === 0) {
    errors.push('terminology.json must contain a non-empty "disciplines" array.');
  }
  if (!Array.isArray(parsed.disambiguations) || parsed.disambiguations.length === 0) {
    errors.push('terminology.json must contain a non-empty "disambiguations" array.');
  }
  if (!Array.isArray(parsed.terms) || parsed.terms.length === 0) {
    errors.push('terminology.json must contain a non-empty "terms" array.');
    return 0;
  }

  const registryPath = path.join(assetsDir, 'registry.json');
  let validRecipeSlugs = null;
  if (fs.existsSync(registryPath)) {
    try {
      const reg = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
      if (Array.isArray(reg.items)) {
        validRecipeSlugs = new Set(reg.items.map((item) => item.slug).filter(Boolean));
      }
    } catch {
      // registry.json parse errors are handled elsewhere if needed
    }
  }

  for (let i = 0; i < parsed.terms.length; i += 1) {
    const term = parsed.terms[i];
    if (!term || typeof term !== 'object') {
      errors.push(`terminology.json term #${i + 1} is not an object.`);
      continue;
    }
    if (!term.slug || typeof term.slug !== 'string') {
      errors.push(`terminology.json term #${i + 1} missing string "slug".`);
    }
    if (!term.canonicalName || typeof term.canonicalName !== 'string') {
      errors.push(`terminology.json term "${term.slug || i + 1}" missing string "canonicalName".`);
    }
    if (validRecipeSlugs && (!term.recipeSlug || !validRecipeSlugs.has(term.recipeSlug))) {
      errors.push(
        `terminology.json term "${term.slug || i + 1}" references unknown recipeSlug "${term.recipeSlug}".`
      );
    }
  }

  return parsed.terms.length;
}

function validateRoutingCases(evalPath, errors) {
  if (!fs.existsSync(evalPath)) {
    errors.push(`Missing eval file: ${evalPath}`);
    return 0;
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(evalPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${evalPath}: ${err.message}`);
    return 0;
  }

  const cases = Array.isArray(parsed) ? parsed : parsed.cases;
  if (!Array.isArray(cases)) {
    errors.push(`${evalPath} must be an array or an object with a "cases" array.`);
    return 0;
  }
  if (cases.length < 18) {
    errors.push(`${evalPath} must contain at least 18 routing cases (found ${cases.length}).`);
  }

  const seenCategories = new Set();
  for (let i = 0; i < cases.length; i += 1) {
    const c = cases[i];
    if (!c || typeof c !== 'object') {
      errors.push(`Eval case #${i + 1} is not an object.`);
      continue;
    }
    if (!c.id || typeof c.id !== 'string') {
      errors.push(`Eval case #${i + 1} missing string "id".`);
    }
    if (!REQUIRED_EVAL_CATEGORIES.includes(c.category)) {
      errors.push(`Eval case "${c.id || i + 1}" has invalid category "${c.category}".`);
    } else {
      seenCategories.add(c.category);
    }
    if (!c.prompt || typeof c.prompt !== 'string') {
      errors.push(`Eval case "${c.id || i + 1}" missing non-empty "prompt".`);
    }
    if (typeof c.shouldTrigger !== 'boolean') {
      errors.push(`Eval case "${c.id || i + 1}" missing boolean "shouldTrigger".`);
    }
    if (!c.rationale || typeof c.rationale !== 'string') {
      errors.push(`Eval case "${c.id || i + 1}" missing non-empty "rationale".`);
    }
  }

  for (const cat of REQUIRED_EVAL_CATEGORIES) {
    if (!seenCategories.has(cat)) {
      errors.push(`${evalPath} is missing required category "${cat}".`);
    }
  }

  return cases.length;
}

export function validateSkillRepo(repoRoot = DEFAULT_REPO_ROOT) {
  const absRoot = path.resolve(repoRoot);
  const hasRepoSkill = fs.existsSync(path.join(absRoot, 'skills', 'precision-lab-ui', 'SKILL.md'));
  const hasMcpServer = fs.existsSync(path.join(absRoot, 'mcp', 'server.mjs'));
  const hasPluginManifest = fs.existsSync(path.join(absRoot, '.claude-plugin', 'plugin.json'));
  const isFullRepo = hasMcpServer || hasPluginManifest;

  let skillDir = path.join(absRoot, 'skills', 'precision-lab-ui');
  let standalone = false;
  if (fs.existsSync(path.join(absRoot, 'SKILL.md')) && !isFullRepo) {
    skillDir = absRoot;
    standalone = true;
  } else if (
    !isFullRepo &&
    fs.existsSync(path.join(absRoot, '.agents', 'skills', 'precision-lab-ui', 'SKILL.md'))
  ) {
    skillDir = path.join(absRoot, '.agents', 'skills', 'precision-lab-ui');
    standalone = true;
  } else if (
    !isFullRepo &&
    fs.existsSync(path.join(DEFAULT_SKILL_DIR, 'SKILL.md')) &&
    absRoot === DEFAULT_REPO_ROOT
  ) {
    skillDir = DEFAULT_SKILL_DIR;
    standalone = true;
  }

  const skillMdPath = path.join(skillDir, 'SKILL.md');
  const errors = [];

  if (!fs.existsSync(skillMdPath)) {
    errors.push(`Missing canonical skill file: ${skillMdPath}`);
    return { valid: false, errors, stats: {} };
  }

  const skillContent = fs.readFileSync(skillMdPath, 'utf8');
  const skillLines = skillContent.split(/\r?\n/).length;
  if (skillLines > 300) {
    errors.push(`SKILL.md exceeds 300 lines (${skillLines} lines).`);
  }

  const fm = parseFrontmatter(skillContent);
  if (fm.error) {
    errors.push(`SKILL.md frontmatter error: ${fm.error}`);
  } else {
    const { name, description, when_to_use: whenToUse } = fm.data;
    if (!name || typeof name !== 'string' || !KEBAB_RE.test(name) || name.length > 64) {
      errors.push(`SKILL.md frontmatter "name" must be kebab-case <= 64 chars (got "${name}").`);
    } else if (name !== path.basename(skillDir)) {
      errors.push(`SKILL.md frontmatter "name" ("${name}") must match directory "${path.basename(skillDir)}".`);
    }

    if (!description || typeof description !== 'string' || description.length > 1024) {
      errors.push(`SKILL.md frontmatter "description" must be 1..1024 chars (got ${description?.length ?? 0}).`);
    } else if (/[<>]/.test(description)) {
      errors.push('SKILL.md frontmatter "description" must not contain angle brackets (< or >).');
    }

    if (whenToUse !== undefined) {
      if (typeof whenToUse !== 'string' || /[<>]/.test(whenToUse)) {
        errors.push('SKILL.md frontmatter "when_to_use" must be a string without angle brackets.');
      }
      const combinedLen = (description?.length || 0) + (typeof whenToUse === 'string' ? whenToUse.length : 0);
      if (combinedLen > 1536) {
        errors.push(`Combined description + when_to_use exceeds 1536 chars (${combinedLen}).`);
      }
    }
  }

  validateMarkdownLinks(skillMdPath, skillContent, errors);
  checkNoEmojisAndTemplates(skillMdPath, skillContent, { allowTemplates: false }, errors);

  // References check
  const refsDir = path.join(skillDir, 'references');
  const refFiles = collectFilesRecursive(refsDir).filter((f) => f.endsWith('.md'));
  for (const refFile of refFiles) {
    const refContent = fs.readFileSync(refFile, 'utf8');
    const refLineCount = refContent.split(/\r?\n/).length;
    if (refLineCount > 300) {
      errors.push(`Reference ${path.relative(absRoot, refFile)} exceeds 300 lines (${refLineCount} lines).`);
    }
    validateMarkdownLinks(refFile, refContent, errors);
    checkNoEmojisAndTemplates(refFile, refContent, { allowTemplates: false }, errors);
    checkNoLegacyKeyframePrefix(refFile, refContent, errors);
  }

  // Assets & recipes check
  const assetsDir = path.join(skillDir, 'assets');
  const assetFiles = collectFilesRecursive(assetsDir);
  for (const assetFile of assetFiles) {
    const isTemplate = assetFile.endsWith('.template.md');
    const content = fs.readFileSync(assetFile, 'utf8');
    checkNoEmojisAndTemplates(assetFile, content, { allowTemplates: isTemplate }, errors);
    checkNoLegacyKeyframePrefix(assetFile, content, errors);
  }

  // Runtime & MCP entrypoints check (repo mode only; standalone skill directories omit mcp/server.mjs)
  let manifestCount = 0;
  let evalCount = 0;
  let terminologyCount = 0;

  if (!standalone) {
    const mcpServerPath = path.join(absRoot, 'mcp', 'server.mjs');
    if (!fs.existsSync(mcpServerPath)) {
      errors.push('Missing MCP server entrypoint: mcp/server.mjs');
    }
    const auditLivePath = path.join(skillDir, 'scripts', 'audit-live.mjs');
    if (!fs.existsSync(auditLivePath)) {
      errors.push('Missing live audit script: skills/precision-lab-ui/scripts/audit-live.mjs');
    }

    manifestCount = validateManifests(absRoot, errors);
    evalCount = validateRoutingCases(path.join(skillDir, 'evals', 'routing-cases.json'), errors);
    terminologyCount = validateTerminology(assetsDir, errors);
  } else {
    if (fs.existsSync(path.join(skillDir, 'evals', 'routing-cases.json'))) {
      evalCount = validateRoutingCases(path.join(skillDir, 'evals', 'routing-cases.json'), errors);
    }
    if (fs.existsSync(path.join(assetsDir, 'terminology.json'))) {
      terminologyCount = validateTerminology(assetsDir, errors);
    }
  }

  const recipeFiles = collectFilesRecursive(path.join(assetsDir, 'recipes')).filter((f) => f.endsWith('.tsx'));
  let extraStats = standalone ? { mode: 'standalone' } : {};

  if (!standalone && absRoot === DEFAULT_REPO_ROOT && TOOL_DEFINITIONS && listResources) {
    const expectedVersion = '6.4.0';
    const pkgPath = path.join(absRoot, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    if (pkg.version !== expectedVersion) {
      errors.push(`package.json version must be ${expectedVersion} (got ${pkg.version}).`);
    }
    if (fm.data?.metadata?.version !== expectedVersion) {
      errors.push(`SKILL.md metadata.version must be ${expectedVersion} (got ${fm.data?.metadata?.version}).`);
    }
    const versionedManifests = [
      'gemini-extension.json',
      '.claude-plugin/plugin.json',
      '.codex-plugin/plugin.json',
      '.antigravity-plugin/plugin.json',
    ];
    for (const rel of versionedManifests) {
      const m = JSON.parse(fs.readFileSync(path.join(absRoot, rel), 'utf8'));
      if (m.version !== expectedVersion) {
        errors.push(`Manifest ${rel} version must be ${expectedVersion} (got ${m.version}).`);
      }
    }
    const claudeMkt = JSON.parse(fs.readFileSync(path.join(absRoot, '.claude-plugin/marketplace.json'), 'utf8'));
    if (claudeMkt.metadata?.version !== expectedVersion || claudeMkt.plugins?.[0]?.version !== expectedVersion) {
      errors.push(`.claude-plugin/marketplace.json versions must be ${expectedVersion}.`);
    }
    const agentsMkt = JSON.parse(fs.readFileSync(path.join(absRoot, '.agents/plugins/marketplace.json'), 'utf8'));
    if (agentsMkt.plugins?.[0]?.version !== expectedVersion) {
      errors.push(`.agents/plugins/marketplace.json plugin version must be ${expectedVersion}.`);
    }

    const staticRuleCount = Object.keys(RULE_SEVERITY).length;
    const resourceCount = listResources().length;
    const toolDefsBytes = Buffer.byteLength(JSON.stringify(TOOL_DEFINITIONS), 'utf8');

    if (recipeFiles.length !== 31) errors.push(`Expected 31 recipes (got ${recipeFiles.length}).`);
    if (refFiles.length !== 14) errors.push(`Expected 14 references (got ${refFiles.length}).`);
    if (staticRuleCount !== 20) errors.push(`Expected 20 static rules (got ${staticRuleCount}).`);
    if (resourceCount !== 19) errors.push(`Expected 19 MCP resources (got ${resourceCount}).`);
    if (TOOL_DEFINITIONS.length !== 13) errors.push(`Expected 13 MCP tools (got ${TOOL_DEFINITIONS.length}).`);
    if (toolDefsBytes >= 12000) errors.push(`TOOL_DEFINITIONS exceeds 12000 bytes (${toolDefsBytes}).`);

    const regData = JSON.parse(fs.readFileSync(path.join(assetsDir, 'registry.json'), 'utf8'));
    const termData = JSON.parse(fs.readFileSync(path.join(assetsDir, 'terminology.json'), 'utf8'));
    if (regData.version !== expectedVersion) errors.push(`registry.json version must be ${expectedVersion}.`);
    if (termData.version !== expectedVersion) errors.push(`terminology.json version must be ${expectedVersion}.`);

    const recipeSlugs = new Set((regData.items || []).map((i) => i.slug));
    if (!Array.isArray(regData.blocks) || regData.blocks.length !== 5) {
      errors.push(`Expected 5 blocks in registry.json (got ${Array.isArray(regData.blocks) ? regData.blocks.length : 'non-array'}).`);
    } else {
      if (EMOJI_RE.test(JSON.stringify(regData.blocks))) {
        errors.push('registry.json blocks must contain zero UI emojis.');
      }
      for (const block of regData.blocks) {
        if (block.type !== 'registry:block') {
          errors.push(`Block "${block.slug}" must have type "registry:block".`);
        }
        if (!Array.isArray(block.registryDependencies) || block.registryDependencies.length === 0) {
          errors.push(`Block "${block.slug}" must have non-empty registryDependencies.`);
        } else {
          for (const dep of block.registryDependencies) {
            if (!recipeSlugs.has(dep)) {
              errors.push(`Block "${block.slug}" references unknown recipe "${dep}".`);
            }
          }
        }
      }
    }

    const compactRegistryBytes = Buffer.byteLength(JSON.stringify(searchPatternRegistry(regData, {})), 'utf8');
    const compactTermBytes = Buffer.byteLength(JSON.stringify(lookupUiTerminology(termData, {})), 'utf8');
    if (compactRegistryBytes >= 5000) errors.push(`Compact search_pattern_registry exceeds 5000 bytes (${compactRegistryBytes}).`);
    if (compactTermBytes >= 8000) errors.push(`Compact lookup_ui_terminology exceeds 8000 bytes (${compactTermBytes}).`);

    const recipeAudit = auditDirectory(path.join(assetsDir, 'recipes'));
    if (recipeAudit.errors > 0 || recipeAudit.warnings > 0) {
      errors.push(
        `Recipe directory failed strict static UI audit (${recipeAudit.errors} errors, ${recipeAudit.warnings} warnings).`
      );
    }

    extraStats = {
      recipeCount: recipeFiles.length,
      blockCount: Array.isArray(regData.blocks) ? regData.blocks.length : 0,
      staticRuleCount,
      resourceCount,
      toolDefsBytes,
      compactRegistryBytes,
      compactTermBytes,
    };
  }

  return {
    valid: errors.length === 0,
    errors,
    stats: {
      skillLines,
      referenceCount: refFiles.length,
      assetCount: assetFiles.length,
      manifestCount,
      evalCount,
      terminologyCount,
      ...extraStats,
    },
  };
}

export function printHelp() {
  process.stdout.write(`Usage: validate-skill.mjs [options]

Validate precision-lab-ui SKILL.md, references, assets, manifests, and routing evals.

Options:
  --root <dir>   Repository root directory (default: auto-detected)
  -h, --help     Show this help message
`);
}

export function parseArgs(argv) {
  const opts = { root: DEFAULT_REPO_ROOT, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--root') {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) throw new Error('Missing value for --root');
      opts.root = path.resolve(val);
      i += 1;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

export function runValidate(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) {
    printHelp();
    return { exitCode: 0, help: true };
  }
  const result = validateSkillRepo(opts.root);
  if (result.valid) {
    process.stdout.write(
      `Skill validation passed (${result.stats.skillLines} SKILL.md lines, ${result.stats.referenceCount} refs, ${result.stats.manifestCount} manifests, ${result.stats.evalCount} evals).\n`
    );
    return { exitCode: 0, result };
  }
  for (const err of result.errors) {
    process.stderr.write(`[error] ${err}\n`);
  }
  return { exitCode: 1, result };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const res = runValidate();
    process.exit(res.exitCode);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }
}
