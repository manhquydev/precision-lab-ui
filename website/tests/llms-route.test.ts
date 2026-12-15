import { expect, it, vi } from 'vitest';
import { Route } from '../src/routes/llms[.]txt';

vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (options: unknown) => options,
}));

const { server: { handlers } } = Route as unknown as {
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
});
