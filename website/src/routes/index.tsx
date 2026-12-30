import { createFileRoute } from '@tanstack/react-router';
import { CreativeDirectionPlayground } from '@/components/home/CreativeDirectionPlayground';
import { GuardrailsSection } from '@/components/home/GuardrailsSection';
import { McpReferenceSection } from '@/components/home/McpReferenceSection';
import { MonographHero } from '@/components/home/MonographHero';
import { ParallaxShowcaseSection } from '@/components/home/ParallaxShowcaseSection';
import { QuickStartSection } from '@/components/home/QuickStartSection';
import { RecipesPreviewSection } from '@/components/home/RecipesPreviewSection';
import { VietnameseErgonomicsSection } from '@/components/home/VietnameseErgonomicsSection';

export const Route = createFileRoute('/')({
  component: EditorialHomePage,
});

function EditorialHomePage() {
  return (
    <div className="space-y-16 pb-8">
      <MonographHero />
      <ParallaxShowcaseSection />
      <CreativeDirectionPlayground />
      <RecipesPreviewSection />
      <GuardrailsSection />
      <QuickStartSection />
      <McpReferenceSection />
      <VietnameseErgonomicsSection />
    </div>
  );
}
