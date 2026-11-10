import { LogoStar } from '@/components/brand/Logo';

/**
 * Route loading: a flat header and a shelf of blank product cards, with the logo star
 * spinning on a sticker that only appears after 300ms.
 */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading</span>
      <span
        aria-hidden
        className="fixed top-[calc(var(--header-h)+48px)] left-1/2 z-[55] grid size-16 -translate-x-1/2 place-items-center rounded-full border-[3px] border-ink bg-red text-yellow opacity-0"
        style={{ animation: 'sp-fade-in 120ms steps(2) 300ms both' }}
      >
        <LogoStar className="size-8" spin />
      </span>
      <div className="h-[340px] bg-yellow md:h-[400px]" />
      <div className="bg-cream">
        <div className="shell cat-grid py-12">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="pc-wrap">
              <div className="pc pc--containers pc-ghost" style={{ ['--i' as string]: i }}>
                <div className="pc-photo" />
                <div className="pc-box">
                  <div className="h-12" />
                  <div className="h-10 border-t-2 border-ink bg-white" />
                  <div className="h-10 border-t-2 border-ink bg-blue" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
