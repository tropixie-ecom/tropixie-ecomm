export function BannerSkeleton() {
  return (
    <section className="w-full pt-2.5 sm:pt-3.5 bg-[#FAF8F4]">
      <div className="w-full aspect-[16/10] sm:aspect-[16/7] lg:aspect-[21/8] min-h-[220px] sm:min-h-[340px] lg:min-h-[480px] xl:min-h-[540px] bg-zinc-200 border-b border-zinc-200 animate-pulse" />
    </section>
  );
}

export function CategorySkeleton() {
  return (
    <section className="w-full bg-[#FAF8F4] border-b border-[#EBE5DC] py-6 sm:py-8">
      <div className="flex flex-col items-center mb-5 sm:mb-7 px-4">
        <div className="h-7 w-48 bg-zinc-200 rounded animate-pulse" />
        <div className="h-1.5 w-16 bg-zinc-200 rounded-full mt-2" />
      </div>
      <div className="w-full overflow-hidden px-3 sm:px-5 lg:px-8 pt-1 pb-2">
        <div className="flex flex-nowrap items-start gap-3 sm:gap-4 w-full">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="flex flex-col items-center gap-2.5 w-[126px] sm:w-[calc((100%-3rem-1px)/4)] lg:w-[calc((100%-5rem-1px)/6)] min-w-[126px] sm:min-w-[148px] lg:min-w-[165px] lg:max-w-[220px] shrink-0 first:ml-auto last:mr-auto"
            >
              <div className="w-full aspect-square rounded-full bg-amber-100/80 animate-pulse" />
              <div className="h-4 w-24 bg-zinc-200 rounded animate-pulse" />
              <div className="h-3 w-14 bg-zinc-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-lg border border-zinc-200 overflow-hidden flex flex-col"
        >
          <div className="aspect-square bg-zinc-200 animate-pulse" />
          <div className="p-2.5 sm:p-3 space-y-2">
            <div className="h-2.5 w-1/3 bg-zinc-200 rounded animate-pulse" />
            <div className="h-3.5 w-4/5 bg-zinc-200 rounded animate-pulse" />
            <div className="h-3 w-2/3 bg-zinc-100 rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-zinc-200 rounded animate-pulse" />
            <div className="h-9 w-full bg-zinc-200 rounded-md animate-pulse mt-1" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="bg-white border border-zinc-200 rounded-2xl p-3 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
      <div className="space-y-3">
        <div className="aspect-square bg-zinc-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="aspect-square bg-zinc-200 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>

      <div className="space-y-4 py-2">
        <div className="h-4 w-1/3 bg-zinc-200 rounded animate-pulse" />
        <div className="h-7 w-4/5 bg-zinc-200 rounded animate-pulse" />
        <div className="h-8 w-1/3 bg-zinc-200 rounded animate-pulse" />
        <div className="h-10 w-full bg-zinc-100 rounded-xl animate-pulse" />
        <div className="space-y-2 pt-2">
          <div className="h-3 w-full bg-zinc-200 rounded animate-pulse" />
          <div className="h-3 w-5/6 bg-zinc-200 rounded animate-pulse" />
          <div className="h-3 w-2/3 bg-zinc-200 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-2 gap-3 pt-4">
          <div className="h-12 bg-zinc-200 rounded-xl animate-pulse" />
          <div className="h-12 bg-zinc-200 rounded-xl animate-pulse" />
        </div>
      </div>
    </div>
  );
}
