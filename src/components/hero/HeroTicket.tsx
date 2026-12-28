/**
 * The SCROLL ticket of the opening frame. A real button: HeroDirector plays the story when it is
 * pressed, and any wheel, touch, key or pointer input from the visitor takes over.
 * Story mode only (the static poster has nothing to play).
 */
export function HeroTicket({ label, aria }: { label: string; aria: string }) {
  return (
    <button type="button" data-hero-play aria-label={aria} className="tix tix-blue tix-press hs-ticket">
      <span className="hs-ticket-word">{label}</span>
      <svg viewBox="0 0 12 20" aria-hidden focusable="false" className="hs-ticket-arrow">
        <path d="M6 1v17M1.5 13.5 6 18l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
