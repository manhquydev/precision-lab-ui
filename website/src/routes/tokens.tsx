import { createFileRoute } from '@tanstack/react-router';
import { TokensWorkbench } from '@/components/tokens/TokensWorkbench';

type WorkbenchTab = 'brief' | 'studio' | 'compiler' | 'diff';
type BriefScope = 'brownfield' | 'greenfield';

const VALID_TABS = new Set<WorkbenchTab>(['brief', 'studio', 'compiler', 'diff']);
const VALID_SCOPES = new Set<BriefScope>(['brownfield', 'greenfield']);

export const Route = createFileRoute('/tokens')({
  validateSearch: (search: Record<string, unknown>): { tab?: WorkbenchTab; scope?: BriefScope } => ({
    tab:
      typeof search.tab === 'string' && VALID_TABS.has(search.tab as WorkbenchTab)
        ? (search.tab as WorkbenchTab)
        : undefined,
    scope:
      typeof search.scope === 'string' && VALID_SCOPES.has(search.scope as BriefScope)
        ? (search.scope as BriefScope)
        : undefined,
  }),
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
  const search = Route.useSearch();
  return <TokensWorkbench initialTab={search.tab} initialScope={search.scope} />;
}
