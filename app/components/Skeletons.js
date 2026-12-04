// Page-shaped placeholders shown by loading.js while a route loads, so the
// layout doesn't jump when the content arrives (after Pitaka). Warm grey blocks
// on white, the same proportions as the real page.

const Block = ({ className = '' }) => <div className={`rounded-xl bg-[#f6f5f2] animate-pulse ${className}`} />;

/** Listing pages: a title block, a filter row and a 2 / 3 / 4-across grid of cards. */
export function ListingSkeleton() {
  return (
    <div className="min-h-screen bg-white" aria-busy="true" aria-label="Loading">
      <div className="mx-auto max-w-[2400px] px-4 sm:px-6 lg:px-10 2xl:px-[4%] pt-8 md:pt-12 pb-16">
        <Block className="h-9 md:h-12 w-56 md:w-80" />
        <div className="mt-6 mb-8 flex gap-2">
          {[0, 1, 2].map((i) => <Block key={i} className="h-10 w-24 rounded-full" />)}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i}>
              <Block className="aspect-[3/4] rounded-2xl" />
              <Block className="mt-3 h-4 w-3/4" />
              <Block className="mt-2 h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Product page: photos on the left (one big photo on phones), the buying panel on the right. */
export function ProductSkeleton() {
  return (
    <div className="min-h-screen bg-white" aria-busy="true" aria-label="Loading">
      <div className="mx-auto max-w-[2400px] lg:grid lg:grid-cols-[55fr_45fr] lg:gap-10 lg:px-10 2xl:px-[4%] lg:pt-8">
        <Block className="aspect-square lg:aspect-[4/5] rounded-none lg:rounded-2xl" />
        <div className="px-4 sm:px-6 lg:px-0 pt-6 lg:pt-4 space-y-4">
          <Block className="h-3 w-40" />
          <Block className="h-8 w-4/5" />
          <Block className="h-4 w-32" />
          <Block className="h-7 w-28" />
          <div className="flex gap-2 pt-2">{[0, 1, 2].map((i) => <Block key={i} className="h-9 w-24 rounded-full" />)}</div>
          <Block className="h-24 w-full" />
          <div className="flex gap-3 pt-2">
            <Block className="h-12 w-32 rounded-full" />
            <Block className="h-12 flex-1 rounded-full" />
          </div>
          <Block className="h-20 w-full" />
        </div>
      </div>
    </div>
  );
}

/** My account pages: a big title and a list of rows. */
export function AccountSkeleton() {
  return (
    <div className="min-h-screen bg-white" aria-busy="true" aria-label="Loading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 pb-16">
        <Block className="h-3 w-28" />
        <Block className="mt-4 h-10 w-64" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 4 }, (_, i) => <Block key={i} className="h-24 w-full" />)}
        </div>
      </div>
    </div>
  );
}
