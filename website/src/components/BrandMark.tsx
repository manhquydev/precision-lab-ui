export type BrandMarkSize = 'sm' | 'md' | 'lg';

interface BrandMarkProps {
  size?: BrandMarkSize;
  className?: string;
}

const SIZE_CLASSES: Record<BrandMarkSize, string> = {
  sm: 'h-7 w-7 rounded-md',
  md: 'h-9 w-9 rounded-lg',
  lg: 'h-12 w-12 rounded-xl',
};

export function BrandMark({ size = 'md', className }: BrandMarkProps) {
  const classes = [
    'inline-flex shrink-0 items-center justify-center overflow-hidden border border-[var(--border-hairline)] bg-[#09090B]',
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes}>
      <img
        src="/logo.png"
        alt="Precision Lab UI"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </span>
  );
}
