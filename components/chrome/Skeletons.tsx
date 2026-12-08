/**
 * Placeholder screens for route loading.tsx files. Shop, product and
 * collection pages are rendered on demand (they ask WooCommerce for live
 * prices and stock), which can take a second or two on a phone network.
 * Without a loading state the old page just sits there after a tap, which
 * reads as "the app is slow / my tap didn't work". Next.js shows these
 * instantly (and prefetches them for links on screen), so a tap always
 * answers at once and the content drops into the same shapes.
 */

const Block = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-[10px] bg-[#e7e2d9] ${className}`} />
);

export function ProductGridSkeleton({ withIntro = true }: { withIntro?: boolean }) {
  return (
    <main className="bg-[#f4f2ee] pb-10 pt-5 md:py-14" aria-busy="true" aria-label="Loading paintings">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12">
        {withIntro ? (
          <div className="mb-5 space-y-3 md:mb-10">
            <Block className="h-8 w-4/5 md:h-12 md:w-1/2" />
            <Block className="h-4 w-full md:w-2/3" />
            <Block className="h-4 w-3/5 md:hidden" />
          </div>
        ) : null}
        <div className="mb-5 flex gap-2 lg:hidden">
          <Block className="h-9 w-24 rounded-full" />
          <Block className="h-9 w-36 rounded-full" />
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index}>
              <Block className="aspect-[4/5] w-full rounded-[12px] sm:aspect-square" />
              <Block className="mt-3 h-3 w-1/3" />
              <Block className="mt-2 h-4 w-4/5" />
              <Block className="mt-2 h-4 w-2/5" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export function ProductDetailSkeleton() {
  return (
    <main className="bg-[#f4f2ee] pb-10" aria-busy="true" aria-label="Loading painting">
      <div className="mx-auto grid max-w-[1440px] gap-6 sm:px-6 sm:pt-6 md:px-12 md:pt-10 lg:grid-cols-[500px_minmax(0,1fr)] lg:gap-x-[60px] lg:px-24">
        <div className="animate-pulse bg-[#e7e2d9] aspect-[4/5] w-full sm:rounded-[12px] lg:aspect-square" />
        <div className="space-y-4 px-4 sm:px-0">
          <Block className="h-4 w-1/3" />
          <Block className="h-8 w-4/5" />
          <Block className="h-7 w-2/5" />
          <div className="flex gap-2 pt-2">
            <Block className="h-10 w-20" />
            <Block className="h-10 w-20" />
            <Block className="h-10 w-20" />
          </div>
          <Block className="h-12 w-full" />
          <Block className="h-12 w-full" />
          <Block className="h-24 w-full" />
        </div>
      </div>
    </main>
  );
}
