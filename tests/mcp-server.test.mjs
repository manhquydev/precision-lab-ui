import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const RELEASE_VERSION = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8')).version;
const SERVER_PATH = path.join(REPO_ROOT, 'mcp', 'server.mjs');

class McpStdioClient {
  constructor({ args = [], onServerRequest = null } = {}) {
    this.child = spawn(process.execPath, [SERVER_PATH, ...args], {
      cwd: REPO_ROOT,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    this.nextId = 1;
    this.pending = new Map();
    this.onServerRequest = onServerRequest;
    this.stderr = '';
    this.buffer = '';

    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (chunk) => {
      this.buffer += chunk;
      let idx = this.buffer.indexOf('\n');
      while (idx !== -1) {
        const line = this.buffer.slice(0, idx).trim();
        this.buffer = this.buffer.slice(idx + 1);
        if (line) {
          const msg = JSON.parse(line);
          if (typeof msg.method === 'string' && msg.id !== undefined && this.onServerRequest) {
            Promise.resolve(this.onServerRequest(msg)).then((result) => {
              this.child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: msg.id, result })}\n`);
            });
          } else {
            const resolver = this.pending.get(msg.id);
            if (resolver) {
              this.pending.delete(msg.id);
              resolver(msg);
            }
          }
        }
        idx = this.buffer.indexOf('\n');
      }
    });

    this.child.stderr.setEncoding('utf8');
    this.child.stderr.on('data', (chunk) => {
      this.stderr += chunk;
    });
  }

  request(method, params) {
    const id = this.nextId++;
    const payload = { jsonrpc: '2.0', id, method };
    if (params !== undefined) payload.params = params;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Timeout waiting for response to ${method} (id=${id})`));
      }, 10000);
      this.pending.set(id, (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      this.child.stdin.write(`${JSON.stringify(payload)}\n`);
    });
  }

  notify(method, params) {
    const payload = { jsonrpc: '2.0', method };
    if (params !== undefined) payload.params = params;
    this.child.stdin.write(`${JSON.stringify(payload)}\n`);
  }

  close() {
    return new Promise((resolve) => {
      this.child.on('exit', (code, signal) => {
        resolve({ code, signal, stderr: this.stderr });
      });
      this.child.stdin.end();
    });
  }
}

test('MCP stdio server supports 2025-11-25 initialize, 2026-07-28 server/discover, tools, resources, prompts, and clean exit', async () => {
  const client = new McpStdioClient();

  try {
    // 1. 2025-11-25 initialize + notifications/initialized
    const initRes = await client.request('initialize', {
      protocolVersion: '2025-11-25',
      capabilities: {},
      clientInfo: { name: 'test-client', version: '1.0.0' },
    });
    assert.equal(initRes.result.protocolVersion, '2025-11-25');
    assert.equal(initRes.result.serverInfo.name, 'precision-lab-ui');
    assert.equal(initRes.result.serverInfo.version, RELEASE_VERSION);
    assert.ok(initRes.result.capabilities.tools);
    assert.ok(initRes.result.capabilities.resources);
    assert.ok(initRes.result.capabilities.prompts);

    client.notify('notifications/initialized');

    // 2. 2026-07-28 server/discover
    const discoverRes = await client.request('server/discover', {});
    assert.equal(discoverRes.result.protocolVersion, '2026-07-28');
    assert.equal(discoverRes.result.serverInfo.version, RELEASE_VERSION);
    assert.equal(discoverRes.result.tools.length, 13);
    assert.equal(discoverRes.result.resources.length, 19);
    assert.equal(discoverRes.result.prompts.length, 6);

    // 3. tools/list + context-diet (<12000 bytes) + annotations
    const toolsListRes = await client.request('tools/list');
    assert.ok(
      Buffer.byteLength(JSON.stringify(toolsListRes.result.tools), 'utf8') < 11500,
      'Expected TOOL_DEFINITIONS < 11500 bytes'
    );
    const toolNames = toolsListRes.result.tools.map((t) => t.name);
    assert.deepEqual(toolNames, [
      'get_design_tokens',
      'scaffold_design_system',
      'audit_ui_code',
      'get_component_recipe',
      'audit_live_ui',
      'audit_ux_surface',
      'scaffold_mobile_qa',
      'get_interaction_blueprint',
      'synthesize_design_direction',
      'search_pattern_registry',
      'compile_dtcg_tokens',
      'lookup_ui_terminology',
      'scan_project_ui',
    ]);
    const auditTool = toolsListRes.result.tools.find((t) => t.name === 'audit_ui_code');
    assert.match(auditTool.description, /20 static/);
    const recipeTool = toolsListRes.result.tools.find((t) => t.name === 'get_component_recipe');
    assert.match(recipeTool.description, /35 recipes/);
    assert.match(recipeTool.description, /14 refs/);
    const liveTool = toolsListRes.result.tools.find((t) => t.name === 'audit_live_ui');
    assert.ok(liveTool.inputSchema.properties.presets);
    for (const tool of toolsListRes.result.tools) {
      assert.equal(tool.inputSchema.type, 'object');
      assert.ok(tool.outputSchema);
      assert.equal(typeof tool.annotations.readOnlyHint, 'boolean');
      assert.equal(typeof tool.annotations.idempotentHint, 'boolean');
      assert.equal(typeof tool.annotations.destructiveHint, 'boolean');
    }

    // 4a. get_design_tokens (valid & invalid)
    const tokensValid = await client.request('tools/call', {
      name: 'get_design_tokens',
      arguments: { preset: 'indigo-cyan', brand: 'Test Studio' },
    });
    assert.equal(tokensValid.result.isError, undefined);
    assert.equal(tokensValid.result.structuredContent.tokens.brand, 'Test Studio');
    assert.equal(tokensValid.result.structuredContent.tokens.primary, '#4F46E5');
    assert.match(tokensValid.result.structuredContent.tokensCss, /#4f46e5/i);
    assert.match(tokensValid.result.structuredContent.designDoc, /Test Studio/);

    const tokensLightOnly = await client.request('tools/call', {
      name: 'get_design_tokens',
      arguments: { preset: 'a4-duo', brand: 'Light MCP', polarity: 'light-only' },
    });
    assert.equal(tokensLightOnly.result.isError, undefined);
    assert.equal(tokensLightOnly.result.structuredContent.tokens.polarity, 'light-only');
    assert.doesNotMatch(tokensLightOnly.result.structuredContent.tokensCss, /\.dark\b|\[data-theme='dark'\]/);
    assert.doesNotMatch(tokensLightOnly.result.structuredContent.designDoc, /Obsidian Dark/);

    const synthDarkOnly = await client.request('tools/call', {
      name: 'synthesize_design_direction',
      arguments: { brand: 'Dark MCP', domain: 'devtools', aesthetic: 'swiss-editorial', polarity: 'dark-only' },
    });
    assert.equal(synthDarkOnly.result.isError, undefined);
    assert.deepEqual(Object.keys(synthDarkOnly.result.structuredContent.palette), ['dark']);
    assert.doesNotMatch(synthDarkOnly.result.structuredContent.cssTokens, /\.light\b|\[data-theme='light'\]/);

    const synthBrandHex = await client.request('tools/call', {
      name: 'synthesize_design_direction',
      arguments: {
        brand: 'Forest Brand',
        domain: 'saas-platform',
        aesthetic: 'swiss-editorial',
        polarity: 'light-only',
        primaryHex: '#1B4332',
        secondaryHex: '#2D6A4F',
      },
    });
    assert.equal(synthBrandHex.result.isError, undefined);
    assert.equal(synthBrandHex.result.structuredContent.direction.primaryHex, '#1B4332');
    assert.equal(synthBrandHex.result.structuredContent.palette.light.primary, '#1B4332');
    assert.equal(synthBrandHex.result.structuredContent.contrastReport.light.foregroundOnPrimary.aaPass, true);

    const tokensInvalid = await client.request('tools/call', {
      name: 'get_design_tokens',
      arguments: { preset: 'non-existent-preset' },
    });
    assert.equal(tokensInvalid.result.isError, true);

    const tokensNonStringPreset = await client.request('tools/call', {
      name: 'get_design_tokens',
      arguments: { preset: 123 },
    });
    assert.equal(tokensNonStringPreset.result.isError, true);

    // 4b. scaffold_design_system (dryRun=true, dryRun=false in temp dir, path traversal)
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-mcp-test-'));
    try {
      const dryRunRes = await client.request('tools/call', {
        name: 'scaffold_design_system',
        arguments: { brand: 'DryRun Co', outDir: tmpDir },
      });
      assert.equal(dryRunRes.result.structuredContent.dryRun, true);
      assert.equal(dryRunRes.result.structuredContent.files.length, 3);
      assert.equal(fs.existsSync(path.join(tmpDir, 'precision-tokens.css')), false);

      const writeRes = await client.request('tools/call', {
        name: 'scaffold_design_system',
        arguments: { brand: 'Write Co', preset: 'amber-rose', outDir: tmpDir, dryRun: false },
      });
      assert.equal(writeRes.result.structuredContent.dryRun, false);
      assert.equal(fs.existsSync(path.join(tmpDir, 'precision-tokens.css')), true);
      assert.equal(fs.existsSync(path.join(tmpDir, 'precision-modern-ui.css')), true);
      assert.equal(fs.existsSync(path.join(tmpDir, 'DESIGN.md')), true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    const traversalRes = await client.request('tools/call', {
      name: 'scaffold_design_system',
      arguments: { outDir: '../outside-dir', dryRun: true },
    });
    assert.equal(traversalRes.result.isError, true);

    // 4c. audit_ui_code (content, targetPath, invalid)
    const auditContentBad = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: {
        content: '<input className="text-xs" />\n<div>🚀</div>',
        filename: 'bad.tsx',
        strict: true,
      },
    });
    assert.equal(auditContentBad.result.isError, undefined);
    assert.equal(auditContentBad.result.structuredContent.mode, 'content');
    assert.equal(auditContentBad.result.structuredContent.passed, false);
    assert.ok(auditContentBad.result.structuredContent.errors >= 2);

    const auditPathClean = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { targetPath: 'tests/fixtures/clean/precision-card.tsx', strict: true },
    });
    assert.equal(auditPathClean.result.structuredContent.mode, 'path');
    assert.equal(auditPathClean.result.structuredContent.passed, true);

    for (const name of ['audit_ui_code', 'audit_ux_surface']) {
      const empty = await client.request('tools/call', {
        name, arguments: { targetPath: 'LICENSE', strict: true },
      });
      assert.equal(empty.result.isError, true, name);
      assert.match(empty.result.content[0].text, /No supported UI files were scanned/);
    }

    for (const name of ['audit_ui_code', 'audit_ux_surface']) {
      for (const [label, content] of [['empty', ''], ['ASCII whitespace', ' \t\r\n'], ['NBSP', '\u00a0']]) {
        const blank = await client.request('tools/call', {
          name, arguments: { content, filename: 'blank.tsx', strict: true },
        });
        assert.equal(blank.result.isError, true, `${name}: ${label}`);
        assert.equal(blank.result.structuredContent, undefined, `${name}: ${label}`);
      }
    }

    const auditInvalid = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { strict: true },
    });
    assert.equal(auditInvalid.result.isError, true);

    // 4d. get_component_recipe (list, get recipe, get reference, invalid)
    const listRecipes = await client.request('tools/call', {
      name: 'get_component_recipe',
      arguments: { kind: 'recipe' },
    });
    assert.equal(listRecipes.result.structuredContent.items.length, 35);

    const getRecipe = await client.request('tools/call', {
      name: 'get_component_recipe',
      arguments: { kind: 'recipe', name: 'command-palette' },
    });
    assert.equal(getRecipe.result.structuredContent.filename, 'command-palette.tsx');
    assert.match(getRecipe.result.structuredContent.content, /export/);

    const getRef = await client.request('tools/call', {
      name: 'get_component_recipe',
      arguments: { kind: 'reference', name: 'admin-ux-law' },
    });
    assert.equal(getRef.result.structuredContent.filename, 'admin-ux-law.md');
    assert.ok(getRef.result.structuredContent.content.length > 50);

    const badRecipe = await client.request('tools/call', {
      name: 'get_component_recipe',
      arguments: { kind: 'recipe', name: 'does-not-exist' },
    });
    assert.equal(badRecipe.result.isError, true);

    // 4e. audit_live_ui (graceful playwright_unavailable or clean failure on closed port, + invalid URL)
    const liveRes = await client.request('tools/call', {
      name: 'audit_live_ui',
      arguments: {
        url: 'http://127.0.0.1:41999',
        devices: ['iphone-se'],
        routes: ['/'],
        timeout: 2000,
      },
    });
    if (liveRes.result.isError) {
      assert.equal(liveRes.result.isError, true);
      assert.ok(liveRes.result.content[0]?.text);
    } else {
      assert.equal(liveRes.result.isError, undefined);
      assert.ok(liveRes.result.structuredContent.status);
    }

    const liveInvalidUrl = await client.request('tools/call', {
      name: 'audit_live_ui',
      arguments: { url: 'ftp://invalid.local' },
    });
    assert.equal(liveInvalidUrl.result.isError, true);

    // 4f. audit_ux_surface (deep UX/3D/interaction heuristics)
    const uxBad = await client.request('tools/call', {
      name: 'audit_ux_surface',
      arguments: {
        content: `export function HeroCanvas() {
  const tick = () => requestAnimationFrame(tick);
  return (
    <div className="flex">
      <pre>longCode</pre>
      <dialog>Modal</dialog>
      <button type="button"><svg /></button>
    </div>
  );
}`,
        filename: 'HeroCanvas.tsx',
        strict: true,
      },
    });
    assert.equal(uxBad.result.isError, undefined);
    assert.equal(uxBad.result.structuredContent.passed, false);
    assert.ok(uxBad.result.structuredContent.uxScore < 100);
    assert.ok(uxBad.result.structuredContent.remediation.length >= 3);
    const uxRules = new Set(uxBad.result.structuredContent.findings.map((f) => f.rule));
    assert.ok(uxRules.has('raf-lifecycle-guard'));
    assert.ok(uxRules.has('dialog-dismiss-guard'));
    assert.ok(uxRules.has('icon-button-aria-label'));
    assert.ok(uxRules.has('flex-overflow-risk'));
    assert.ok(Array.isArray(uxBad.result.structuredContent.suggestedPatches));
    assert.equal(
      uxBad.result.structuredContent.suggestedPatches.length,
      uxBad.result.structuredContent.findings.length
    );
    const firstPatch = uxBad.result.structuredContent.suggestedPatches[0];
    assert.equal(firstPatch.file, 'HeroCanvas.tsx');
    assert.equal(typeof firstPatch.line, 'number');
    assert.ok(firstPatch.replacementHint && firstPatch.patchExample);
    assert.ok(typeof uxBad.result.structuredContent.repairPrompt === 'string');
    assert.ok(uxBad.result.structuredContent.repairPrompt.includes('HeroCanvas.tsx:'));

    // 4f-2. Anti-AI-slop heuristics + targetAgent repairPrompt + zero-false-positive scan
    const slopAudit = await client.request('tools/call', {
      name: 'audit_ux_surface',
      arguments: {
        content: [
          'export function SlopModal({ onClose, selectPlan }) {',
          '  return (',
          '    <div onClick={selectPlan} className="backdrop-blur-xl p-4">',
          '      <button type="button" onClick={onClose} className="min-h-11 min-w-11"><X strokeWidth={1.75} /></button>',
          '      <input type="email" placeholder="Work email" className="min-h-11 text-base md:text-sm" />',
          '    </div>',
          '  );',
          '}',
        ].join('\n'),
        filename: 'SlopModal.tsx',
        strict: true,
        targetAgent: 'cursor',
      },
    });
    assert.equal(slopAudit.result.isError, undefined);
    const slopRules = new Set(slopAudit.result.structuredContent.findings.map((f) => f.rule));
    assert.ok(slopRules.has('non-semantic-click-handler'));
    assert.ok(slopRules.has('unguarded-mobile-backdrop-blur'));
    assert.ok(slopRules.has('icon-button-aria-label'));
    assert.ok(slopRules.has('unlabeled-form-control'));
    assert.ok(slopAudit.result.structuredContent.repairPrompt.includes('[Cursor Agent'));
    assert.ok(slopAudit.result.structuredContent.repairPrompt.includes('SlopModal.tsx:'));

    const webSrcAudit = await client.request('tools/call', {
      name: 'audit_ux_surface',
      arguments: { targetPath: 'website/src', strict: true },
    });
    assert.equal(webSrcAudit.result.isError, undefined);
    assert.equal(webSrcAudit.result.structuredContent.errors, 0);
    const webSrcSlop = webSrcAudit.result.structuredContent.findings.filter((f) =>
      [
        'icon-button-aria-label',
        'non-semantic-click-handler',
        'unlabeled-form-control',
        'unguarded-mobile-backdrop-blur',
      ].includes(f.rule)
    );
    assert.deepEqual(webSrcSlop, []);

    // 4g. scaffold_mobile_qa (dryRun=true and dryRun=false)
    const qaTmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-qa-scaffold-'));
    try {
      const qaDry = await client.request('tools/call', {
        name: 'scaffold_mobile_qa',
        arguments: {
          baseUrl: 'http://127.0.0.1:4000',
          routes: ['/', '/pricing'],
          outDir: qaTmpDir,
          dryRun: true,
        },
      });
      assert.equal(qaDry.result.structuredContent.dryRun, true);
      assert.equal(qaDry.result.structuredContent.files.length, 2);
      assert.match(qaDry.result.structuredContent.previews.config, /http:\/\/127\.0\.0\.1:4000/);
      assert.match(qaDry.result.structuredContent.previews.spec, /dialog\[open\]/);
      assert.match(qaDry.result.structuredContent.previews.spec, /rgba\(0, 0, 0, 0\)/);
      assert.match(qaDry.result.structuredContent.previews.spec, /keyboard\.press\('Escape'\)/);
      assert.equal(fs.existsSync(path.join(qaTmpDir, 'playwright.mobile.config.ts')), false);

      const qaWrite = await client.request('tools/call', {
        name: 'scaffold_mobile_qa',
        arguments: {
          baseUrl: 'http://127.0.0.1:4000',
          routes: ['/', '/pricing'],
          outDir: qaTmpDir,
          dryRun: false,
        },
      });
      assert.equal(qaWrite.result.structuredContent.dryRun, false);
      assert.equal(fs.existsSync(path.join(qaTmpDir, 'playwright.mobile.config.ts')), true);
      assert.equal(fs.existsSync(path.join(qaTmpDir, 'e2e', 'mobile-ux-audit.spec.ts')), true);

      const specialBaseUrl = "http://127.0.0.1:4000/'; process.exit(1); //";
      const qaEscaped = await client.request('tools/call', {
        name: 'scaffold_mobile_qa',
        arguments: {
          baseUrl: specialBaseUrl,
          routes: ['/'],
          outDir: qaTmpDir,
          dryRun: true,
        },
      });
      assert.equal(qaEscaped.result.isError, undefined);
      assert.ok(
        qaEscaped.result.structuredContent.previews.config.includes(
          `baseURL: process.env.PLAYWRIGHT_BASE_URL || ${JSON.stringify(specialBaseUrl)},`
        ),
        'Expected scaffold_mobile_qa to safely JSON-stringify baseUrl'
      );
    } finally {
      fs.rmSync(qaTmpDir, { recursive: true, force: true });
    }

    // 4h. get_interaction_blueprint (valid & invalid)
    const bpHero = await client.request('tools/call', {
      name: 'get_interaction_blueprint',
      arguments: { surface: 'hero-3d' },
    });
    assert.equal(bpHero.result.isError, undefined);
    assert.equal(bpHero.result.structuredContent.surface, 'hero-3d');
    assert.ok(bpHero.result.structuredContent.architecture.length >= 2);
    assert.ok(bpHero.result.structuredContent.verificationChecklist.length >= 1);

    const bpInvalid = await client.request('tools/call', {
      name: 'get_interaction_blueprint',
      arguments: { surface: 'unknown-surface' },
    });
    assert.equal(bpInvalid.result.isError, true);

    const bpFooter = await client.request('tools/call', {
      name: 'get_interaction_blueprint',
      arguments: { surface: 'editorial-footer' },
    });
    assert.equal(bpFooter.result.isError, undefined);
    assert.equal(bpFooter.result.structuredContent.surface, 'editorial-footer');
    assert.match(bpFooter.result.structuredContent.summary, /saas-multi-column/);
    assert.match(bpFooter.result.structuredContent.summary, /StatusPill/);

    const bpNavChrome = await client.request('tools/call', {
      name: 'get_interaction_blueprint',
      arguments: { surface: 'navigation-chrome' },
    });
    assert.equal(bpNavChrome.result.isError, undefined);
    assert.equal(bpNavChrome.result.structuredContent.surface, 'navigation-chrome');

    const bpFeedback = await client.request('tools/call', {
      name: 'get_interaction_blueprint',
      arguments: { surface: 'feedback-primitives' },
    });
    assert.equal(bpFeedback.result.isError, undefined);
    assert.equal(bpFeedback.result.structuredContent.surface, 'feedback-primitives');

    const bpStickyDocs = await client.request('tools/call', {
      name: 'get_interaction_blueprint',
      arguments: { surface: 'sticky-docs-shell' },
    });
    assert.equal(bpStickyDocs.result.isError, undefined);
    assert.equal(bpStickyDocs.result.structuredContent.surface, 'sticky-docs-shell');
    assert.ok(bpStickyDocs.result.structuredContent.cssPrimitives.some((p) => p.includes('overflow-x-clip')));

    const uxStickyTrap = await client.request('tools/call', {
      name: 'audit_ux_surface',
      arguments: {
        filename: 'docs-shell.tsx',
        content:
          '<div className="min-h-dvh overflow-x-hidden"><aside className="md:sticky md:top-20">Nav</aside><main className="min-w-0">Body</main></div>',
      },
    });
    assert.equal(uxStickyTrap.result.isError, undefined);
    assert.ok(
      uxStickyTrap.result.structuredContent.findings.some((f) => f.rule === 'sticky-ancestor-overflow')
    );

    const uxStickyClipClean = await client.request('tools/call', {
      name: 'audit_ux_surface',
      arguments: {
        filename: 'docs-shell.tsx',
        content:
          '<div className="min-h-dvh overflow-x-clip"><aside className="md:sticky md:top-20">Nav</aside><main className="min-w-0">Body</main></div>',
      },
    });
    assert.equal(uxStickyClipClean.result.isError, undefined);
    assert.equal(
      uxStickyClipClean.result.structuredContent.findings.some((f) => f.rule === 'sticky-ancestor-overflow'),
      false
    );

    const uxMigrateRes = await client.request('tools/call', {
      name: 'audit_ux_surface',
      arguments: {
        filename: 'legacy-card.tsx',
        migrateTokens: true,
        content: '<div className="bg-white text-slate-900 border border-gray-200">Card</div>',
      },
    });
    assert.equal(uxMigrateRes.result.isError, undefined);
    assert.equal(uxMigrateRes.result.structuredContent.tokenMigration?.changed, true);
    assert.match(
      uxMigrateRes.result.structuredContent.tokenMigration?.migratedContent || '',
      /bg-\[var\(--surface-canvas\)\]/
    );

    // 4i. synthesize_design_direction (valid & invalid)
    const synthRes = await client.request('tools/call', {
      name: 'synthesize_design_direction',
      arguments: {
        brand: 'Kinetix',
        domain: 'fintech',
        aesthetic: 'neo-brutalist',
        polarity: 'dual-polarity',
      },
    });
    assert.equal(synthRes.result.isError, undefined);
    assert.equal(synthRes.result.structuredContent.direction.brand, 'Kinetix');
    assert.equal(synthRes.result.structuredContent.direction.aesthetic, 'neo-brutalist');
    assert.equal(synthRes.result.structuredContent.contrastReport.dark.bodyOnCanvas.aaPass, true);
    assert.match(synthRes.result.structuredContent.designMd, /# Kinetix — DESIGN\.md/);
    assert.ok(synthRes.result.structuredContent.designMd.includes('`v' + RELEASE_VERSION + '`'));

    const synthInvalid = await client.request('tools/call', {
      name: 'synthesize_design_direction',
      arguments: { aesthetic: 'unknown-aesthetic' },
    });
    assert.equal(synthInvalid.result.isError, true);

    // 4j. search_pattern_registry (default compact <5000 bytes, compact=false, targetAgent, includeCode)
    const compactSearchRes = await client.request('tools/call', {
      name: 'search_pattern_registry',
      arguments: {},
    });
    assert.equal(compactSearchRes.result.isError, undefined);
    assert.equal(compactSearchRes.result.structuredContent.compact, true);
    assert.equal(compactSearchRes.result.structuredContent.totalMatches, 35);
    assert.ok(compactSearchRes.result.structuredContent.nextAction);
    assert.equal(compactSearchRes.result.structuredContent.items[0].starterCode, undefined);
    assert.ok(
      Buffer.byteLength(JSON.stringify(compactSearchRes.result), 'utf8') < 5000,
      'Expected compact search_pattern_registry < 5000 bytes'
    );

    const searchRes = await client.request('tools/call', {
      name: 'search_pattern_registry',
      arguments: {
        category: 'ai-agent',
        targetAgent: 'claude',
        includeCode: true,
      },
    });
    assert.equal(searchRes.result.isError, undefined);
    assert.equal(searchRes.result.structuredContent.version, RELEASE_VERSION);
    assert.equal(searchRes.result.structuredContent.targetAgent, 'claude');
    assert.equal(searchRes.result.structuredContent.framework, 'react');
    assert.ok(searchRes.result.structuredContent.totalMatches >= 2);
    const aiSurfaceItem = searchRes.result.structuredContent.items.find(
      (i) => i.slug === 'ai-agent-surface'
    );
    assert.ok(aiSurfaceItem);
    assert.match(aiSurfaceItem.agentPrompt, /<precision_lab_pattern slug="ai-agent-surface"/);
    assert.match(aiSurfaceItem.code, /AiStreamingMessageCard/);
    assert.match(aiSurfaceItem.starterCode, /export function AiAgentSurface/);

    // 4k. search_pattern_registry with framework=vue/svelte/web-components + compile_dtcg_tokens (resolver & legacyThemeSyntax)
    const vueSearchRes = await client.request('tools/call', {
      name: 'search_pattern_registry',
      arguments: {
        query: 'bento',
        framework: 'vue',
        compact: false,
      },
    });
    assert.equal(vueSearchRes.result.isError, undefined);
    assert.equal(vueSearchRes.result.structuredContent.framework, 'vue');
    assert.match(vueSearchRes.result.structuredContent.items[0].starterCode, /<script setup lang="ts">/);

    const svelteSearchRes = await client.request('tools/call', {
      name: 'search_pattern_registry',
      arguments: { query: 'accessible-combobox', framework: 'svelte', compact: false },
    });
    assert.match(svelteSearchRes.result.structuredContent.items[0].starterCode, /\$props\(\)/);

    const wcSearchRes = await client.request('tools/call', {
      name: 'search_pattern_registry',
      arguments: { query: 'feedback-primitives', framework: 'web-components', compact: false },
    });
    assert.match(wcSearchRes.result.structuredContent.items[0].starterCode, /popover="auto"/);

    const compileRes = await client.request('tools/call', {
      name: 'compile_dtcg_tokens',
      arguments: {
        inputFormat: 'css',
        content: ':root { --surface-canvas: #ffffff; --text-primary: #09090b; --brand-primary: #0069ff; --brand-foreground: #ffffff; }',
        brand: 'MCP Test',
        outputFormats: ['dtcg', 'design-md'],
      },
    });
    assert.equal(compileRes.result.isError, undefined);
    assert.equal(compileRes.result.structuredContent.contrastReport.passed, true);
    assert.equal(compileRes.result.structuredContent.outputs.dtcg.$schema, 'https://tr.designtokens.org/format/');
    assert.ok(compileRes.result.structuredContent.outputs.designMd.includes('# MCP Test — DESIGN.md'));
    assert.ok(compileRes.result.structuredContent.outputs.designMd.includes('`v' + RELEASE_VERSION + '`'));
    assert.equal(compileRes.result.structuredContent.sourceFormat, 'css');
    assert.equal(compileRes.result.structuredContent.tokenCount, 15);
    assert.ok(compileRes.result.structuredContent.cssTokens.includes('--brand-primary:'));
    assert.ok(compileRes.result.structuredContent.dtcgTokens.color);

    const diffBeforeRes = await client.request('tools/call', {
      name: 'compile_dtcg_tokens',
      arguments: {
        inputFormat: 'css',
        content: ':root { color-scheme: dark; --surface-canvas: #09090b; --text-primary: #27272a; --brand-primary: #f59e0b; --brand-foreground: #09090b; }',
        diffBefore: ':root { color-scheme: dark; --surface-canvas: #09090b; --text-primary: #fafafa; --brand-primary: #f59e0b; --brand-foreground: #09090b; }',
        brand: 'Diff Test',
        outputFormats: ['dtcg'],
      },
    });
    assert.equal(diffBeforeRes.result.isError, undefined);
    assert.equal(diffBeforeRes.result.structuredContent.tokenCount, 15);
    assert.equal(diffBeforeRes.result.structuredContent.contrastDiff.hasRegressions, true);
    assert.ok(diffBeforeRes.result.structuredContent.contrastDiff.regressions.length >= 1);

    const compileAliasRes = await client.request('tools/call', {
      name: 'compile_dtcg_tokens',
      arguments: {
        brand: 'Alias Studio',
        dtcgTokens: compileRes.result.structuredContent.dtcgTokens,
        targetFormat: 'css',
        legacyThemeSyntax: true,
      },
    });
    assert.equal(compileAliasRes.result.isError, undefined);
    assert.equal(compileAliasRes.result.structuredContent.inputFormat, 'dtcg');
    assert.equal(compileAliasRes.result.structuredContent.targetFormat, 'css');
    assert.deepEqual(compileAliasRes.result.structuredContent.outputFormats, ['css']);
    assert.ok(compileAliasRes.result.structuredContent.outputs.css.includes('@theme {'));
    assert.ok(compileAliasRes.result.structuredContent.outputs.css.includes('--brand-primary:'));

    const resolverCompileRes = await client.request('tools/call', {
      name: 'compile_dtcg_tokens',
      arguments: {
        inputFormat: 'resolver',
        brand: 'Resolver Studio',
        resolverDoc: {
          version: '2025.10',
          sets: {
            base: {
              sources: [{ color: { light: { brandPrimary: { $value: '#0069FF', $type: 'color' } } } }],
            },
          },
          resolutionOrder: [{ $ref: '#/sets/base' }],
        },
        outputFormats: ['css'],
      },
    });
    assert.equal(resolverCompileRes.result.isError, undefined);
    assert.equal(resolverCompileRes.result.structuredContent.inputFormat, 'resolver');
    assert.ok(resolverCompileRes.result.structuredContent.outputs.css.includes('@theme inline'));

    // 4l. lookup_ui_terminology (compact <8000 bytes, EN/VI, comparePair, slug, discipline, validation)
    const termDefaultRes = await client.request('tools/call', {
      name: 'lookup_ui_terminology',
      arguments: {},
    });
    assert.equal(termDefaultRes.result.structuredContent.compact, true);
    assert.ok(
      Buffer.byteLength(JSON.stringify(termDefaultRes.result), 'utf8') < 8000,
      'Expected compact lookup_ui_terminology < 8000 bytes'
    );

    const termEnRes = await client.request('tools/call', {
      name: 'lookup_ui_terminology',
      arguments: { query: 'auto dismiss notification', compact: false },
    });
    assert.equal(termEnRes.result.isError, undefined);
    assert.equal(termEnRes.result.structuredContent.version, RELEASE_VERSION);
    assert.equal(termEnRes.result.structuredContent.compact, false);
    assert.ok(termEnRes.result.structuredContent.matches[0].whenToUse);
    assert.ok(termEnRes.result.structuredContent.totalTerms >= 38);
    assert.ok(termEnRes.result.structuredContent.totalMatches >= 1);
    assert.ok(termEnRes.result.structuredContent.matches.some((m) => m.slug === 'toast'));
    assert.equal(typeof termEnRes.result.structuredContent.matches[0].matchScore, 'number');

    const termViRes = await client.request('tools/call', {
      name: 'lookup_ui_terminology',
      arguments: { query: 'nút quay lên đầu trang' },
    });
    assert.equal(termViRes.result.isError, undefined);
    assert.ok(termViRes.result.structuredContent.totalMatches >= 1);
    assert.ok(termViRes.result.structuredContent.matches.some((m) => m.slug === 'back-to-top'));

    const termGrayRes = await client.request('tools/call', {
      name: 'lookup_ui_terminology',
      arguments: { query: 'gray text' },
    });
    assert.equal(termGrayRes.result.isError, undefined);
    assert.ok(termGrayRes.result.structuredContent.totalMatches >= 1);

    const termSlugRes = await client.request('tools/call', {
      name: 'lookup_ui_terminology',
      arguments: { slug: 'toast' },
    });
    assert.equal(termSlugRes.result.isError, undefined);
    assert.equal(termSlugRes.result.structuredContent.totalMatches, 1);
    assert.equal(termSlugRes.result.structuredContent.matches[0].slug, 'toast');

    const termPairRes = await client.request('tools/call', {
      name: 'lookup_ui_terminology',
      arguments: { comparePair: 'toast-vs-snackbar-vs-banner' },
    });
    assert.equal(termPairRes.result.isError, undefined);
    assert.equal(termPairRes.result.structuredContent.disambiguations.length, 1);
    assert.equal(termPairRes.result.structuredContent.disambiguations[0].id, 'toast-vs-snackbar-vs-banner');

    const termDiscRes = await client.request('tools/call', {
      name: 'lookup_ui_terminology',
      arguments: { discipline: 'a11y', limit: 5 },
    });
    assert.equal(termDiscRes.result.isError, undefined);
    assert.ok(termDiscRes.result.structuredContent.matches.length <= 5);
    assert.ok(termDiscRes.result.structuredContent.matches.every((m) => m.disciplines.includes('a11y')));
    assert.equal(termDiscRes.result.structuredContent.disciplines.length, 1);
    assert.equal(termDiscRes.result.structuredContent.disciplines[0].id, 'a11y');

    const termInvalidLimit = await client.request('tools/call', {
      name: 'lookup_ui_terminology',
      arguments: { limit: 100 },
    });
    assert.equal(termInvalidLimit.result.isError, true);

    // 5. resources/list & resources/read (valid + -32602)
    const resList = await client.request('resources/list');
    const uris = resList.result.resources.map((r) => r.uri);
    assert.ok(uris.includes('precision-lab://tokens/css'));
    assert.ok(uris.includes('precision-lab://modern-ui/css'));
    assert.ok(uris.includes('precision-lab://design-template/md'));
    assert.ok(uris.includes('precision-lab://registry/json'));
    assert.ok(uris.includes('precision-lab://terminology'));
    assert.ok(uris.includes('precision-lab://references/admin-ux-law'));
    assert.ok(uris.includes('precision-lab://references/core-interactive-primitives'));
    assert.equal(uris.length, 19);

    const registryMeta = resList.result.resources.find((r) => r.uri === 'precision-lab://registry/json');
    assert.ok(registryMeta);
    assert.match(registryMeta.description, /all 35 recipes/);
    assert.doesNotMatch(registryMeta.description, /22 recipes/);

    const terminologyMeta = resList.result.resources.find((r) => r.uri === 'precision-lab://terminology');
    assert.ok(terminologyMeta);
    assert.match(terminologyMeta.description, /74 canonical terms/);
    assert.match(terminologyMeta.description, /13 discipline profiles/);
    assert.match(terminologyMeta.description, /15 disambiguation matrices/);

    const registryRead = await client.request('resources/read', { uri: 'precision-lab://registry/json' });
    assert.equal(registryRead.result.contents[0].mimeType, 'application/json');
    const parsedRegistry = JSON.parse(registryRead.result.contents[0].text);
    assert.equal(parsedRegistry.version, RELEASE_VERSION);
    assert.equal(parsedRegistry.items.length, 35);

    // Wave 9: scan_project_ui, web-source compile_dtcg_tokens, and registry:block
    const scanRes = await client.request('tools/call', {
      name: 'scan_project_ui',
      arguments: {
        packageJson: JSON.stringify({ name: 'demo-app', dependencies: { react: '^19.0.0', tailwindcss: '^4.0.0' } }),
        cssContent: '@import "tailwindcss";\n@theme { --color-brand: #0069FF; }',
        emitRules: 'design-md',
      },
    });
    assert.ok(!scanRes.result.isError);
    assert.equal(scanRes.result.structuredContent.tailwindVersion, 'v4');
    assert.match(scanRes.result.structuredContent.rulesMarkdown, /Tailwind `v4` detected/);

    const webSourceRes = await client.request('tools/call', {
      name: 'compile_dtcg_tokens',
      arguments: {
        inputFormat: 'web-source',
        brand: 'Wave9 Web',
        content: '<html><head><style>:root { --brand-primary: #0069FF; --surface-canvas: #FFFFFF; }</style></head><body></body></html>',
      },
    });
    assert.ok(!webSourceRes.result.isError);
    assert.equal(webSourceRes.result.structuredContent.inputFormat, 'web-source');

    const blockRecipeRes = await client.request('tools/call', {
      name: 'get_component_recipe',
      arguments: { kind: 'block', name: 'block-ai-chat-studio', framework: 'vue' },
    });
    assert.ok(!blockRecipeRes.result.isError);
    assert.equal(blockRecipeRes.result.structuredContent.type, 'registry:block');
    assert.ok(blockRecipeRes.result.structuredContent.registryDependencies.includes('ai-prompt-composer'));

    const termRead = await client.request('resources/read', { uri: 'precision-lab://terminology' });
    assert.equal(termRead.result.contents[0].mimeType, 'application/json');
    const parsedTerm = JSON.parse(termRead.result.contents[0].text);
    assert.equal(parsedTerm.version, RELEASE_VERSION);
    assert.ok(parsedTerm.terms.length >= 38);

    const resRead = await client.request('resources/read', { uri: 'precision-lab://tokens/css' });
    assert.equal(resRead.result.contents[0].mimeType, 'text/css');
    assert.match(resRead.result.contents[0].text, /--brand-primary/);

    const resMissing = await client.request('resources/read', { uri: 'precision-lab://references/missing-slug' });
    assert.equal(resMissing.error.code, -32602);

    const refSlugs = [
      'admin-ux-law',
      'anti-patterns-and-scar-tissue',
      'core-interactive-primitives',
      'creative-aesthetic-grammar',
      'design-tokens-and-polarity',
      'editorial-footer-architecture',
      'mobile-a11y-and-modern-css',
      'modern-web-baseline',
      'navigation-and-feedback-chrome',
      'public-editorial-and-motion',
      'tactical-3d-and-canvas',
      'touch-tap-and-interactions',
      'ui-terminology-and-disciplines',
      'vietnamese-conventions',
    ];
    for (const slug of refSlugs) {
      const refRead = await client.request('resources/read', { uri: `precision-lab://references/${slug}` });
      assert.equal(refRead.result.contents[0].mimeType, 'text/markdown');
      assert.ok(refRead.result.contents[0].text.length > 50);
    }

    // 6. prompts/list & prompts/get (valid + -32602)
    const promptsList = await client.request('prompts/list');
    assert.deepEqual(
      promptsList.result.prompts.map((p) => p.name),
      [
        'init-precision-ui',
        'audit-ui-surface',
        'build-admin-ops-view',
        'build-tactical-3d-hero',
        'run-mobile-ux-audit',
        'synthesize-creative-direction',
      ]
    );

    const promptGet = await client.request('prompts/get', {
      name: 'init-precision-ui',
      arguments: { brand: 'Acme Ops', preset: 'a4-duo' },
    });
    assert.equal(promptGet.result.messages.length, 1);
    assert.match(promptGet.result.messages[0].content.text, /Acme Ops/);

    const promptMissing = await client.request('prompts/get', { name: 'unknown-prompt' });
    assert.equal(promptMissing.error.code, -32602);

    // 7. JSON-RPC protocol errors (-32601 method not found, -32602 unknown tool)
    const unknownMethod = await client.request('nonexistent/method', {});
    assert.equal(unknownMethod.error.code, -32601);

    const unknownTool = await client.request('tools/call', { name: 'unknown_tool', arguments: {} });
    assert.equal(unknownTool.error.code, -32602);
  } finally {
    const exitInfo = await client.close();
    assert.equal(exitInfo.code, 0);
    assert.equal(exitInfo.stderr, '');
  }
});

test('MCP stdio server negotiates 2026-07-28 protocolVersion on initialize', async () => {
  const client = new McpStdioClient();

  try {
    const initRes = await client.request('initialize', {
      protocolVersion: '2026-07-28',
      capabilities: {},
      clientInfo: { name: 'test-client-2026', version: '1.0.0' },
    });
    assert.equal(initRes.result.protocolVersion, '2026-07-28');
    assert.equal(initRes.result.serverInfo.version, RELEASE_VERSION);
    assert.match(initRes.result.instructions, /lookup_ui_terminology/);
    assert.match(initRes.result.instructions, /synthesize_design_direction/);
    assert.match(initRes.result.instructions, /search_pattern_registry/);
    assert.match(initRes.result.instructions, /get_interaction_blueprint/);
  } finally {
    const exitInfo = await client.close();
    assert.equal(exitInfo.code, 0);
    assert.equal(exitInfo.stderr, '');
  }
});

test('MCP stdio drains queued replies on stdin EOF with a slow reader', async () => {
  const child = spawn(process.execPath, [SERVER_PATH], { cwd: REPO_ROOT, timeout: 10000 });
  const closed = once(child, 'close');
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', (chunk) => { stderr += chunk; });

  // A small batch of read-only calls produces more output than the pipe can hold.
  const requests = Array.from({ length: 128 }, (_, id) => ({ jsonrpc: '2.0', id, method: 'tools/list' }));
  // Also exercise the final line without a trailing newline.
  child.stdin.end(requests.map((request) => JSON.stringify(request)).join('\n'));
  let stdout = '';
  for await (const chunk of child.stdout.setEncoding('utf8')) {
    if (!stdout) await delay(50); // Stall the reader once, without asserting on timing.
    stdout += chunk;
  }
  const [code, signal] = await closed;
  assert.equal(signal, null);
  assert.equal(code, 0, stderr);
  assert.equal(stderr, '');
  const lines = stdout.split('\n');
  assert.equal(lines.length - 1, requests.length, 'every reply must be newline-terminated');
  assert.equal(lines.pop(), '');
  for (const [id, line] of lines.entries()) {
    const response = JSON.parse(line);
    assert.equal(response.jsonrpc, '2.0');
    assert.equal(response.id, id);
    assert.ok(response.result.tools.length > 0);
  }
});

test('MCP stdio server --plugin-cwd resolves relative paths via roots/list and updates on notifications/roots/list_changed', async () => {
  const tmp1 = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-mcp-root1-'));
  const tmp2 = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-mcp-root2-'));
  fs.writeFileSync(path.join(tmp1, 'fixture.html'), '<img src="/a.png">', 'utf8');
  fs.writeFileSync(path.join(tmp2, 'clean.html'), '<img src="/b.png" alt="ok">', 'utf8');

  let currentRoot = tmp1;
  let rootsRequests = 0;
  const client = new McpStdioClient({
    args: ['--plugin-cwd'],
    onServerRequest: (req) => {
      if (req.method === 'roots/list') {
        rootsRequests += 1;
        return { roots: [{ uri: pathToFileURL(currentRoot).href, name: 'workspace' }] };
      }
      return {};
    },
  });

  try {
    await client.request('initialize', {
      protocolVersion: '2025-11-25',
      capabilities: { roots: { listChanged: true } },
      clientInfo: { name: 'roots-test-client', version: '1.0.0' },
    });
    client.notify('notifications/initialized');

    const auditRel = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { targetPath: './fixture.html' },
    });
    assert.equal(auditRel.result.isError, undefined);
    assert.equal(auditRel.result.structuredContent.errors, 1);

    const scaffoldRes = await client.request('tools/call', {
      name: 'scaffold_design_system',
      arguments: { brand: 'Acme', preset: 'a4-duo', dryRun: false },
    });
    assert.equal(scaffoldRes.result.isError, undefined);
    assert.equal(fs.existsSync(path.join(tmp1, 'DESIGN.md')), true);
    assert.equal(fs.existsSync(path.join(REPO_ROOT, 'DESIGN.md')), false);

    currentRoot = tmp2;
    client.notify('notifications/roots/list_changed');

    const auditRel2 = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { targetPath: './clean.html' },
    });
    assert.equal(auditRel2.result.isError, undefined);
    assert.equal(auditRel2.result.structuredContent.errors, 0);
    assert.equal(auditRel2.result.structuredContent.scannedFiles, 1);
    assert.ok(rootsRequests >= 2);
  } finally {
    const exitInfo = await client.close();
    fs.rmSync(tmp1, { recursive: true, force: true });
    fs.rmSync(tmp2, { recursive: true, force: true });
    assert.equal(exitInfo.code, 0);
    assert.equal(exitInfo.stderr, '');
  }
});

test('MCP stdio server --plugin-cwd fails closed on relative paths without roots while allowing absolute paths and inline content', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-mcp-noroots-'));
  const absFixture = path.join(tmp, 'fixture.html');
  fs.writeFileSync(absFixture, '<img src="/a.png">', 'utf8');

  const client = new McpStdioClient({ args: ['--plugin-cwd'] });
  try {
    await client.request('initialize', {
      protocolVersion: '2025-11-25',
      capabilities: {},
      clientInfo: { name: 'no-roots-client', version: '1.0.0' },
    });
    client.notify('notifications/initialized');

    const scaffoldRel = await client.request('tools/call', {
      name: 'scaffold_design_system',
      arguments: { brand: 'Acme', preset: 'a4-duo', dryRun: false },
    });
    assert.equal(scaffoldRel.result.isError, true);
    assert.match(scaffoldRel.result.content[0].text, /workspace root/);
    assert.equal(fs.existsSync(path.join(REPO_ROOT, 'DESIGN.md')), false);

    const auditRel = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { targetPath: './package.json' },
    });
    assert.equal(auditRel.result.isError, true);
    assert.match(auditRel.result.content[0].text, /workspace root/);

    const auditAbs = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { targetPath: absFixture },
    });
    assert.equal(auditAbs.result.isError, undefined);
    assert.equal(auditAbs.result.structuredContent.errors, 1);

    const auditInline = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { content: '<img src="/a.png">', filename: 'inline.html' },
    });
    assert.equal(auditInline.result.isError, undefined);
    assert.equal(auditInline.result.structuredContent.errors, 1);
  } finally {
    const exitInfo = await client.close();
    fs.rmSync(tmp, { recursive: true, force: true });
    assert.equal(exitInfo.code, 0);
    assert.equal(exitInfo.stderr, '');
  }
});

test('MCP stdio server --plugin-cwd rejects ambiguous relative paths across multiple workspace roots while allowing explicit absolute paths', async () => {
  const tmpA = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-mcp-multia-'));
  const tmpB = fs.mkdtempSync(path.join(os.tmpdir(), 'precision-mcp-multib-'));
  fs.writeFileSync(path.join(tmpA, 'fixture.html'), '<img src="/a.png">', 'utf8');
  const absFixtureB = path.join(tmpB, 'fixture.html');
  fs.writeFileSync(absFixtureB, '<img src="/b.png">', 'utf8');

  const client = new McpStdioClient({
    args: ['--plugin-cwd'],
    onServerRequest: (req) => {
      if (req.method === 'roots/list') {
        return {
          roots: [
            { uri: pathToFileURL(tmpA).href, name: 'workspace-a' },
            { uri: pathToFileURL(tmpB).href, name: 'workspace-b' },
          ],
        };
      }
      return {};
    },
  });

  try {
    await client.request('initialize', {
      protocolVersion: '2025-11-25',
      capabilities: { roots: { listChanged: true } },
      clientInfo: { name: 'multi-roots-client', version: '1.0.0' },
    });
    client.notify('notifications/initialized');

    const auditRel = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { targetPath: './fixture.html' },
    });
    assert.equal(auditRel.result.isError, true);
    assert.match(auditRel.result.content[0].text, /Ambiguous relative targetPath/);
    assert.match(auditRel.result.content[0].text, /2 workspace roots/);

    const scaffoldRel = await client.request('tools/call', {
      name: 'scaffold_design_system',
      arguments: { brand: 'Acme', preset: 'a4-duo', outDir: '.', dryRun: false },
    });
    assert.equal(scaffoldRel.result.isError, true);
    assert.match(scaffoldRel.result.content[0].text, /Ambiguous relative outDir/);
    assert.equal(fs.existsSync(path.join(tmpA, 'DESIGN.md')), false);
    assert.equal(fs.existsSync(path.join(tmpB, 'DESIGN.md')), false);

    const auditAbsB = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { targetPath: absFixtureB },
    });
    assert.equal(auditAbsB.result.isError, undefined);
    assert.equal(auditAbsB.result.structuredContent.errors, 1);

    const scaffoldAbsB = await client.request('tools/call', {
      name: 'scaffold_design_system',
      arguments: { brand: 'Acme', preset: 'a4-duo', outDir: tmpB, dryRun: false },
    });
    assert.equal(scaffoldAbsB.result.isError, undefined);
    assert.equal(fs.existsSync(path.join(tmpB, 'DESIGN.md')), true);
    assert.equal(fs.existsSync(path.join(tmpA, 'DESIGN.md')), false);

    // Multi-root guard on audit_ui_code & audit_ux_surface `paths`
    const auditPathsRel = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { paths: ['./fixture.html'] },
    });
    assert.equal(auditPathsRel.result.isError, true);
    assert.match(auditPathsRel.result.content[0].text, /Ambiguous relative paths/);

    const uxPathsRel = await client.request('tools/call', {
      name: 'audit_ux_surface',
      arguments: { paths: ['./fixture.html'] },
    });
    assert.equal(uxPathsRel.result.isError, true);
    assert.match(uxPathsRel.result.content[0].text, /Ambiguous relative paths/);

    // Valid absolute `paths` array on audit_ui_code & audit_ux_surface
    const auditPathsAbs = await client.request('tools/call', {
      name: 'audit_ui_code',
      arguments: { paths: [absFixtureB] },
    });
    assert.equal(auditPathsAbs.result.isError, undefined);
    assert.equal(auditPathsAbs.result.structuredContent.mode, 'paths');
    assert.equal(auditPathsAbs.result.structuredContent.errors, 1);

    const uxPathsAbs = await client.request('tools/call', {
      name: 'audit_ux_surface',
      arguments: { paths: [absFixtureB] },
    });
    assert.equal(uxPathsAbs.result.isError, undefined);
    assert.equal(uxPathsAbs.result.structuredContent.mode, 'paths');
    assert.equal(uxPathsAbs.result.structuredContent.errors, 1);

    // compile_dtcg_tokens with tailwind-config inputFormat
    const twCompile = await client.request('tools/call', {
      name: 'compile_dtcg_tokens',
      arguments: {
        inputFormat: 'tailwind-config',
        brand: 'Wave7',
        content: `export default { theme: { extend: { colors: { primary: '#0069ff', background: '#ffffff', foreground: '#09090b' } } } };`,
      },
    });
    assert.equal(twCompile.result.isError, undefined);
    assert.equal(twCompile.result.structuredContent.inputFormat, 'tailwind-config');
    assert.match(twCompile.result.structuredContent.cssTokens, /--brand-primary:/);
  } finally {
    const exitInfo = await client.close();
    fs.rmSync(tmpA, { recursive: true, force: true });
    fs.rmSync(tmpB, { recursive: true, force: true });
    assert.equal(exitInfo.code, 0);
    assert.equal(exitInfo.stderr, '');
  }
});
