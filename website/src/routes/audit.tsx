import { createFileRoute } from '@tanstack/react-router';
import { AuditSandbox } from '@/components/audit/AuditSandbox';

export const Route = createFileRoute('/audit')({
  head: () => ({
    meta: [
      { title: 'Static UI Audit Sandbox — Precision Lab UI' },
      { property: 'og:title', content: 'Static UI Audit Sandbox — Precision Lab UI' },
    ],
  }),
  component: AuditPage,
});

function AuditPage() {
  return <AuditSandbox />;
}
