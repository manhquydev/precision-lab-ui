import { createFileRoute } from '@tanstack/react-router';
import { GlossaryExplorer } from '@/components/glossary/GlossaryExplorer';

export const Route = createFileRoute('/glossary')({
  component: GlossaryPage,
});

function GlossaryPage() {
  return <GlossaryExplorer />;
}
