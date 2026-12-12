import { createFileRoute } from '@tanstack/react-router';
import { SKILL_VERSION } from '@/generated/meta';

export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: async () => {
        return new Response(
          JSON.stringify({
            status: 'ok',
            service: 'precision-lab-ui',
            version: SKILL_VERSION,
            protocol: 'MCP 2026-07-28',
            runtime: 'cloudflare-workers',
            timestamp: new Date().toISOString(),
          }),
          {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          }
        );
      },
    },
  },
});
