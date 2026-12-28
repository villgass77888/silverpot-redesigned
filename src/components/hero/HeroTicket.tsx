/**
 * The SCROLL ticket at the centre of the landing. A real button: HeroDirector plays the story
 * when it is pressed, and any wheel, touch, key or pointer input from the visitor takes over.
 * Story mode only (the static label has nothing to play).
 */
export function HeroTicket({ label, aria, stub }: { label: string; aria: string; stub: string }) {
  return (
    <button type="button" data-hero-play aria-label={aria} className="hs-ticket">
      <span aria-hidden className="tix tix-blue hs-ticket-slab" />
      <span className="tix tix-red hs-ticket-face">
        <span className="hs-ticket-main">
          <span className="hs-ticket-word">{label}</span>
        </span>
        <span className="hs-ticket-stub">
          <span className="hs-ticket-admit">{stub}</span>
          <svg viewBox="0 0 12 20" aria-hidden focusable="false" className="hs-ticket-arrow">
            <path d="M6 1v17M1.5 13.5 6 18l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    </button>
  );
}
