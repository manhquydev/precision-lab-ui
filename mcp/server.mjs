#!/usr/bin/env node
import { isMainModule } from '../skills/precision-lab-ui/scripts/is-main-module.mjs';
import { TOOL_DEFINITIONS, callTool } from './tools.mjs';
import {
  McpRpcError,
  RPC_ERRORS,
  listResources,
  readResource,
  listPrompts,
  getPrompt,
} from './resources.mjs';

const SERVER_INFO = {
  name: 'precision-lab-ui',
  title: 'Precision Lab UI',
  version: '6.0.0',
};

const SERVER_INSTRUCTIONS =
  'Precision Lab UI v6.0.0 MCP server (12 tools): recommended workflow: lookup_ui_terminology -> synthesize_design_direction -> compile_dtcg_tokens -> search_pattern_registry -> scaffold_design_system / get_design_tokens -> get_interaction_blueprint -> get_component_recipe -> scaffold_mobile_qa -> audit_ui_code / audit_ux_surface / audit_live_ui.';

function writeResponse(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function writeError(id, code, message, data) {
  const error = data !== undefined ? { code, message, data } : { code, message };
  writeResponse({
    jsonrpc: '2.0',
    id: id ?? null,
    error,
  });
}

export async function handleJsonRpcMessage(msg) {
  if (!msg || typeof msg !== 'object' || Array.isArray(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    throw new McpRpcError(RPC_ERRORS.INVALID_REQUEST, 'Invalid JSON-RPC 2.0 request.');
  }

  const { method, params } = msg;

  switch (method) {
    case 'server/discover':
      return {
        protocolVersion: '2026-07-28',
        serverInfo: SERVER_INFO,
        capabilities: {
          tools: {},
          resources: {},
          prompts: {},
        },
        tools: TOOL_DEFINITIONS,
        resources: listResources(),
        prompts: listPrompts(),
      };

    case 'initialize': {
      const requested = typeof params?.protocolVersion === 'string' ? params.protocolVersion : '2025-11-25';
      const protocolVersion =
        requested === '2026-07-28' || requested === '2025-06-18'
          ? requested
          : '2025-11-25';
      return {
        protocolVersion,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions: SERVER_INSTRUCTIONS,
      };
    }

    case 'notifications/initialized':
      return undefined;

    case 'ping':
      return {};

    case 'tools/list':
      return { tools: TOOL_DEFINITIONS };

    case 'tools/call': {
      const toolName = params?.name;
      if (typeof toolName !== 'string' || !toolName.trim()) {
        throw new McpRpcError(RPC_ERRORS.INVALID_PARAMS, 'Missing required parameter: name');
      }
      const known = TOOL_DEFINITIONS.some((t) => t.name === toolName);
      if (!known) {
        throw new McpRpcError(RPC_ERRORS.INVALID_PARAMS, `Unknown tool: ${toolName}`);
      }
      try {
        return await callTool(toolName, params?.arguments);
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }],
        };
      }
    }

    case 'resources/list':
      return { resources: listResources() };

    case 'resources/read':
      return readResource(params?.uri);

    case 'prompts/list':
      return { prompts: listPrompts() };

    case 'prompts/get':
      return getPrompt(params?.name, params?.arguments);

    default:
      if (method.startsWith('notifications/')) {
        return undefined;
      }
      throw new McpRpcError(RPC_ERRORS.METHOD_NOT_FOUND, `Method not found: ${method}`);
  }
}

export function startStdioServer() {
  process.stdin.setEncoding('utf8');
  let buffer = '';
  let inFlight = Promise.resolve();

  const processLine = async (rawLine) => {
    const line = rawLine.trim();
    if (!line) return;

    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      writeError(null, RPC_ERRORS.PARSE_ERROR, 'Parse error: invalid JSON');
      return;
    }

    const isNotification = msg && typeof msg === 'object' && !Array.isArray(msg) && msg.id === undefined;

    try {
      const result = await handleJsonRpcMessage(msg);
      if (!isNotification && result !== undefined) {
        writeResponse({
          jsonrpc: '2.0',
          id: msg.id,
          result,
        });
      }
    } catch (err) {
      if (isNotification) {
        process.stderr.write(`[mcp-server] notification error: ${err.message}\n`);
        return;
      }
      if (err instanceof McpRpcError) {
        writeError(msg?.id ?? null, err.code, err.message, err.data);
      } else {
        process.stderr.write(`[mcp-server] internal error: ${err?.stack || err}\n`);
        writeError(msg?.id ?? null, RPC_ERRORS.INTERNAL_ERROR, err instanceof Error ? err.message : String(err));
      }
    }
  };

  const enqueueLine = (rawLine) => {
    inFlight = inFlight
      .then(() => processLine(rawLine))
      .catch((err) => {
        process.stderr.write(`[mcp-server] unexpected error: ${err?.stack || err}\n`);
      });
  };

  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    let idx = buffer.indexOf('\n');
    while (idx !== -1) {
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      enqueueLine(line);
      idx = buffer.indexOf('\n');
    }
  });

  process.stdin.on('end', () => {
    if (buffer.trim()) {
      const remaining = buffer;
      buffer = '';
      enqueueLine(remaining);
    }
    // Handlers can finish before stdout flushes. Let Node drain pending writes
    // and exit naturally rather than truncating replies on a slow pipe.
  });

  process.stdin.on('error', (err) => {
    process.stderr.write(`[mcp-server] stdin error: ${err.message}\n`);
    process.exit(1);
  });
}

if (isMainModule(import.meta.url)) {
  startStdioServer();
}
