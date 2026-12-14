import { createFileRoute } from '@tanstack/react-router';
import {
  RPC_ERRORS,
  getEdgeDiscoveryMetadata,
  handleEdgeMcpMessage,
} from '@/server/edge-mcp';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, MCP-Protocol-Version, Mcp-Method, Mcp-Name',
  'Access-Control-Expose-Headers': 'MCP-Protocol-Version',
};

const VERSION_METADATA = 'io.modelcontextprotocol/protocolVersion';

function record(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function matchesMcpName(header: string | null, expected: unknown): boolean {
  if (!header || typeof expected !== 'string' || !expected) return false;
  const prefix = '=?base64?';
  if (!header.startsWith(prefix) || !header.endsWith('?=')) {
    return !/[^\t\x20-\x7e]/.test(header) && header === expected;
  }
  try {
    const encoded = header.slice(prefix.length, -2);
    const raw = atob(encoded);
    // atob alone permits noncanonical padding and whitespace.
    if (btoa(raw) !== encoded) return false;
    const bytes = Uint8Array.from(raw, (char) => char.charCodeAt(0));
    const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
    return decoder.decode(bytes) === expected;
  } catch {
    return false;
  }
}

function validateRequestHeaders(request: Request, payload: unknown): {
  modern: boolean;
  error?: Response;
} {
  const message = record(payload);
  const header = request.headers.get('MCP-Protocol-Version');
  const params = record(message?.params);
  const metadata = record(params?._meta);
  const bodyVersion = metadata?.[VERSION_METADATA];
  const versions = getEdgeDiscoveryMetadata().supportedProtocolVersions;
  const modernVersion = versions[0];
  const legacyVersions = versions.slice(1);
  const id = typeof message?.id === 'string' || Number.isInteger(message?.id) ? message?.id : null;
  // Only a legacy initialize request negotiates its revision before the header exists.
  // This endpoint does not advertise the headerless 2025-03-26 transport.
  const bootstrap = header === null && message?.method === 'initialize' && id !== null
    && legacyVersions.some(version => version === params?.protocolVersion);
  const modern = bodyVersion !== undefined || (!bootstrap && !legacyVersions.includes(header ?? ''));
  const reject = (code: number, message: string, data?: Record<string, unknown>) => ({
    modern,
    error: new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message, data } }), {
      status: 400,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'MCP-Protocol-Version': modern ? modernVersion : header ?? modernVersion,
      },
    }),
  });
  // Every advertised HTTP revision requires a single message. Never pass a
  // batch to the shared dispatcher or mistake a malformed envelope for legacy.
  if (message?.jsonrpc !== '2.0' || typeof message.method !== 'string'
    || (message.id !== undefined && id === null)
    || (message.params !== undefined && !params)
    || 'result' in message || 'error' in message) {
    return reject(RPC_ERRORS.INVALID_REQUEST, 'Expected a single JSON-RPC request or notification');
  }
  if (!modern) return { modern };
  if (!header || bodyVersion !== header) {
    return reject(-32020, 'Protocol version header does not match request metadata');
  }
  if (header !== modernVersion) {
    return reject(-32022, 'Unsupported protocol version', { supported: versions, requested: header });
  }
  const method = request.headers.get('Mcp-Method');
  if (!method || method !== message.method || /[^\t\x20-\x7e]/.test(method)) {
    return reject(-32020, 'Missing, malformed or mismatched Mcp-Method header');
  }
  if (method === 'tools/call' || method === 'resources/read' || method === 'prompts/get') {
    const expected = method === 'resources/read' ? params?.uri : params?.name;
    if (!matchesMcpName(request.headers.get('Mcp-Name'), expected)) {
      return reject(-32020, 'Missing, malformed or mismatched Mcp-Name header');
    }
  }
  return { modern };
}

function resolveProtocolHeader(request: Request, rpcResponse: unknown): string {
  if (
    rpcResponse &&
    typeof rpcResponse === 'object' &&
    !Array.isArray(rpcResponse) &&
    'result' in rpcResponse &&
    rpcResponse.result &&
    typeof rpcResponse.result === 'object' &&
    'protocolVersion' in rpcResponse.result &&
    typeof rpcResponse.result.protocolVersion === 'string'
  ) {
    return rpcResponse.result.protocolVersion;
  }
  return request.headers.get('MCP-Protocol-Version') || '2025-11-25';
}

export const Route = createFileRoute('/mcp')({
  server: {
    handlers: {
      OPTIONS: async () => {
        return new Response(null, {
          status: 204,
          headers: CORS_HEADERS,
        });
      },
      GET: async () => {
        return new Response(JSON.stringify(getEdgeDiscoveryMetadata(), null, 2), {
          status: 200,
          headers: {
            ...CORS_HEADERS,
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'public, max-age=300',
            'MCP-Protocol-Version': '2026-07-28',
          },
        });
      },
      POST: async ({ request }) => {
        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return new Response(
            JSON.stringify({
              jsonrpc: '2.0',
              id: null,
              error: { code: RPC_ERRORS.PARSE_ERROR, message: 'Parse error: invalid JSON' },
            }),
            {
              status: 400,
              headers: {
                ...CORS_HEADERS,
                'Content-Type': 'application/json; charset=utf-8',
                'MCP-Protocol-Version': request.headers.get('MCP-Protocol-Version') || '2025-11-25',
              },
            }
          );
        }

        const negotiation = validateRequestHeaders(request, payload);
        if (negotiation.error) return negotiation.error;

        const rpcResponse = await handleEdgeMcpMessage(payload);
        const protocolHeader = resolveProtocolHeader(request, rpcResponse);

        if (rpcResponse === undefined) {
          return new Response(null, {
            status: 202,
            headers: {
              ...CORS_HEADERS,
              'MCP-Protocol-Version': protocolHeader,
            },
          });
        }

        const errorCode = record(record(rpcResponse)?.error)?.code;
        return new Response(JSON.stringify(rpcResponse), {
          status: negotiation.modern && errorCode === RPC_ERRORS.METHOD_NOT_FOUND ? 404 : 200,
          headers: {
            ...CORS_HEADERS,
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            'MCP-Protocol-Version': protocolHeader,
          },
        });
      },
    },
  },
});
