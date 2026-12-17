import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ADAPTED_RECIPES_DATA, RECIPES, SKILL_VERSION } from '../src/generated/content';
import { SKILL_VERSION as META_VERSION } from '../src/generated/meta';
import { auditContent } from '../src/lib/audit-engine';
import {
  buildShadcnRegistryIndex,
  buildShadcnRegistryItem,
  getEdgeDiscoveryMetadata,
  handleEdgeMcpMessage,
} from '../src/server/edge-mcp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('Edge MCP JSON-RPC 2.0 server', () => {
  it('negotiates protocol versions on initialize and handles server/discover', async () => {
    const init2026 = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2026-07-28' },
    })) as { result: { protocolVersion: string; serverInfo: { name: string }; instructions: string } };
    expect(init2026.result.protocolVersion).toBe('2026-07-28');
    const release = JSON.parse(fs.readFileSync(path.join(__dirname, '../../package.json'), 'utf8')).version;
    expect(SKILL_VERSION).toBe(release);
    expect(META_VERSION).toBe(release);
    expect(init2026.result.serverInfo.name).toBe('precision-lab-ui');
    expect(init2026.result.serverInfo).toMatchObject({ version: release });
    expect(init2026.result.instructions).toContain('13 tools');

    const init2025 = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 2,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18' },
    })) as { result: { protocolVersion: string } };
    expect(init2025.result.protocolVersion).toBe('2025-06-18');

    const initDefault = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 3,
      method: 'initialize',
      params: { protocolVersion: '1999-01-01' },
    })) as { result: { protocolVersion: string } };
    expect(initDefault.result.protocolVersion).toBe('2025-11-25');

    const discover = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 4,
      method: 'server/discover',
    })) as {
      result: {
        protocolVersion: string;
        tools: unknown[];
        resources: unknown[];
        prompts: unknown[];
      };
    };
    expect(discover.result.protocolVersion).toBe('2026-07-28');
    expect(discover.result).toMatchObject({ serverInfo: { version: release } });
    expect(discover.result.tools).toHaveLength(13);
    expect(discover.result.resources).toHaveLength(19);
    expect(discover.result.prompts).toHaveLength(6);
  });

  it('handles ping, notifications/initialized, and JSON-RPC 2.0 batch requests', async () => {
    const notif = await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    });
    expect(notif).toBeUndefined();

    const batch = (await handleEdgeMcpMessage([
      { jsonrpc: '2.0', id: 10, method: 'ping' },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 11, method: 'tools/list' },
    ])) as Array<{ id: number; result: { tools?: unknown[] } }>;

    expect(batch).toHaveLength(2);
    expect(batch[0]).toEqual({ jsonrpc: '2.0', id: 10, result: {} });
    expect(batch[1].id).toBe(11);
    expect(batch[1].result.tools).toHaveLength(13);
  });

  it('lists all 13 tools including scan_project_ui and executes synthesize_design_direction on the edge', async () => {
    const listRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 20,
      method: 'tools/list',
    })) as {
      result: {
        tools: Array<{
          name: string;
          description: string;
          inputSchema: { properties: Record<string, unknown>; additionalProperties?: boolean };
        }>;
      };
    };
    expect(listRes.result.tools).toHaveLength(13);
    const lookupTool = listRes.result.tools.find((t) => t.name === 'lookup_ui_terminology');
    expect(lookupTool).toBeDefined();
    expect(lookupTool?.inputSchema.additionalProperties).toBe(false);
    expect(Object.keys(lookupTool?.inputSchema.properties ?? {}).sort()).toEqual([
      'category',
      'compact',
      'comparePair',
      'discipline',
      'limit',
      'query',
      'slug',
    ]);
    const recipeTool = listRes.result.tools.find((t) => t.name === 'get_component_recipe');
    expect(recipeTool?.description).toContain('35 recipes');
    expect(recipeTool?.description).toContain('14 refs');
    const searchTool = listRes.result.tools.find((t) => t.name === 'search_pattern_registry');
    expect(searchTool?.description).toContain('35 recipes');
    const toolDefsBytes = new TextEncoder().encode(JSON.stringify(listRes.result.tools)).length;
    expect(toolDefsBytes).toBeLessThan(11500);

    const synthRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 21,
      method: 'tools/call',
      params: {
        name: 'synthesize_design_direction',
        arguments: {
          brand: 'Edge Lab',
          domain: 'developer-platform',
          aesthetic: 'swiss-editorial',
          hue: 215,
        },
      },
    })) as {
      result: {
        structuredContent: {
          direction: { brand: string; aesthetic: string };
          palette: { light: { primaryForeground: string }; dark: { primaryForeground: string } };
          contrastReport: {
            light: { foregroundOnPrimary: { aaPass: boolean } };
            dark: { foregroundOnPrimary: { aaPass: boolean } };
          };
          dtcgTokens: Record<string, unknown>;
          designMd: string;
        };
      };
    };

    const sc = synthRes.result.structuredContent;
    expect(sc.direction.brand).toBe('Edge Lab');
    expect(sc.direction.aesthetic).toBe('swiss-editorial');
    expect(sc.contrastReport.light.foregroundOnPrimary.aaPass).toBe(true);
    expect(sc.contrastReport.dark.foregroundOnPrimary.aaPass).toBe(true);
    expect(sc.dtcgTokens).toHaveProperty('color');
    expect(sc.designMd).toContain('# Edge Lab — DESIGN.md');
  });

  it.each(['audit_ui_code', 'audit_ux_surface'])('rejects blank inline input in %s', async (name) => {
    for (const content of ['', ' \t\r\n', '\u00a0']) {
      const response = (await handleEdgeMcpMessage({
        jsonrpc: '2.0',
        id: 29,
        method: 'tools/call',
        params: { name, arguments: { content, filename: 'blank.tsx', strict: true } },
      })) as { result: { isError?: boolean; structuredContent?: unknown } };
      expect(response.result.isError).toBe(true);
      expect(response.result.structuredContent).toBeUndefined();
    }
  });

  it('executes audit_ui_code, audit_ux_surface, and local-only tool hints', async () => {
    const auditRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 30,
      method: 'tools/call',
      params: {
        name: 'audit_ui_code',
        arguments: {
          content: '<input className="text-xs" /><button className="bg-blue-600 text-white">Go</button>',
          filename: 'bad.tsx',
          strict: true,
        },
      },
    })) as {
      result: {
        structuredContent: {
          mode: string;
          passed: boolean;
          errors: number;
          findings: Array<{ rule: string }>;
        };
      };
    };

    expect(auditRes.result.structuredContent.mode).toBe('content');
    expect(auditRes.result.structuredContent.passed).toBe(false);
    expect(auditRes.result.structuredContent.errors).toBeGreaterThan(0);
    expect(auditRes.result.structuredContent.findings.some((f) => f.rule === 'ios-input-zoom')).toBe(true);

    const uxRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 31,
      method: 'tools/call',
      params: {
        name: 'audit_ux_surface',
        arguments: {
          content: '<button><svg /></button>',
          filename: 'icon.tsx',
        },
      },
    })) as {
      result: {
        structuredContent: {
          uxScore: number;
          findings: Array<{ rule: string }>;
        };
      };
    };
    expect(uxRes.result.structuredContent.uxScore).toBeLessThan(100);
    expect(
      uxRes.result.structuredContent.findings.some((f) => f.rule === 'icon-button-aria-label')
    ).toBe(true);

    const liveHint = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 32,
      method: 'tools/call',
      params: {
        name: 'audit_live_ui',
        arguments: { url: 'http://127.0.0.1:3000' },
      },
    })) as {
      result: {
        content: Array<{ text: string }>;
        structuredContent: { edgeSupported: boolean; localMcp: string };
      };
    };
    expect(liveHint.result.structuredContent.edgeSupported).toBe(false);
    expect(liveHint.result.content[0].text).toContain('node mcp/server.mjs');
  });

  it('executes search_pattern_registry, get_interaction_blueprint, get_component_recipe, and get_design_tokens', async () => {
    const compactSearchRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 39,
      method: 'tools/call',
      params: {
        name: 'search_pattern_registry',
        arguments: { query: 'command' },
      },
    })) as {
      result: {
        structuredContent: {
          compact: boolean;
          nextAction?: string;
          items: Array<{
            slug: string;
            name: string;
            category: string;
            description: string;
            aesthetics: string[];
            code?: string;
            starterCode?: string;
          }>;
        };
      };
    };
    expect(compactSearchRes.result.structuredContent.compact).toBe(true);
    expect(compactSearchRes.result.structuredContent.nextAction).toBeTruthy();
    const compactCmd = compactSearchRes.result.structuredContent.items.find((i) => i.slug === 'command-palette');
    expect(compactCmd).toBeDefined();
    expect(compactCmd?.category).toBe('controls');
    expect(compactCmd?.code).toBeUndefined();
    expect(compactCmd?.starterCode).toBeUndefined();

    const searchRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 40,
      method: 'tools/call',
      params: {
        name: 'search_pattern_registry',
        arguments: {
          query: 'command',
          targetAgent: 'claude',
          includeCode: true,
        },
      },
    })) as {
      result: {
        structuredContent: {
          compact: boolean;
          totalMatches: number;
          items: Array<{ slug: string; motionLevel: string; agentPrompt: string; code?: string; starterCode?: string }>;
        };
      };
    };
    expect(searchRes.result.structuredContent.compact).toBe(false);
    expect(searchRes.result.structuredContent.totalMatches).toBeGreaterThanOrEqual(1);
    const cmd = searchRes.result.structuredContent.items.find((i) => i.slug === 'command-palette');
    expect(cmd).toBeDefined();
    expect(cmd?.motionLevel).toBe('calm-zero-motion');
    expect(cmd?.agentPrompt).toContain('<precision_lab_pattern slug="command-palette"');
    expect(cmd?.code).toContain('dialog');
    expect(cmd?.starterCode).toContain('closedby="any"');

    const bpRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 41,
      method: 'tools/call',
      params: {
        name: 'get_interaction_blueprint',
        arguments: { surface: 'hero-3d' },
      },
    })) as { result: { structuredContent: { surface: string; title: string } } };
    expect(bpRes.result.structuredContent.surface).toBe('hero-3d');
    expect(bpRes.result.structuredContent.title).toContain('3D');

    const recipeRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 42,
      method: 'tools/call',
      params: {
        name: 'get_component_recipe',
        arguments: { kind: 'recipe', name: 'command-palette' },
      },
    })) as { result: { structuredContent: { name: string; filename: string; content: string } } };
    expect(recipeRes.result.structuredContent.name).toBe('command-palette');
    expect(recipeRes.result.structuredContent.filename).toBe('command-palette.tsx');
    expect(recipeRes.result.structuredContent.content.length).toBeGreaterThan(100);

    const tokensRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 43,
      method: 'tools/call',
      params: {
        name: 'get_design_tokens',
        arguments: { brand: 'Test Brand', preset: 'indigo-cyan' },
      },
    })) as { result: { structuredContent: { tokensCss: string; designDoc: string } } };
    expect(tokensRes.result.structuredContent.tokensCss).toContain('--brand-primary');
    expect(tokensRes.result.structuredContent.designDoc).toContain('Test Brand');

    const defaultTokensRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 44,
      method: 'tools/call',
      params: {
        name: 'get_design_tokens',
        arguments: { brand: 'A4 Duo Brand', preset: 'a4-duo' },
      },
    })) as { result: { structuredContent: { tokens: { primaryDark: string } } } };
    expect(defaultTokensRes.result.structuredContent.tokens.primaryDark).toBe('#4D9AFF');
  });

  it('reads all key resources and gets prompts', async () => {
    const tokenRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 50,
      method: 'resources/read',
      params: { uri: 'precision-lab://tokens/css' },
    })) as { result: { contents: Array<{ mimeType: string; text: string }> } };
    expect(tokenRes.result.contents[0].mimeType).toBe('text/css');
    expect(tokenRes.result.contents[0].text).toContain('--surface-canvas');

    const regRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 51,
      method: 'resources/read',
      params: { uri: 'precision-lab://registry/json' },
    })) as { result: { contents: Array<{ mimeType: string; text: string }> } };
    expect(regRes.result.contents[0].mimeType).toBe('application/json');
    expect(JSON.parse(regRes.result.contents[0].text).items).toHaveLength(35);

    const refRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 52,
      method: 'resources/read',
      params: { uri: 'precision-lab://references/admin-ux-law' },
    })) as { result: { contents: Array<{ mimeType: string; text: string }> } };
    expect(refRes.result.contents[0].mimeType).toBe('text/markdown');
    expect(refRes.result.contents[0].text.length).toBeGreaterThan(100);

    const promptRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 53,
      method: 'prompts/get',
      params: {
        name: 'synthesize-creative-direction',
        arguments: { brand: 'Studio', aesthetic: 'neo-brutalist' },
      },
    })) as { result: { messages: Array<{ content: { text: string } }> } };
    expect(promptRes.result.messages[0].content.text).toContain('Studio');
    expect(promptRes.result.messages[0].content.text).toContain('neo-brutalist');
  });

  it('exposes edge discovery metadata and valid public shadcn registry index & items', () => {
    const meta = getEdgeDiscoveryMetadata();
    expect(meta.endpoint).toBe('/mcp');
    expect(meta.registry.index).toBe('/r/registry.json');
    expect(meta.tools).toHaveLength(13);

    const index = buildShadcnRegistryIndex();
    expect(index.$schema).toBe('https://ui.shadcn.com/schema/registry.json');
    expect(index.items).toHaveLength(43);
    expect(index.items.filter((i) => i.type === 'registry:block')).toHaveLength(8);

    const item = buildShadcnRegistryItem('command-palette');
    expect(item).not.toBeNull();
    expect(item?.$schema).toBe('https://ui.shadcn.com/schema/registry-item.json');
    expect(item?.name).toBe('command-palette');
    expect(item?.files[0].path).toBe('components/precision-lab/command-palette.tsx');
    expect(item?.files[0].content.length).toBeGreaterThan(100);
    expect(item?.docs).toContain('dialog');
    expect(item?.dependencies).toContain('lucide-react');

    const withExt = buildShadcnRegistryItem('command-palette.json');
    expect(withExt?.name).toBe('command-palette');

    expect(buildShadcnRegistryItem('unknown-slug')).toBeNull();
  });

  it('executes compile_dtcg_tokens bidirectionally between DTCG, Tailwind v4 CSS, and DESIGN.md', async () => {
    const fromDtcg = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 60,
      method: 'tools/call',
      params: {
        name: 'compile_dtcg_tokens',
        arguments: {
          brand: 'Quantum UI',
          dtcgTokens: {
            color: {
              light: {
                canvas: { $value: '#FFFFFF', $type: 'color' },
                text: { $value: '#09090B', $type: 'color' },
                brandPrimary: { $value: 'oklch(0.52 0.19 255)', $type: 'color' },
                brandSecondary: { $value: '#047857', $type: 'color' },
              },
              dark: {
                canvas: { $value: '#09090B', $type: 'color' },
                text: { $value: '#FAFAFA', $type: 'color' },
                brandPrimary: { $value: '#3387FF', $type: 'color' },
                brandSecondary: { $value: '#34D399', $type: 'color' },
              },
            },
          },
        },
      },
    })) as {
      result: {
        structuredContent: {
          sourceFormat: string;
          cssTokens: string;
          designMd: string;
          tokenCount: number;
          dtcgTokens: Record<string, unknown>;
          contrastReport: {
            light: { foregroundOnPrimary: { aaPass: boolean } };
            dark: { foregroundOnPrimary: { aaPass: boolean } };
          };
        };
      };
    };

    const sc = fromDtcg.result.structuredContent;
    expect(sc.sourceFormat).toBe('dtcg');
    expect(sc.tokenCount).toBeGreaterThanOrEqual(20);
    expect(sc.cssTokens).toContain('@theme inline {');
    expect(sc.cssTokens).toContain('--brand-primary:');
    expect(sc.designMd).toContain('# Quantum UI — DESIGN.md');
    expect(sc.contrastReport.light.foregroundOnPrimary.aaPass).toBe(true);
    expect(sc.contrastReport.dark.foregroundOnPrimary.aaPass).toBe(true);

    // Round-trip CSS -> DTCG
    const fromCss = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 61,
      method: 'tools/call',
      params: {
        name: 'compile_dtcg_tokens',
        arguments: {
          brand: 'Quantum UI',
          sourceFormat: 'css',
          css: sc.cssTokens,
        },
      },
    })) as {
      result: {
        structuredContent: {
          sourceFormat: string;
          dtcgTokens: { color: { dark: { brandPrimary: { $value: string } } } };
        };
      };
    };
    expect(fromCss.result.structuredContent.sourceFormat).toBe('css');
    expect(fromCss.result.structuredContent.dtcgTokens.color.dark.brandPrimary.$value).toBe('#3387FF');

    // DESIGN.md -> DTCG + CSS
    const fromMd = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 62,
      method: 'tools/call',
      params: {
        name: 'compile_dtcg_tokens',
        arguments: {
          sourceFormat: 'design-md',
          designMd: sc.designMd,
        },
      },
    })) as {
      result: {
        structuredContent: {
          sourceFormat: string;
          cssTokens: string;
          designMd: string;
        };
      };
    };
    expect(fromMd.result.structuredContent.sourceFormat).toBe('design-md');
    expect(fromMd.result.structuredContent.designMd).toContain('Quantum UI');
    expect(fromMd.result.structuredContent.cssTokens).toContain('--surface-canvas:');

    // Canonical stdio contract parity: inputFormat + content + outputFormats
    const canonicalRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 63,
      method: 'tools/call',
      params: {
        name: 'compile_dtcg_tokens',
        arguments: {
          inputFormat: 'dtcg',
          content: JSON.stringify(sc.dtcgTokens),
          brand: 'Acme Studio',
          outputFormats: ['css', 'design-md'],
        },
      },
    })) as {
      result: {
        structuredContent: {
          brand: string;
          inputFormat: string;
          outputFormats: string[];
          outputs: { css?: string; dtcg?: unknown; designMd?: string };
          contrastReport: { passed: boolean; checks: Array<{ wcagRatio: number }> };
        };
      };
    };
    const canon = canonicalRes.result.structuredContent;
    expect(canon.brand).toBe('Acme Studio');
    expect(canon.inputFormat).toBe('dtcg');
    expect(canon.outputFormats).toEqual(['css', 'design-md']);
    expect(canon.outputs.css).toContain('--brand-primary:');
    expect(canon.outputs.designMd).toContain('# Acme Studio — DESIGN.md');
    expect(canon.outputs.dtcg).toBeUndefined();
    expect(canon.contrastReport.passed).toBe(true);
    expect(canon.contrastReport.checks.length).toBeGreaterThanOrEqual(4);

    // Markdown table DESIGN.md round-trip via canonical inputFormat
    const tableMdRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 64,
      method: 'tools/call',
      params: {
        name: 'compile_dtcg_tokens',
        arguments: {
          inputFormat: 'design-md',
          brand: 'Table Brand',
          content: [
            '# Table Brand — DESIGN.md',
            '| `--brand-primary` | `#0055D4` | `#3387FF` |',
            '| `--surface-canvas` | `#FFFFFF` | `#09090B` |',
          ].join('\n'),
        },
      },
    })) as {
      result: {
        structuredContent: {
          inputFormat: string;
          dtcgTokens: { color: { light: { brandPrimary: { $value: string } }; dark: { brandPrimary: { $value: string } } } };
        };
      };
    };
    expect(tableMdRes.result.structuredContent.inputFormat).toBe('design-md');
    expect(tableMdRes.result.structuredContent.dtcgTokens.color.light.brandPrimary.$value).toBe('#0055D4');
    expect(tableMdRes.result.structuredContent.dtcgTokens.color.dark.brandPrimary.$value).toBe('#3387FF');
  });

  it('supports vue, svelte, and web-components in search_pattern_registry and buildShadcnRegistryItem', async () => {
    for (const fw of ['vue', 'svelte', 'web-components'] as const) {
      const compactSearchRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 39,
      method: 'tools/call',
      params: {
        name: 'search_pattern_registry',
        arguments: { query: 'command' },
      },
    })) as {
      result: {
        structuredContent: {
          items: Array<{ slug: string; code?: string }>;
        };
      };
    };
    const compactCmd = compactSearchRes.result.structuredContent.items.find((i) => i.slug === 'command-palette');
    expect(compactCmd).toBeDefined();
    expect(compactCmd?.code).toBeUndefined();

    const searchRes = (await handleEdgeMcpMessage({
        jsonrpc: '2.0',
        id: 70,
        method: 'tools/call',
        params: {
          name: 'search_pattern_registry',
          arguments: {
            query: 'command-palette',
            framework: fw,
            includeCode: true,
          },
        },
      })) as {
        result: {
          structuredContent: {
            framework: string;
            items: Array<{ slug: string; filename: string; framework: string; code?: string }>;
          };
        };
      };
      expect(searchRes.result.structuredContent.framework).toBe(fw);
      const item = searchRes.result.structuredContent.items[0];
      expect(item.framework).toBe(fw);
      expect(item.code).toBeDefined();

      const regItem = buildShadcnRegistryItem('command-palette', fw);
      expect(regItem?.meta.framework).toBe(fw);
      if (fw === 'vue') {
        expect(regItem?.files[0].path).toBe('components/precision-lab/command-palette.vue');
        expect(regItem?.files[0].content).toContain('<script setup lang="ts">');
        expect(regItem?.files[0].content).toContain('<dialog');
      } else if (fw === 'svelte') {
        expect(regItem?.files[0].path).toBe('components/precision-lab/command-palette.svelte');
        expect(regItem?.files[0].content).toContain('$props()');
        expect(regItem?.files[0].content).toContain('<dialog');
      } else {
        expect(regItem?.files[0].path).toBe('components/precision-lab/command-palette.element.ts');
        expect(regItem?.files[0].content).toContain('customElements.define');
        expect(regItem?.files[0].content).toContain('closedby="any"');
      }
    }

    expect(Object.keys(ADAPTED_RECIPES_DATA)).toHaveLength(35);
    for (const recipe of RECIPES) {
      for (const fw of ['react', 'vue', 'svelte', 'web-components'] as const) {
        const adapted = ADAPTED_RECIPES_DATA[recipe.slug]?.[fw];
        expect(adapted).toBeDefined();
        expect(adapted.code.length).toBeGreaterThan(80);
        expect(adapted.filename.length).toBeGreaterThan(3);
      }
    }
    const feedbackWc = buildShadcnRegistryItem('feedback-primitives', 'web-components');
    expect(feedbackWc?.files[0].content).toContain('popover="auto"');
  });

  it('returns structured suggestedPatches from audit_ux_surface', async () => {
    const uxRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 80,
      method: 'tools/call',
      params: {
        name: 'audit_ux_surface',
        arguments: {
          content: '<input className="text-xs" /><button><svg /></button>',
          filename: 'patchable.tsx',
        },
      },
    })) as {
      result: {
        structuredContent: {
          suggestedPatches: Array<{
            file: string;
            line: number;
            rule: string;
            severity: string;
            replacementHint: string;
            patchExample: string;
          }>;
        };
      };
    };

    const patches = uxRes.result.structuredContent.suggestedPatches;
    expect(patches.length).toBeGreaterThanOrEqual(2);
    const zoomPatch = patches.find((p) => p.rule === 'ios-input-zoom');
    expect(zoomPatch).toBeDefined();
    expect(zoomPatch?.file).toBe('patchable.tsx');
    expect(zoomPatch?.line).toBe(1);
    expect(zoomPatch?.severity).toBe('error');
    expect(zoomPatch?.replacementHint).toContain('text-base');
    expect(zoomPatch?.patchExample).toContain('+');
  });

  it('enforces Rule #15 oklch-apca-palette-contrast with 0 warnings on website/src/styles/*.css', () => {
    const lowContrastHexCss = `:root {\n  --brand-primary: #3b82f6;\n  --brand-foreground: #ffffff;\n}`;
    const hexRes = auditContent(lowContrastHexCss, 'bad-palette.css');
    expect(hexRes.findings.some((f) => f.rule === 'oklch-apca-palette-contrast')).toBe(true);

    const lowContrastOklchCss = `:root {\n  --surface-canvas: oklch(0.2 0.01 240);\n  --text-primary: oklch(0.35 0.01 240);\n}`;
    const oklchRes = auditContent(lowContrastOklchCss, 'bad-oklch.css');
    expect(oklchRes.findings.some((f) => f.rule === 'oklch-apca-palette-contrast')).toBe(true);

    const stylesDir = path.resolve(__dirname, '../src/styles');
    for (const file of fs.readdirSync(stylesDir).filter((f) => f.endsWith('.css'))) {
      const css = fs.readFileSync(path.join(stylesDir, file), 'utf8');
      const res = auditContent(css, file);
      expect(res.warnings).toBe(0);
      expect(res.errors).toBe(0);
    }
  });

  it('maintains lookup_ui_terminology and precision-lab://terminology parity with local MCP', async () => {
    const viRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 90,
      method: 'tools/call',
      params: { name: 'lookup_ui_terminology', arguments: { query: 'nút quay lên đầu trang' } },
    })) as {
      result: {
        isError?: boolean;
        structuredContent: {
          query: string;
          version: string;
          compact: boolean;
          nextAction?: string;
          totalTerms: number;
          totalMatches: number;
          matches: Array<{
            slug: string;
            matchScore: number;
            confusedWith?: string[];
            whenToUse?: string;
            avoidWhen?: string;
          }>;
          disambiguations: unknown[];
          disciplines: Array<{ id: string; name: string; shortName: string }>;
        };
      };
    };
    expect(viRes.result.isError).toBeUndefined();
    expect(viRes.result.structuredContent.query).toBe('nút quay lên đầu trang');
    expect(viRes.result.structuredContent.version).toBe(SKILL_VERSION);
    expect(viRes.result.structuredContent.compact).toBe(true);
    expect(viRes.result.structuredContent.nextAction).toBeTruthy();
    expect(viRes.result.structuredContent.totalTerms).toBeGreaterThanOrEqual(74);
    expect(viRes.result.structuredContent.totalMatches).toBeGreaterThanOrEqual(1);
    expect(viRes.result.structuredContent.matches.length).toBeLessThanOrEqual(8);
    expect(viRes.result.structuredContent.matches.some((m) => m.slug === 'back-to-top')).toBe(true);
    expect(typeof viRes.result.structuredContent.matches[0].matchScore).toBe('number');
    expect(Array.isArray(viRes.result.structuredContent.matches[0].confusedWith)).toBe(true);
    expect(viRes.result.structuredContent.matches[0].whenToUse).toBeUndefined();
    expect(viRes.result.structuredContent.matches[0].avoidWhen).toBeUndefined();
    expect(viRes.result.structuredContent.disciplines.length).toBeGreaterThanOrEqual(1);

    const fullTermRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 96,
      method: 'tools/call',
      params: { name: 'lookup_ui_terminology', arguments: { slug: 'back-to-top', compact: false } },
    })) as {
      result: {
        structuredContent: {
          compact: boolean;
          matches: Array<{ whenToUse?: string; avoidWhen?: string }>;
        };
      };
    };
    expect(fullTermRes.result.structuredContent.compact).toBe(false);
    expect(fullTermRes.result.structuredContent.matches[0].whenToUse).toBeTruthy();
    expect(fullTermRes.result.structuredContent.matches[0].avoidWhen).toBeTruthy();

    const viRecipeCases: Array<[string, string]> = [
      ['khung kéo thả tải file', 'upload-and-media-dropzone'],
      ['ô nhập mã OTP 6 số', 'auth-and-settings-flow'],
      ['màn hình báo lỗi mạng', 'onboarding-and-async-states'],
    ];
    for (const [viQuery, expectedRecipeSlug] of viRecipeCases) {
      const lookupRes = (await handleEdgeMcpMessage({
        jsonrpc: '2.0',
        id: 97,
        method: 'tools/call',
        params: { name: 'lookup_ui_terminology', arguments: { query: viQuery } },
      })) as {
        result: {
          structuredContent: {
            matches: Array<{ slug: string; recipeSlug?: string }>;
          };
        };
      };
      expect(lookupRes.result.structuredContent.matches[0]?.recipeSlug).toBe(expectedRecipeSlug);
    }

    const defaultScaffoldRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 95,
      method: 'tools/call',
      params: {
        name: 'scaffold_design_system',
        arguments: { brand: 'Compact Default' },
      },
    })) as { result: { structuredContent: { dryRun: boolean } } };
    expect(defaultScaffoldRes.result.structuredContent.dryRun).toBe(true);

    const grayRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 91,
      method: 'tools/call',
      params: { name: 'lookup_ui_terminology', arguments: { query: 'gray text' } },
    })) as {
      result: { structuredContent: { totalMatches: number } };
    };
    expect(grayRes.result.structuredContent.totalMatches).toBeGreaterThanOrEqual(1);

    const pairRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 92,
      method: 'tools/call',
      params: { name: 'lookup_ui_terminology', arguments: { comparePair: 'toast-vs-snackbar-vs-banner' } },
    })) as {
      result: { structuredContent: { disambiguations: Array<{ id: string }> } };
    };
    expect(pairRes.result.structuredContent.disambiguations).toHaveLength(1);
    expect(pairRes.result.structuredContent.disambiguations[0].id).toBe('toast-vs-snackbar-vs-banner');

    const invalidRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 93,
      method: 'tools/call',
      params: { name: 'lookup_ui_terminology', arguments: { limit: 99 } },
    })) as { result: { isError?: boolean } };
    expect(invalidRes.result.isError).toBe(true);

    const resList = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 94,
      method: 'resources/list',
    })) as {
      result: { resources: Array<{ uri: string; name: string; title: string; mimeType: string }> };
    };
    const termResource = resList.result.resources.find((r) => r.uri === 'precision-lab://terminology');
    expect(termResource).toBeDefined();
    expect(termResource?.name).toBe('terminology.json');
    expect(termResource?.title).toBe('Precision Lab UI Terminology & Discipline Atlas');
    expect(termResource?.mimeType).toBe('application/json');
  });

  it('supports dark-only and light-only single-theme parity across get_design_tokens, scaffold_design_system, and synthesize_design_direction', async () => {
    const darkTokensRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 120,
      method: 'tools/call',
      params: {
        name: 'get_design_tokens',
        arguments: { brand: 'Night Ops', preset: 'indigo-cyan', polarity: 'dark-only' },
      },
    })) as {
      result: {
        structuredContent: {
          tokens: Record<string, unknown>;
          tokensCss: string;
          designDoc: string;
        };
      };
    };
    const darkSc = darkTokensRes.result.structuredContent;
    expect(darkSc.tokens.polarity).toBe('dark-only');
    expect('primaryDark' in darkSc.tokens).toBe(false);
    expect(darkSc.tokensCss).toContain("[data-theme='dark']");
    expect(darkSc.tokensCss).not.toContain("[data-theme='light']");
    expect(darkSc.designDoc).toContain('Obsidian Dark');
    expect(darkSc.designDoc).not.toContain('Crisp Light');

    const lightScaffoldRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 121,
      method: 'tools/call',
      params: {
        name: 'scaffold_design_system',
        arguments: { brand: 'Daylight Press', preset: 'a4-duo', polarity: 'light-only', dryRun: true },
      },
    })) as {
      result: {
        structuredContent: {
          tokens: Record<string, unknown>;
          previews: { tokensCss: string; designDoc: string };
        };
      };
    };
    const lightSc = lightScaffoldRes.result.structuredContent;
    expect(lightSc.tokens.polarity).toBe('light-only');
    expect(lightSc.previews.tokensCss).toContain(":root,\n.light,\n[data-theme='light']");
    expect(lightSc.previews.tokensCss).not.toContain("[data-theme='dark']");
    expect(lightSc.previews.designDoc).toContain('Crisp Light');
    expect(lightSc.previews.designDoc).not.toContain('Obsidian Dark');

    const synthDarkOnly = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 122,
      method: 'tools/call',
      params: {
        name: 'synthesize_design_direction',
        arguments: { brand: 'Mono Night', aesthetic: 'high-craft-monochrome', polarity: 'dark-only' },
      },
    })) as {
      result: {
        structuredContent: {
          palette: Record<string, unknown>;
          contrastReport: Record<string, unknown>;
          cssTokens: string;
          dtcgTokens: { color: Record<string, unknown> };
          designMd: string;
        };
      };
    };
    const synthSc = synthDarkOnly.result.structuredContent;
    expect('dark' in synthSc.palette).toBe(true);
    expect('light' in synthSc.palette).toBe(false);
    expect('light' in synthSc.contrastReport).toBe(false);
    expect('light' in synthSc.dtcgTokens.color).toBe(false);
    expect(synthSc.cssTokens).toContain('  color-scheme: dark;');
    expect(synthSc.cssTokens).not.toContain("[data-theme='light']");
    expect(synthSc.designMd).not.toContain('Crisp Light');

    const synthLightOnly = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 123,
      method: 'tools/call',
      params: {
        name: 'synthesize_design_direction',
        arguments: { brand: 'Daylight Mono', aesthetic: 'swiss-editorial', polarity: 'light-only' },
      },
    })) as {
      result: {
        structuredContent: {
          cssTokens: string;
        };
      };
    };
    expect(synthLightOnly.result.structuredContent.cssTokens).toContain('  color-scheme: light;');
    expect(synthLightOnly.result.structuredContent.cssTokens).not.toContain('.dark');

    const diffCompileRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 124,
      method: 'tools/call',
      params: {
        name: 'compile_dtcg_tokens',
        arguments: {
          inputFormat: 'dtcg',
          content: JSON.stringify({
            color: {
              light: {
                canvas: { $value: '#ffffff', $type: 'color' },
                text: { $value: '#9ca3af', $type: 'color' },
                brandPrimary: { $value: '#0069ff', $type: 'color' },
              },
            },
          }),
          diffBefore: JSON.stringify({
            color: {
              light: {
                canvas: { $value: '#ffffff', $type: 'color' },
                text: { $value: '#09090b', $type: 'color' },
                brandPrimary: { $value: '#0069ff', $type: 'color' },
              },
            },
          }),
        },
      },
    })) as {
      result: {
        structuredContent: {
          contrastDiff: { passed: boolean; verdict: string; regressions: number };
        };
      };
    };
    expect(diffCompileRes.result.structuredContent.contrastDiff.passed).toBe(false);
    expect(diffCompileRes.result.structuredContent.contrastDiff.verdict).toBe('REGRESSION DETECTED');
    expect(diffCompileRes.result.structuredContent.contrastDiff.regressions).toBeGreaterThanOrEqual(1);

    // Wave 7: tailwind-config compilation on Edge MCP
    const twRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 125,
      method: 'tools/call',
      params: {
        name: 'compile_dtcg_tokens',
        arguments: {
          inputFormat: 'tailwind-config',
          brand: 'EdgeWave7',
          content: `export default { theme: { extend: { colors: { primary: '#0069ff', background: '#ffffff', foreground: '#09090b' } } } };`,
        },
      },
    })) as { result: { structuredContent: { inputFormat: string; cssTokens: string } } };
    expect(twRes.result.structuredContent.inputFormat).toBe('tailwind-config');
    expect(twRes.result.structuredContent.cssTokens).toContain('--brand-primary:');

    // Wave 7: Edge MCP audit_ux_surface includes all 12 UX heuristics
    const ux12Res = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 126,
      method: 'tools/call',
      params: {
        name: 'audit_ux_surface',
        arguments: {
          filename: 'Wave7Card.tsx',
          content: `<div className="z-[999]"><button className="min-h-11">Go</button><a href="#">Dead</a><img src="/a.png" alt="Logo" /></div>`,
        },
      },
    })) as { result: { structuredContent: { findings: Array<{ rule: string }> } } };
    const uxRules = new Set(ux12Res.result.structuredContent.findings.map((f) => f.rule));
    expect(uxRules.has('implicit-button-type')).toBe(true);
    expect(uxRules.has('dead-interactive-link')).toBe(true);
    expect(uxRules.has('z-index-arms-race')).toBe(true);
    expect(uxRules.has('unsized-img-cls')).toBe(true);
  });

  it('supports scan_project_ui, web-source compile_dtcg_tokens, registry:block, and /r/block-ai-chat-studio.json on the edge', async () => {
    const targetOnlyRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 90,
      method: 'tools/call',
      params: { name: 'scan_project_ui', arguments: { targetDir: '.' } },
    })) as { result: { isError?: boolean; content: Array<{ text: string }> } };
    expect(targetOnlyRes.result.isError).toBe(true);
    expect(targetOnlyRes.result.content[0].text).toContain('precision-lab-scan');

    const scanRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 91,
      method: 'tools/call',
      params: {
        name: 'scan_project_ui',
        arguments: {
          packageJson: JSON.stringify({ name: 'edge-app', dependencies: { react: '^19.0.0', tailwindcss: '^4.0.0' } }),
          cssContent: '@import "tailwindcss";\n@theme { --color-brand: #0069FF; }',
          emitRules: 'design-md',
        },
      },
    })) as { result: { isError?: boolean; structuredContent: { tailwindVersion: string; rulesMarkdown: string } } };
    expect(scanRes.result.isError).toBeUndefined();
    expect(scanRes.result.structuredContent.tailwindVersion).toBe('v4');
    expect(scanRes.result.structuredContent.rulesMarkdown).toContain('Tailwind `v4` detected');

    const webSourceRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 92,
      method: 'tools/call',
      params: {
        name: 'compile_dtcg_tokens',
        arguments: {
          inputFormat: 'web-source',
          brand: 'Edge Web',
          content: '<html><head><style>:root { --brand-primary: #0069FF; --surface-canvas: #FFFFFF; }</style></head><body></body></html>',
        },
      },
    })) as { result: { isError?: boolean; structuredContent: { inputFormat: string } } };
    expect(webSourceRes.result.isError).toBeUndefined();
    expect(webSourceRes.result.structuredContent.inputFormat).toBe('web-source');

    const blockItem = buildShadcnRegistryItem('block-ai-chat-studio.json', 'react');
    expect(blockItem).not.toBeNull();
    expect(blockItem?.type).toBe('registry:block');
    expect(blockItem?.registryDependencies).toContain('https://precision-lab-ui.manhquydev.workers.dev/r/ai-prompt-composer.json');
    expect(blockItem?.files[0].type).toBe('registry:block');

    const { handleRegistrySlugRequest } = await import('@/routes/r.$slug');
    const blockResp = await handleRegistrySlugRequest(
      'block-ai-chat-studio.json',
      new Request('https://precision-lab-ui.manhquydev.workers.dev/r/block-ai-chat-studio.json')
    );
    expect(blockResp.status).toBe(200);
    const blockJson = (await blockResp.json()) as { type: string; registryDependencies: string[]; cssVars: unknown };
    expect(blockJson.type).toBe('registry:block');
    expect(blockJson.registryDependencies).toContain('https://precision-lab-ui.manhquydev.workers.dev/r/ai-prompt-composer.json');
    expect(blockJson.cssVars).toBeDefined();

    const registryIndex = buildShadcnRegistryIndex();
    expect(registryIndex.homepage).toBe('https://precision-lab-ui.manhquydev.workers.dev');
    expect(registryIndex.items).toHaveLength(43);

    const baseResp = await handleRegistrySlugRequest(
      'base.json',
      new Request('https://precision-lab-ui.manhquydev.workers.dev/r/base.json?preset=indigo-cyan&polarity=dark-only')
    );
    expect(baseResp.status).toBe(200);
    const baseJson = (await baseResp.json()) as {
      name: string;
      type: string;
      cssVars: { light?: Record<string, string>; dark?: Record<string, string> };
    };
    expect(baseJson.name).toBe('precision-base-indigo-cyan');
    expect(baseJson.type).toBe('registry:base');
    expect(baseJson.cssVars.dark).toBeDefined();
    expect(baseJson.cssVars.light).toBeUndefined();

    const migrateRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 93,
      method: 'tools/call',
      params: {
        name: 'audit_ux_surface',
        arguments: {
          filename: 'legacy-card.tsx',
          migrateTokens: true,
          content: '<div className="bg-white text-slate-900 border border-gray-200">Card</div>',
        },
      },
    })) as {
      result: {
        isError?: boolean;
        structuredContent: { tokenMigration?: { changed: boolean; migratedContent: string } };
      };
    };
    expect(migrateRes.result.isError).toBeUndefined();
    expect(migrateRes.result.structuredContent.tokenMigration?.changed).toBe(true);
    expect(migrateRes.result.structuredContent.tokenMigration?.migratedContent).toContain('bg-[var(--surface-canvas)]');
  });
});
