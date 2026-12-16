import { createFileRoute } from '@tanstack/react-router';
import { TokensWorkbench } from '@/components/tokens/TokensWorkbench';

export const Route = createFileRoute('/tokens')({
  head: () => ({
    meta: [
      { title: 'Token & Polarity Workbench — Precision Lab UI' },
      {
        name: 'description',
        content:
          'Synthesize dual-polarity or single-theme OKLCH palettes, compile W3C DTCG 2025.10 tokens, and diff contrast regressions.',
      },
      { property: 'og:title', content: 'Token & Polarity Workbench — Precision Lab UI' },
      {
        property: 'og:description',
        content:
          'Synthesize dual-polarity or single-theme OKLCH palettes, compile W3C DTCG 2025.10 tokens, and diff contrast regressions.',
      },
    ],
  }),
  component: TokensPage,
});

function TokensPage() {
  return <TokensWorkbench />;
}
