import { createFileRoute } from '@tanstack/react-router';
import { GlossaryExplorer } from '@/components/glossary/GlossaryExplorer';

export const Route = createFileRoute('/glossary')({
  head: () => ({
    meta: [
      { title: 'UI Terminology Glossary — Precision Lab UI' },
      { property: 'og:title', content: 'UI Terminology Glossary — Precision Lab UI' },
    ],
  }),
  component: GlossaryPage,
});

function GlossaryPage() {
  return <GlossaryExplorer />;
}
