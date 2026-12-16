import { createFileRoute } from '@tanstack/react-router';
import { TokensWorkbench } from '@/components/tokens/TokensWorkbench';

export const Route = createFileRoute('/tokens')({
  component: TokensPage,
});

function TokensPage() {
  return <TokensWorkbench />;
}
