/**
 * Precision Lab Recipe: Adaptive Bento Grid
 * Includes: AdaptiveBentoGrid, BentoFeatureTile
 * Framework-port notes:
 * - Asymmetric 2x2, 2x1, and 1x1 grid spans collapse cleanly to 1 column on
 *   375px mobile viewports with zero horizontal overflow.
 * - Driven purely by semantic CSS variables so all 6 aesthetic archetypes
 *   (swiss-editorial, neo-brutalist, warm-organic, spatial-bento,
 *   high-craft-monochrome, kinetic-typographic) adapt without code edits.
 */
'use client';

import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

export type BentoSpan = '2x2' | '2x1' | '1x1';

export interface BentoTileData {
  id: string;
  span: BentoSpan;
  eyebrow: string;
  title: string;
  description: string;
  metric?: string;
  accent?: boolean;
  href?: string;
  footer?: ReactNode;
}

const SPAN_CLASSES: Record<BentoSpan, string> = {
  '2x2': 'md:col-span-2 md:row-span-2',
  '2x1': 'md:col-span-2 md:row-span-1',
  '1x1': 'md:col-span-1 md:row-span-1',
};

export function BentoFeatureTile({ tile }: { tile: BentoTileData }) {
  const isAccent = Boolean(tile.accent);

  const surfaceStyle = isAccent
    ? {
        backgroundImage:
          'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))',
        color: 'var(--on-brand-gradient)',
      }
    : undefined;

  const containerClass = isAccent
    ? 'border-transparent'
    : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-primary)]';

  const mutedClass = isAccent
    ? 'opacity-85'
    : 'text-[var(--text-muted)]';

  const content = (
    <div className="flex h-full min-w-0 flex-col justify-between gap-4">
      <div className="min-w-0">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className={`truncate font-mono text-[11px] uppercase tracking-wider ${mutedClass}`}>
            {tile.eyebrow}
          </span>
          {tile.href ? (
            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.8} />
          ) : null}
        </div>
        <h3 className="text-lg font-semibold tracking-tight [text-wrap:balance]">
          {tile.title}
        </h3>
        <p className={`mt-2 text-sm leading-relaxed [text-wrap:pretty] ${mutedClass}`}>
          {tile.description}
        </p>
      </div>

      {tile.metric || tile.footer ? (
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
          {tile.metric ? (
            <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums">
              {tile.metric}
            </span>
          ) : null}
          {tile.footer}
        </div>
      ) : null}
    </div>
  );

  if (tile.href) {
    return (
      <a
        href={tile.href}
        style={surfaceStyle}
        className={`group block min-h-[44px] min-w-0 touch-manipulation rounded-xl border p-5 transition-transform duration-150 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${SPAN_CLASSES[tile.span]} ${containerClass}`}
      >
        {content}
      </a>
    );
  }

  return (
    <section
      style={surfaceStyle}
      className={`min-w-0 rounded-xl border p-5 ${SPAN_CLASSES[tile.span]} ${containerClass}`}
    >
      {content}
    </section>
  );
}

export function AdaptiveBentoGrid({
  tiles,
  className = '',
}: {
  tiles: BentoTileData[];
  className?: string;
}) {
  return (
    <div
      className={`grid w-full min-w-0 grid-cols-1 gap-4 md:grid-cols-4 md:auto-rows-[minmax(160px,auto)] ${className}`}
    >
      {tiles.map((tile) => (
        <BentoFeatureTile key={tile.id} tile={tile} />
      ))}
    </div>
  );
}
