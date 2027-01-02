export function BannerSkeleton() {
  return (
    <section className="w-full bg-[#F4F6F1]">
      <div className="w-full aspect-[4/5] max-h-[calc(100svh-17rem)] md:max-h-none md:aspect-[16/7] lg:aspect-[21/8] md:min-h-[340px] lg:min-h-[480px] xl:min-h-[540px] bg-zinc-200 border-b border-zinc-200 animate-pulse" />
    </section>
  );
}

export function CategorySkeleton() {
  return (
    <section className="w-full bg-[#F4F6F1] border-b border-[#DDE4D6] px-3 sm:px-6 lg:px-10 py-6 sm:py-8">
      <div className="flex flex-col items-center mb-5 sm:mb-7">
        <div className="h-7 w-48 bg-zinc-200 rounded animate-pulse" />
        <div className="h-1.5 w-16 bg-zinc-200 rounded-full mt-2" />
      </div>
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5 lg:gap-6 justify-items-center">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="flex flex-col items-center gap-2 sm:gap-2.5 w-full">
            <div className="w-full max-w-[118px] sm:max-w-[175px] lg:max-w-[210px] aspect-square rounded-full bg-[#DCE4D5] animate-pulse" />
            <div className="h-3.5 w-16 sm:w-24 bg-zinc-200 rounded animate-pulse" />
            <div className="h-2.5 w-12 bg-zinc-100 rounded animate-pulse" />
          </div>
        ))}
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
