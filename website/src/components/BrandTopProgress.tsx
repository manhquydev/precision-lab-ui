import { useRouterState } from '@tanstack/react-router';

export function BrandTopProgress() {
  const isPending = useRouterState({
    select: (state) => state.status === 'pending',
  });

  if (!isPending) return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      aria-busy="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-transparent"
    >
      <div className="brand-gradient-surface pl-progress-indeterminate h-full w-1/3" />
    </div>
  );
}
