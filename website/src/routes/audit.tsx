import { createFileRoute } from '@tanstack/react-router';
import { AuditSandbox } from '@/components/audit/AuditSandbox';

export const Route = createFileRoute('/audit')({
  component: AuditPage,
});

function AuditPage() {
  return <AuditSandbox />;
}
