import { describe, expect, it } from 'vitest';
import {
  buildShadcnRegistryIndex,
  buildShadcnRegistryItem,
  getEdgeDiscoveryMetadata,
  handleEdgeMcpMessage,
} from '../src/server/edge-mcp';

describe('Edge MCP JSON-RPC 2.0 server', () => {
  it('negotiates protocol versions on initialize and handles server/discover', async () => {
    const init2026 = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2026-07-28' },
    })) as { result: { protocolVersion: string; serverInfo: { name: string } } };
    expect(init2026.result.protocolVersion).toBe('2026-07-28');
    expect(init2026.result.serverInfo.name).toBe('precision-lab-ui');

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
    expect(discover.result.tools).toHaveLength(10);
    expect(discover.result.resources).toHaveLength(15);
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
    expect(batch[1].result.tools).toHaveLength(10);
  });

  it('lists all 10 tools and executes synthesize_design_direction on the edge', async () => {
    const listRes = (await handleEdgeMcpMessage({
      jsonrpc: '2.0',
      id: 20,
      method: 'tools/list',
    })) as { result: { tools: Array<{ name: string }> } };
    expect(listRes.result.tools).toHaveLength(10);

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
          totalMatches: number;
          items: Array<{ slug: string; motionLevel: string; agentPrompt: string; code?: string }>;
        };
      };
    };
    expect(searchRes.result.structuredContent.totalMatches).toBeGreaterThanOrEqual(1);
    const cmd = searchRes.result.structuredContent.items.find((i) => i.slug === 'command-palette');
    expect(cmd).toBeDefined();
    expect(cmd?.motionLevel).toBe('calm-zero-motion');
    expect(cmd?.agentPrompt).toContain('<precision_lab_pattern slug="command-palette"');
    expect(cmd?.code).toContain('dialog');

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
    expect(JSON.parse(regRes.result.contents[0].text).items).toHaveLength(12);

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
    expect(meta.tools).toHaveLength(10);

    const index = buildShadcnRegistryIndex();
    expect(index.$schema).toBe('https://ui.shadcn.com/schema/registry.json');
    expect(index.items).toHaveLength(12);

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
});
