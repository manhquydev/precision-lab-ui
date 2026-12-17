import { expect, it, vi } from 'vitest';
import { listResources } from '../../mcp/resources.mjs';
import {
  INTERACTION_BLUEPRINTS_DATA,
  RECIPES,
  REFERENCES,
} from '../src/generated/content';
import { Route } from '../src/routes/llms[.]txt';
import { Route as FullRoute } from '../src/routes/llms-full[.]txt';

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (options: unknown) => options,
}));

const { server: { handlers } } = Route as unknown as {
  server: { handlers: { GET: () => Promise<Response> } };
};

const { server: { handlers: fullHandlers } } = FullRoute as unknown as {
  server: { handlers: { GET: () => Promise<Response> } };
};

it('tells agents to start from the user’s choices before presenting CLI templates', async () => {
  const response = await handlers.GET();
  const body = await response.text();
  expect(response.status).toBe(200);
  expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
  expect(response.headers.get('Cache-Control')).toBe('public, max-age=300');
  const start = body.indexOf('## Start from the user’s design choices');
  const cli = body.indexOf('## CLI Commands');
  expect(start).toBeGreaterThan(-1);
  expect(cli).toBeGreaterThan(start);
  expect(body.slice(start, cli)).toMatch(/one material question.*wait for approval before choosing a preset or editing files/i);
  expect(body.slice(start, cli)).toMatch(/complete approved brief.*do not ask again/i);
  expect(body.slice(start, cli)).toMatch(/audit.only.*read.only/i);
  expect(body).toMatch(/init-tokens\.mjs.*only if the user explicitly chose that preset/i);
  const initTokensLine = body.split('\n').find((line) => line.includes('init-tokens.mjs'));
  expect(initTokensLine).toBeDefined();
  expect(initTokensLine).not.toContain('--shadcn-compat');
  expect(body).toMatch(/dtcg-compiler\.mjs.*--shadcn-compat/);
  expect(body).toContain('scan-project.mjs');
  expect(body).toContain('--emit-hook');
  expect(body).toContain(`${RECIPES.length} recipes`);
  expect(body).toContain('/tokens');
  expect(body).toContain('/sitemap.xml');
  expect(body).toContain('/robots.txt');
  expect(body).toContain('dark-only');
  expect(body).toContain('light-only');
  expect(body).toContain('/llms-full.txt');
  expect(body).toContain('/md/philosophy.md');
  expect(body).toContain('/md/roadmap.md');
  expect(body).toContain('/md/pilot.md');
  expect(body).toContain('/md/readme.md');
  expect(body).toContain('document.modelContext');
  expect(body).toContain('scan-project.mjs');
  expect(body).toContain('--emit-hook');
  for (const ref of REFERENCES) {
    expect(body).toContain(`/md/${ref.slug}.md`);
  }
});

it('serves /llms-full.txt with v6 contract, governance docs, 14 refs, 10 blueprints, and 33 recipes', async () => {
  const response = await fullHandlers.GET();
  const body = await response.text();
  expect(response.status).toBe(200);
  expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
  expect(response.headers.get('Cache-Control')).toBe('public, max-age=300');

  expect(body).toContain('## Start from the user’s design choices');
  expect(body).toContain('/tokens');
  expect(body).toContain('/sitemap.xml');
  expect(body).toContain('/robots.txt');
  expect(body).toContain('dark-only');
  expect(body).toContain('light-only');
  expect(body).toContain('/docs/philosophy');
  expect(body).toContain('/docs/roadmap');
  expect(body).toContain('/docs/pilot');

  expect(REFERENCES).toHaveLength(14);
  for (const ref of REFERENCES) {
    expect(body).toContain(`/docs/${ref.slug}`);
  }

  const blueprints = Object.values(INTERACTION_BLUEPRINTS_DATA);
  expect(blueprints).toHaveLength(10);
  for (const bp of blueprints) {
    expect(body).toContain(bp.title);
  }

  expect(RECIPES).toHaveLength(33);
  for (const recipe of RECIPES) {
    expect(body).toContain(`/r/${recipe.slug}.json`);
    expect(body).toContain(recipe.agentPrompt.trim());
  }

  const initTokensLine = body.split('\n').find((line) => line.includes('init-tokens.mjs'));
  expect(initTokensLine).toBeDefined();
  expect(initTokensLine).not.toContain('--shadcn-compat');
  expect(body).toMatch(/dtcg-compiler\.mjs.*--shadcn-compat/);
  expect(body).toContain('scan-project.mjs');
  expect(body).toContain('--emit-hook');

  const registryResource = listResources().find((res) => res.uri === 'precision-lab://registry/json');
  expect(registryResource?.description).toContain(`${RECIPES.length} recipes`);
  expect(registryResource?.description).not.toContain('22 recipes');
});
