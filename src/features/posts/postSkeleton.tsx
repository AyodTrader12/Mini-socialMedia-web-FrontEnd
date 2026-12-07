export function PostSkeleton() {
  return (
    <div className="animate-pulse space-y-3 rounded-2xl border bg-card p-4" aria-hidden>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-muted" />
        <div className="space-y-2">
          <div className="h-3 w-32 rounded bg-muted" />
          <div className="h-3 w-20 rounded bg-muted" />
        </div>
      </div>
      <div className="h-3 w-3/4 rounded bg-muted" />
      <div className="aspect-[4/3] rounded-xl bg-muted" />
    </div>
  );
}