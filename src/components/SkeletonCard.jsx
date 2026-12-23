export default function SkeletonCard({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-hidden animate-pulse"
        >
          <div className="aspect-[16/10] bg-white/5" />
          <div className="p-5 space-y-4">
            <div className="flex justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="h-4 w-3/4 rounded bg-white/10" />
                <div className="h-3 w-1/3 rounded bg-white/5" />
              </div>
              <div className="h-6 w-20 rounded bg-[#00C853]/15" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="h-3 rounded bg-white/5" />
              <div className="h-3 rounded bg-white/5" />
              <div className="h-3 rounded bg-white/5" />
            </div>
            <div className="h-10 w-full rounded-xl bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
