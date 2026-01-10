export function BudgetHeaderSkeleton() {
  return (
    <div className="flex items-end justify-between">
      <div className="space-y-1">
        <div className="h-10 w-32 animate-pulse rounded-lg bg-cream-100" style={{ viewTransitionName: "section-title" }} />
        <div className="h-5 w-64 animate-pulse rounded-lg bg-cream-100" style={{ viewTransitionName: "section-subtitle" }} />
      </div>
      <div className="h-10 w-40 animate-pulse rounded-2xl bg-cream-100" style={{ viewTransitionName: "section-action" }} />
    </div>
  );
}

export function BudgetListSkeleton() {
  return (
    <div className="flex flex-col gap-4" style={{ viewTransitionName: "budget-list-container" }}>
      <div className="flex items-center gap-2 pb-2" style={{ viewTransitionName: "budget-filter-bar" }}>
        <div className="h-8 w-32 animate-pulse rounded-2xl bg-cream-100" />
      </div>
      <div className="rounded-2xl border border-[#E5DFD1] bg-cream-50 p-8" style={{ viewTransitionName: "budget-table" }}>
        <div className="flex items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
        </div>
      </div>
    </div>
  );
}
