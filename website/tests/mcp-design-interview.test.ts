import { describe, expect, it } from 'vitest';
import { handleEdgeMcpMessage } from '../src/server/edge-mcp';
import { getPrompt, listPrompts } from '../../mcp/resources.mjs';

const brand = 'Rạp Khuya';
async function get(name: string, args: Record<string, string>) {
  const edge = await handleEdgeMcpMessage({
    jsonrpc: '2.0', id: 8, method: 'prompts/get', params: { name, arguments: args },
  }) as { result: { messages: Array<{ content: { text: string } }> } };
  expect(edge.result.messages).toEqual(getPrompt(name, args).messages);
  return edge.result.messages[0].content.text;
}

describe('MCP design prompts respect user decisions', () => {
  it('interviews for a new ambiguous design without choosing an aesthetic', async () => {
    const text = await get('synthesize-creative-direction', { brand, domain: 'cinema' });
    expect(text).toContain(brand);
    expect(text).toContain('cinema');
    expect(text).not.toContain('swiss-editorial');
    expect(text).toMatch(/ask (?:exactly )?one/i);
    expect(text).toMatch(/wait for/i);
  });

  it('does not silently select a preset or instruct a write in an ambiguous init', async () => {
    const text = await get('init-precision-ui', { brand });
    expect(text).not.toContain('a4-duo');
    expect(text).not.toMatch(/dryRun: false|write the files/i);
    expect(text).toMatch(/ask (?:exactly )?one/i);
    expect(text).toMatch(/wait for/i);
  });

  it('preserves an explicit output directory as context without instructing a write', async () => {
    const path = './cinema/brand-styles';
    const text = await get('init-precision-ui', { brand, outDir: path });
    expect(text).toContain(path);
    expect(text).not.toMatch(/dryRun: false|write the files/i);
    expect((await get('init-precision-ui', { brand }))).not.toContain('./src/styles');
  });

  it('keeps an explicit preset preview and gates changes on approved scope', async () => {
    const text = await get('init-precision-ui', { brand, preset: 'indigo-cyan' });
    expect(text).toContain('indigo-cyan');
    expect(text).toContain('dryRun: true');
    expect(text).toMatch(/approved scope/i);
  });

  it('reuses an approved complete brief and keeps its single theme', async () => {
    for (const prompt of ['init-precision-ui', 'synthesize-creative-direction']) {
      const text = await get(prompt, { brand });
      expect(text).toMatch(/already approved a complete brief, follow it without asking again/i);
      expect(text).toMatch(/honor an approved single-theme brief/i);
    }
  });

  it('passes through an explicitly chosen aesthetic without injecting a fallback', async () => {
    const text = await get('synthesize-creative-direction', { brand, aesthetic: 'warm-organic' });
    expect(text).toContain('warm-organic');
    expect(text).not.toContain('swiss-editorial');
  });

  it('keeps a chosen aesthetic without inventing a domain or preparing another default', async () => {
    const text = await get('synthesize-creative-direction', { brand, aesthetic: 'warm-organic' });
    expect(text).toContain('warm-organic');
    expect(text).not.toContain('developer-platform');
    expect(text).toMatch(/ask one.*wait for/i);
  });

  it('asks about an unsupported choice instead of suggesting an invalid tool call', async () => {
    const init = await get('init-precision-ui', { brand, preset: 'custom theme' });
    expect(init).toMatch(/not supported.*ask one.*wait for/i);
    expect(init).not.toMatch(/scaffold_design_system|dryRun: false/i);
    const creative = await get('synthesize-creative-direction', { brand, domain: 'cinema', aesthetic: 'custom archetype' });
    expect(creative).toMatch(/not supported.*ask one.*wait for/i);
    expect(creative).not.toContain('Call `synthesize_design_direction`');
  });

  it('leaves the audit instruction read-only and preserves prompt inventory parity', async () => {
    const text = await get('audit-ui-surface', { targetPath: './src' });
    expect(text).toContain('audit_ui_code');
    expect(text).not.toMatch(/scaffold|redesign|dryRun: false/i);
    const edge = await handleEdgeMcpMessage({ jsonrpc: '2.0', id: 9, method: 'prompts/list' }) as { result: { prompts: Array<{ name: string }> } };
    expect(edge.result.prompts.map(p => p.name)).toEqual(listPrompts().map((p: { name: string }) => p.name));
  });
});
