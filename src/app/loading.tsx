export default function Loading() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header skeleton */}
      <div className="h-16 border-b border-border/50">
        <div className="container mx-auto px-4 h-full flex items-center justify-between">
          <div className="h-6 w-32 rounded-md bg-muted animate-pulse" />
          <div className="hidden md:flex gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-4 w-16 rounded bg-muted animate-pulse" />
            ))}
          </div>
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="container mx-auto px-4 py-20 flex flex-col items-center gap-8">
        <div className="w-40 h-40 rounded-full bg-muted animate-pulse" />
        <div className="space-y-4 flex flex-col items-center">
          <div className="h-10 w-72 rounded-lg bg-muted animate-pulse" />
          <div className="h-6 w-48 rounded bg-muted animate-pulse" />
          <div className="h-4 w-96 max-w-full rounded bg-muted animate-pulse" />
        </div>
        <div className="flex gap-4">
          <div className="h-11 w-36 rounded-md bg-muted animate-pulse" />
          <div className="h-11 w-36 rounded-md bg-muted animate-pulse" />
        </div>
      </div>

      {/* Content skeleton */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-xl border border-border/50 p-6 space-y-4">
              <div className="h-6 w-3/4 rounded bg-muted animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 w-full rounded bg-muted animate-pulse" />
                <div className="h-4 w-5/6 rounded bg-muted animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
