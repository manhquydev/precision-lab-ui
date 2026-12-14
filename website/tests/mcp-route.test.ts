import { describe, expect, it, vi } from 'vitest';
import { Route } from '../src/routes/mcp';
import * as edge from '../src/server/edge-mcp';

// Keep the real route callbacks and dispatcher, without booting the app.
vi.mock('@tanstack/react-router', () => ({
  createFileRoute: () => (options: unknown) => options,
}));

const { server: { handlers } } = Route as unknown as {
  server: { handlers: {
    POST: (ctx: { request: Request }) => Promise<Response>;
    OPTIONS: () => Promise<Response>;
  } };
};

const modern = '2026-07-28';
const legacy = '2025-11-25';
const versionKey = 'io.modelcontextprotocol/protocolVersion';

async function send(payload: unknown, headers: Record<string, string>) {
  const request = new Request('https://fixture.invalid/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers },
    body: JSON.stringify(payload),
  });
  return handlers.POST({ request });
}

async function post(method: string, headers: Record<string, string>, params: object) {
  const response = await send({ jsonrpc: '2.0', id: 'route', method, params }, headers);
  return { status: response.status, body: await response.json() };
}

describe('Streamable HTTP request envelope', () => {
  const ping = {
    jsonrpc: '2.0', id: 1, method: 'ping',
    params: { _meta: { [versionKey]: modern, 'io.modelcontextprotocol/clientCapabilities': {} } },
  };
  const headers = { 'MCP-Protocol-Version': modern, 'Mcp-Method': 'ping' };

  it.each([
    { label: 'modern batch', payload: [ping], headers },
    { label: 'legacy batch', payload: [{ ...ping, params: {} }], headers: { 'MCP-Protocol-Version': legacy } },
    { label: 'empty batch', payload: [], headers },
    { label: 'null', payload: null, headers },
    { label: 'scalar', payload: true, headers },
    { label: 'missing method', payload: { jsonrpc: '2.0' }, headers },
    { label: 'response', payload: { jsonrpc: '2.0', id: 1, result: {} }, headers },
    { label: 'mixed message', payload: { ...ping, result: {} }, headers },
    { label: 'invalid id', payload: { ...ping, id: null }, headers },
    { label: 'invalid params', payload: { ...ping, params: [] }, headers },
  ])('rejects $label before dispatch', async ({ payload, headers }) => {
    const dispatch = vi.spyOn(edge, 'handleEdgeMcpMessage').mockResolvedValue(undefined);
    try {
      const response = await send(payload, headers);
      expect(dispatch).not.toHaveBeenCalled();
      expect(response.status).toBe(400);
      const body = await response.json();
      expect(body).toMatchObject({ jsonrpc: '2.0', error: { code: -32600 } });
      expect(body).not.toHaveProperty('result');
    } finally {
      dispatch.mockRestore();
    }
  });

  it('does not infer an unadvertised legacy version from a missing header', async () => {
    const dispatch = vi.spyOn(edge, 'handleEdgeMcpMessage').mockResolvedValue(undefined);
    try {
      const response = await send({ ...ping, params: {} }, {});
      expect(dispatch).not.toHaveBeenCalled();
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ id: 1, error: { code: -32020 } });
    } finally {
      dispatch.mockRestore();
    }
  });
});

describe('Streamable HTTP method header', () => {
  const version = { 'MCP-Protocol-Version': modern };
  const params = { _meta: { [versionKey]: modern } };

  it.each([undefined, '', 'ping', 'Tools/list'])('rejects Mcp-Method %s before returning a tool list', async (header) => {
    const headers = header === undefined ? version : { ...version, 'Mcp-Method': header };
    const { status, body } = await post('tools/list', headers, params);
    expect(status).toBe(400);
    expect(body).toMatchObject({ jsonrpc: '2.0', id: 'route', error: { code: -32020 } });
    expect(body).not.toHaveProperty('result');
  });

  it('accepts case-insensitive field names and preserves method-not-found for a matched header', async () => {
    const list = await post('tools/list', { ...version, 'mcp-method': 'tools/list' }, params);
    expect(list.status).toBe(200);
    expect(list.body.result.tools.length).toBeGreaterThan(0);
    const missing = await post('unknown', { ...version, 'Mcp-Method': 'unknown' }, params);
    expect(missing).toMatchObject({ status: 404, body: { error: { code: -32601 } } });
  });

  it('rejects malformed method values even if they match the body', async () => {
    const result = await post('méthod', { ...version, 'Mcp-Method': 'méthod' }, params);
    expect(result).toMatchObject({ status: 400, body: { error: { code: -32020 } } });
  });

  it('checks version mismatch and unsupported versions before method headers', async () => {
    const future = { 'MCP-Protocol-Version': '2099-01-01' };
    const mismatch = await post('tools/list', future, params);
    expect(mismatch).toMatchObject({ status: 400, body: { error: { code: -32020, message: expect.stringMatching(/version/i) } } });
    const unsupported = await post('tools/list', future, { _meta: { [versionKey]: '2099-01-01' } });
    expect(unsupported).toMatchObject({ status: 400, body: { error: { code: -32022, data: { requested: '2099-01-01' } } } });
  });

  it.each([legacy, '2025-06-18'])('preserves the %s handshake without Mcp-Method', async (protocolVersion) => {
    const init = await post('initialize', {}, { protocolVersion });
    expect(init).toMatchObject({ status: 200, body: { result: { protocolVersion } } });
    const headers = { 'MCP-Protocol-Version': protocolVersion };
    const ready = await send({ jsonrpc: '2.0', method: 'notifications/initialized' }, headers);
    expect(ready.status).toBe(202);
    expect(await ready.text()).toBe('');
    const list = await post('tools/list', headers, {});
    expect(list.status).toBe(200);
    expect(list.body.result.tools.length).toBeGreaterThan(0);
  });

  it('allows Mcp-Method and Mcp-Name in browser preflights', async () => {
    const options = await handlers.OPTIONS();
    const allowed = options.headers.get('Access-Control-Allow-Headers')?.toLowerCase().split(/,\s*/);
    expect(allowed).toContain('mcp-method');
    expect(allowed).toContain('mcp-name');
  });
});

describe('Streamable HTTP Mcp-Name', () => {
  const meta = { _meta: { [versionKey]: modern } };
  const tool = { 'MCP-Protocol-Version': modern, 'Mcp-Method': 'tools/call' };
  const uri = 'precision-lab://terminology';

  it.each([
    { method: 'tools/call', value: 'lookup_ui_terminology', args: { name: 'lookup_ui_terminology', arguments: { slug: 'back-to-top' } } },
    { method: 'resources/read', value: uri, args: { uri } },
    { method: 'prompts/get', value: 'audit-ui-surface', args: { name: 'audit-ui-surface' } },
  ])('requires the correct field for $method only on modern requests', async ({ method, value, args }) => {
    const headers = { 'MCP-Protocol-Version': modern, 'Mcp-Method': method };
    const params = { ...args, ...meta };
    for (const name of [value, '=?base64?' + btoa(value) + '?=']) {
      const valid = await post(method, { ...headers, 'mcp-name': name }, params);
      expect(valid.status).toBe(200);
      expect(valid.body.result).toBeDefined();
    }
    const mismatch = method === 'resources/read' ? 'precision-lab://references/core-interactive-primitives' : value.toUpperCase();
    const decoy = method === 'resources/read' ? { name: mismatch } : { uri: mismatch };
    for (const bad of [headers, { ...headers, 'Mcp-Name': mismatch }]) {
      const result = await post(method, bad, { ...params, ...decoy });
      expect(result).toMatchObject({ status: 400, body: { id: 'route', error: { code: -32020 } } });
      expect(result.body).not.toHaveProperty('result');
    }
    const old = await post(method, { 'MCP-Protocol-Version': legacy }, args);
    expect(old.status).toBe(200);
    expect(old.body.result).toBeDefined();
  });

  it.each([
    ['Rạp Khuya', '=?base64?UuG6oXAgS2h1eWE=?='],
    ['=?base64?literal?=', '=?base64?PT9iYXNlNjQ/bGl0ZXJhbD89?='],
  ])('decodes %s exactly once before tool lookup', async (name, header) => {
    const result = await post('tools/call', { ...tool, 'Mcp-Name': header }, { ...meta, name });
    // The unknown tool reaches the dispatcher, not the transport-error branch.
    expect(result).toMatchObject({ status: 200, body: { error: { code: -32602 } } });
  });

  it.each([
    ['x', '=?base64?eA?='],        // missing padding
    ['x', '=?base64?eB==?='],      // nonzero pad bits
    ['x', '=?base64?e A==?='],     // ignored whitespace in forgiving decoders
    ['x', '=?base64?77u/eA==?='],  // a leading BOM is part of the value
    ['\uFFFD', '=?base64?/w==?='], // invalid UTF-8
    ['x', '=?BASE64?eA==?='],
    ['é', 'é'],
    ['=?base64?literal?=', '=?base64?literal?='],
  ])('rejects malformed or mismatched mirrors for %s (%s)', async (name, header) => {
    const result = await post('tools/call', { ...tool, 'Mcp-Name': header }, { ...meta, name });
    expect(result).toMatchObject({ status: 400, body: { error: { code: -32020 } } });
  });
});
