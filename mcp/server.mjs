#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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
  version: '6.7.0',
};

const SERVER_INSTRUCTIONS =
  'Precision Lab UI v6.7.0 MCP server (13 tools): recommended workflow: scan_project_ui -> lookup_ui_terminology -> synthesize_design_direction -> compile_dtcg_tokens -> search_pattern_registry -> scaffold_design_system / get_design_tokens -> get_interaction_blueprint -> get_component_recipe -> scaffold_mobile_qa -> audit_ui_code / audit_ux_surface / audit_live_ui.';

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

export function parseServerCliArgs(argv = process.argv.slice(2)) {
  return {
    pluginCwd: Array.isArray(argv) && argv.includes('--plugin-cwd'),
  };
}

function parseRootsList(result) {
  const roots = Array.isArray(result?.roots) ? result.roots : [];
  const seen = new Set();
  const parsed = [];
  for (const entry of roots) {
    if (typeof entry?.uri !== 'string' || !entry.uri.startsWith('file://')) continue;
    try {
      const resolved = fileURLToPath(entry.uri);
      if (path.isAbsolute(resolved)) {
        const normalized = path.resolve(resolved);
        if (!seen.has(normalized)) {
          seen.add(normalized);
          parsed.push(normalized);
        }
      }
    } catch {
      // Ignore malformed file:// URI
    }
  }
  return parsed;
}

export async function handleJsonRpcMessage(msg, session = {}) {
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
      if (params?.capabilities?.roots && typeof params.capabilities.roots === 'object') {
        session.clientSupportsRoots = true;
        session.rootsNeeded = true;
      }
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
      if (session.clientSupportsRoots && typeof session.refreshRoots === 'function') {
        session.refreshRoots();
      }
      return undefined;

    case 'notifications/roots/list_changed':
      if (session.clientSupportsRoots) {
        session.rootsNeeded = true;
        if (typeof session.refreshRoots === 'function') {
          session.refreshRoots({ force: true });
        }
      }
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
        if (
          session.clientSupportsRoots &&
          (session.rootsNeeded || session.rootsPromise) &&
          typeof session.ensureRootsLoaded === 'function'
        ) {
          await session.ensureRootsLoaded();
        }
        return await callTool(toolName, params?.arguments, {
          workspaceRoot: session.workspaceRoot ?? null,
          workspaceRoots: session.workspaceRoots ?? null,
          pluginCwd: Boolean(session.pluginCwd),
        });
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

export function startStdioServer(options = {}) {
  const pluginCwd = options.pluginCwd ?? parseServerCliArgs().pluginCwd;
  const rootsTimeoutMs = options.rootsTimeoutMs ?? 1500;
  let nextServerRequestId = 1;
  const pendingServerRequests = new Map();

  const resolveAllPendingRequests = () => {
    for (const [id, pending] of pendingServerRequests.entries()) {
      clearTimeout(pending.timer);
      pending.resolve(null);
      pendingServerRequests.delete(id);
    }
  };

  const sendServerRequest = (method, params) =>
    new Promise((resolve) => {
      const id = `plui-req-${nextServerRequestId++}`;
      const timer = setTimeout(() => {
        if (pendingServerRequests.has(id)) {
          pendingServerRequests.delete(id);
          resolve(null);
        }
      }, rootsTimeoutMs);
      timer.unref?.();
      pendingServerRequests.set(id, { resolve, timer });
      writeResponse({
        jsonrpc: '2.0',
        id,
        method,
        params,
      });
    });

  const session = {
    pluginCwd,
    workspaceRoot: null,
    workspaceRoots: [],
    clientSupportsRoots: false,
    rootsNeeded: false,
    rootsPromise: null,
    refreshRoots({ force = false } = {}) {
      if (!session.clientSupportsRoots) return Promise.resolve(null);
      if (session.rootsPromise && !force) return session.rootsPromise;
      const promise = sendServerRequest('roots/list', {})
        .then((resp) => {
          const parsedRoots = resp && !resp.error ? parseRootsList(resp.result) : [];
          const singleRoot = parsedRoots.length === 1 ? parsedRoots[0] : null;
          if (session.rootsPromise === promise) {
            session.workspaceRoots = parsedRoots;
            session.workspaceRoot = singleRoot;
            session.rootsNeeded = false;
          }
          return singleRoot;
        })
        .catch(() => {
          if (session.rootsPromise === promise) {
            session.workspaceRoots = [];
            session.workspaceRoot = null;
            session.rootsNeeded = false;
          }
          return null;
        })
        .finally(() => {
          if (session.rootsPromise === promise) {
            session.rootsPromise = null;
          }
        });
      session.rootsPromise = promise;
      return promise;
    },
    async ensureRootsLoaded() {
      if (!session.clientSupportsRoots) return null;
      if (session.rootsPromise) {
        return session.rootsPromise;
      }
      if (session.rootsNeeded) {
        return session.refreshRoots();
      }
      return session.workspaceRoot;
    },
  };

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
      const result = await handleJsonRpcMessage(msg, session);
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

  const dispatchIncomingLine = (rawLine) => {
    const trimmed = rawLine.trim();
    if (trimmed) {
      try {
        const msg = JSON.parse(trimmed);
        if (
          msg &&
          typeof msg === 'object' &&
          !Array.isArray(msg) &&
          msg.method === undefined &&
          msg.id !== undefined &&
          pendingServerRequests.has(msg.id)
        ) {
          const pending = pendingServerRequests.get(msg.id);
          pendingServerRequests.delete(msg.id);
          clearTimeout(pending.timer);
          pending.resolve(msg);
          return;
        }
      } catch {
        // Let processLine emit JSON-RPC parse error for malformed lines.
      }
    }
    enqueueLine(rawLine);
  };

  process.stdin.on('data', (chunk) => {
    buffer += chunk;
    let idx = buffer.indexOf('\n');
    while (idx !== -1) {
      const line = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 1);
      dispatchIncomingLine(line);
      idx = buffer.indexOf('\n');
    }
  });

  process.stdin.on('end', () => {
    if (buffer.trim()) {
      const remaining = buffer;
      buffer = '';
      dispatchIncomingLine(remaining);
    }
    resolveAllPendingRequests();
    // Handlers can finish before stdout flushes. Let Node drain pending writes
    // and exit naturally rather than truncating replies on a slow pipe.
  });

  process.stdin.on('error', (err) => {
    resolveAllPendingRequests();
    process.stderr.write(`[mcp-server] stdin error: ${err.message}\n`);
    process.exit(1);
  });
}

if (isMainModule(import.meta.url)) {
  startStdioServer();
}
