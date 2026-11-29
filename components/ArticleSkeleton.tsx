export function ArticleSkeleton({ withDate = false }: { withDate?: boolean }) {
  return (
    <div aria-busy className="animate-pulse">
      {withDate && <div className="mt-6 h-4 w-48 rounded bg-brand-50" />}
      <div className={`${withDate ? "mt-3" : "mt-6"} h-10 w-3/4 rounded-lg bg-brand-50`} />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="h-4 rounded bg-brand-50" style={{ width: `${95 - (i % 4) * 10}%` }} />
        ))}
      </div>
    </div>
  );
}
