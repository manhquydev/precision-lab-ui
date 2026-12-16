import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { REFERENCES } from '../src/generated/content';
import { registerPrecisionLabWebMcp, type WebMcpToolDefinition } from '../src/lib/webmcp';
import { Route as MdRoute } from '../src/routes/md.$slug';

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (options: unknown) => options,
}));

const {
  server: { handlers },
} = MdRoute as unknown as {
  server: {
    handlers: {
      GET: (ctx: { params: { slug: string } }) => Promise<Response>;
      OPTIONS: () => Promise<Response>;
    };
  };
};

describe('/md/$slug server route', () => {
  it('handles OPTIONS preflight with 204 and CORS headers', async () => {
    const res = await handlers.OPTIONS();
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(res.headers.get('Access-Control-Allow-Methods')).toContain('GET');
  });

  it('serves 200 text/markdown for readme, philosophy, roadmap, pilot, and all 14 references', async () => {
    expect(REFERENCES).toHaveLength(14);
    const slugs = [
      'readme',
      'philosophy',
      'roadmap',
      'pilot',
      ...REFERENCES.map((doc) => doc.slug),
    ];

    for (const slug of slugs) {
      const resWithExt = await handlers.GET({ params: { slug: `${slug}.md` } });
      expect(resWithExt.status).toBe(200);
      expect(resWithExt.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
      const body = await resWithExt.text();
      expect(body.trim().length).toBeGreaterThan(50);

      const resNoExt = await handlers.GET({ params: { slug } });
      expect(resNoExt.status).toBe(200);
    }
  });

  it('returns 404 for unknown markdown slugs', async () => {
    const res = await handlers.GET({ params: { slug: 'nonexistent-spec.md' } });
    expect(res.status).toBe(404);
    expect(res.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8');
    const body = await res.text();
    expect(body).toContain('404');
  });
});

describe('registerPrecisionLabWebMcp', () => {
  it('never references navigator.modelContext in webmcp.ts', () => {
    const src = readFileSync(
      resolve(__dirname, '../src/lib/webmcp.ts'),
      'utf8'
    );
    expect(src).not.toContain('navigator.modelContext');
    expect(src).toContain('document');
    expect(src).toContain('modelContext');
  });

  it('is a safe no-op when modelContext is absent', () => {
    const cleanup = registerPrecisionLabWebMcp(() => {});
    expect(typeof cleanup).toBe('function');
    expect(() => cleanup()).not.toThrow();
  });

  it('registers 4 tools with AbortSignal, catches rejected promises, and clamps execute output <= 1500 chars', async () => {
    const registered: Array<{
      tool: WebMcpToolDefinition;
      signal?: AbortSignal;
    }> = [];

    const mockContext = {
      registerTool: vi.fn((tool: WebMcpToolDefinition, options?: { signal?: AbortSignal }) => {
        registered.push({ tool, signal: options?.signal });
        return Promise.reject(new Error('host busy'));
      }),
    };

    const navigateFn = vi.fn();
    const cleanup = registerPrecisionLabWebMcp(navigateFn, mockContext);

    expect(mockContext.registerTool).toHaveBeenCalledTimes(4);
    expect(registered.map((r) => r.tool.name)).toEqual([
      'lookup_ui_terminology',
      'search_pattern_registry',
      'audit_ui_snippet',
      'open_workbench_route',
    ]);

    for (const entry of registered) {
      expect(entry.signal).toBeInstanceOf(AbortSignal);
      expect(entry.signal?.aborted).toBe(false);
    }

    const lookupTool = registered.find((r) => r.tool.name === 'lookup_ui_terminology')!.tool;
    const lookupRes = await lookupTool.execute({ query: 'modal', limit: 10 });
    expect(typeof lookupRes).toBe('string');
    expect(lookupRes.length).toBeLessThanOrEqual(1500);
    expect(lookupRes.length).toBeGreaterThan(0);

    const searchTool = registered.find((r) => r.tool.name === 'search_pattern_registry')!.tool;
    const searchRes = await searchTool.execute({ query: 'combobox', limit: 10 });
    expect(typeof searchRes).toBe('string');
    expect(searchRes.length).toBeLessThanOrEqual(1500);
    expect(searchRes).toContain('combobox');

    const auditTool = registered.find((r) => r.tool.name === 'audit_ui_snippet')!.tool;
    const auditEmptyRes = await auditTool.execute({ code: '' });
    expect(auditEmptyRes).toContain('non-empty');
    const auditCodeRes = await auditTool.execute({
      code: '<button onClick={() => {}} className="text-xs">🚀 Go</button>',
      filename: 'Test.tsx',
      strict: true,
    });
    expect(auditCodeRes.length).toBeLessThanOrEqual(1500);
    expect(auditCodeRes).toContain('FAIL');

    const navTool = registered.find((r) => r.tool.name === 'open_workbench_route')!.tool;
    const badNavRes = await navTool.execute({ path: 'https://evil.example' });
    expect(badNavRes).toContain('must start with "/"');
    expect(navigateFn).not.toHaveBeenCalled();

    const okNavRes = await navTool.execute({ path: '/recipes?framework=vue' });
    expect(okNavRes).toContain('Navigated');
    expect(navigateFn).toHaveBeenCalledWith('/recipes?framework=vue');

    cleanup();
    for (const entry of registered) {
      expect(entry.signal?.aborted).toBe(true);
    }
  });
});
