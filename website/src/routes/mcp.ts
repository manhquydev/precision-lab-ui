import { createFileRoute } from '@tanstack/react-router';
import {
  RPC_ERRORS,
  getEdgeDiscoveryMetadata,
  handleEdgeMcpMessage,
} from '@/server/edge-mcp';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, MCP-Protocol-Version',
  'Access-Control-Expose-Headers': 'MCP-Protocol-Version',
};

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

        return new Response(JSON.stringify(rpcResponse), {
          status: 200,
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
