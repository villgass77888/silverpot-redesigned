# Silverpot Pop: the design bible

> **v2 (Dec 2026) overrides anything below that conflicts.** The lead's feedback on v1: too big, too crowded, shapes felt cheap and random, separators looked broken, the brush font paired badly.
>
> **Mood v2: retro packaging label, not sticker bomb.** Study `references/v2/` (Tyler poster, lip-balm labels, Yellowbird hot-sauce label, the lead's foil banner) next to the lead's own layouts `references/ (2).png (4).png (5).png (3).png`. What they share: generous margins, a strict grid, thin ruled boxes and dividers, small uppercase labels, vertical side text, one big confident headline per block, flat solid colour fields, few elements, every element aligned to something.
>
> - **Type:** Bricolage Grotesque only (800 headings, 400–600 text), Rammetto One only for year/number tabs. The brush marker only in the size finder ("size", "packing?"). Gochi hand notes: at most one tiny note per section, or none. Headline sizes are modest (type-display, type-h2); never full-bleed giant type except the hero headline.
> - **Colour:** primaries red #E01414, blue #1414F0, yellow #FFE93B; tints at ~12% for calm fields (cream #FFFBE2, sky #E5E5FD, pink #FDE6E6, mint #FFF6C4); orange #FF6A1F is the single accent that interrupts a rhythm. Solid fields only: no sunrays, halftone, dots, checker, gradients.
> - **Shapes:** few and classic. Rounded rectangle cards with a 3px ink keyline and a flat offset slab (reference (5)); the smooth postage-stamp edge of reference (3) (large soft scallops, no ink outline); ovals and tickets for small labels; zigzag, double wave and scallop as section edges, drawn crisply and repeated evenly. No starbursts except one per page where it earns it; no random stars, planets, splats. Tilt 0° by default, ±2° max for a single sticker.
> - **Separators:** an edge must be continuous, even and pixel-clean at every width (no broken joins, no hairlines, no half waves at the ends). One edge style per section boundary, keyed to the two colours it joins.
> - **Spacing:** sections breathe: 96–160px vertical padding on desktop, 64–96px on mobile; content max ~1200px; text columns ≤ 60ch; consistent 8px rhythm.
> - **Product naming:** people can't tell 8325 from 8342. Lead with a plain descriptive name (shape, compartments, use, relative size where the data supports it, e.g. "Everyday rectangle", "2-compartment meal tray", "Broast box", "Oval platter, large"); the model code becomes a small secondary label ("Model 8325"). Never invent capacities or dimensions.
> - **Coordination:** builders read and append to `docs/POP_BOARD.md` (who owns what, shared changes, requests). Don't edit files another builder owns; post a request on the board instead.


The direction is **colour-pop, retro, moody, funky, hand-made**. Posters, tickets, stamps, diner stickers, naive ink drawings.
The references are in `references/` (view them before building): `(1)..(4).jpeg` are the design lead's sketches with handwritten
notes, `(2).png (3).png (4).png (5).png` are the design lead's own layouts (follow these closely), and
`reference design style (1..3).jpg` set the mood of the drawings. **The sketches and layouts win over anything older in docs/.**

> **Home, Dec 28 2026 (overrides v2 on the home page only).** Eight sections: poster and story, shelf, size finder, stamps, recycling, factory tags, FAQ, order slip.
>
> - **Hero (Dec 29, third pass):** the page opens on the story, not the poster. Red field, "We can seal anything.", a burger hanging in parts with the other foods round it. The scroll drives the rest, both ways: the burger stacks while the foods fly a lap round it, all five drop into the tray at once, lid, SEALED, and a yellow flower that opens from behind the box and becomes the poster. The box is one object from start to end: model 8325's own product photo (`hero/pot-open`, `pot-front`), with a printed lid drawn over it from the logo file (`pot-lid`, `pot-sealed`). Timing lives in `components/hero/score.ts`. No JS or reduced motion: the poster alone, box closed.
- **Lettering:** one word per section in the brandbook's lettering: Shrikhand (`--font-crazy`) for the word, Gasoek One (`--font-poster`) for the hero and the shelf headline. Both are OFL. Arabic uses Lalezar for both. Everything else stays Bricolage.
> - **People:** the stamp people (`pop/seg`) are the only characters on home, apart from the runner by the order slip. No Aloom.
> - **Stamps (Dec 29):** every title is two lines of exactly the same length, set like old poster lettering (`scripts/segment-titles.py` fits the sizes; rerun it when a label changes). No number, no rule. Captions break in two lines. A flat ink slab sits behind each stamp.
> - **Products:** real cut-out photos, big, on flat yellow, red, blue or orange. `pop/tray/veg` and `chicken` are the real 8389 and 83166 photos with food from the brand kit's kitchen scenes placed inside; the trays themselves are not redrawn.
> - **Edges:** the zigzag only. "1997" appears once, in the poster's ruled strip.
> - **Taken off, easy to bring back:** the recycling loop with the falling scraps. `git checkout c9036cc -- src/components/home/RecycleStage.tsx` restores the component; its `.rc-stage` styles are in `src/app/pop/home.css` at the same commit. The art is still in `public/images/pop/scrap` and `aloom`.

## 1. Colour
Tailwind tokens (globals.css). Brand three: `yellow #FFE93B`, `blue #1414F0`, `red #E01414`, plus `white`, `ink #0B0B12`.
Complements: `pink`, `sky`, `mint`, `orange`, `green`, `cream`, `night` (deep moody navy), `foil`.
- Sections are **full-bleed flat colour**. Neighbouring sections never share a colour. Maximum two complements per section.
- Body text is `ink` on light, `white`/`yellow` on blue/red/night, `blue` or `ink` on yellow. Keep WCAG AA (red on yellow only ≥ 32px).
- Outlines are **ink black, 3px**, not blue. Hard colour slabs behind cards (usually blue), never soft shadows, no gradients, no blur, no glass.
- Old motifs are retired: blueprint grid, registration marks, barcodes, hazard tape, rivets, rim double-border, stencil stamps, thin blue line icons.

## 2. Type
- `type-display`, `type-h2`, `type-h3`: Figtree 800–900, very tight (−0.04em), sentence case, HUGE. A headline usually fills 70–90% of its block, centred, on 2–3 lines.
- `Marker` (one word per headline): painted marker word in a contrast colour, like "size" / "packing?" in reference (2).
- `font-retro` (Rammetto One): numerals, years, sticker shouts. `type-hand` (Gochi): small asides.
- Sub-copy in two short opposing columns either side of a `YearTab` pill (references (2) and (4)), or newspaper-justified paragraphs
  (`text-poster`) with **bold words sprinkled in**. Small two-line captions in corners; one caption rotated 90° on a panel edge.
- Arabic uses Lalezar/Plex automatically. Never letter-space Arabic, never textPath Arabic (ring text stays Latin).

## 3. Shared pieces (`src/components/pop`)
`Burst` (spiky dotted ellipse), `Ticket` (bitten-corner ticket, optional stub), `OvalBadge` (ring-text oval; `burst` for spiky), `Kapow`,
`YearTab`, `Marker`, `Twinkle` from `pop/Shapes`; `StampFrame` (perforated postage panel); `EdgeZigzag`, `EdgeWaves`, `EdgeScallop`,
`EdgeDrip`, `EdgeTorn`, `EdgeChecker`, `RuleZigzag`, `CardScallop` from `pop/Edges`; `PopArt` (masked still), `PopFilm` (masked video) from `pop/Art`.
CSS in `src/app/pop/base.css`: `.pop-card(.pop-card--double)`, `.sunrays`, `.checker`, `.awning`, `halftone`, `.boil`, `.float-a/.float-b`, `.marker-word`, `.text-poster`.
All are server-safe except StampFrame/FilmLoop. Extend with className; do not fork or restyle the shared files (ask the lead instead).

## 4. Rules of imperfection (intentional, never sloppy)
- Stickers tilt between −9° and 9°, never 0°, and overlap edges: badges hang off card corners, art breaks out of frames.
- Alternate shapes in a row (ticket, burst, ticket…). No two neighbours share tilt or shape.
- Motion on twos: `steps()`, stamps, bounces with overshoot (`--ease-stamp`). No gentle fades as the main event.
- Every section boundary gets an edge (zigzag, waves, scallop, drip, torn, checker). Don't repeat one within two sections.
- Text must never collide with art, crop, or overflow at 360, 390, 768, 1024, 1440, 1920. Check all of them.

## 5. Engineering rules
- Next.js 16 (see AGENTS.md: read the guides in node_modules/next/dist/docs before using unfamiliar APIs). React 19, Tailwind 4, next-intl. No new dependencies.
- Keep every feature, link, form, a11y attribute, schema, analytics `data-track`, data source and existing copy key. This is a re-skin and re-layout, not a rewrite of behaviour.
- New copy: add keys to BOTH `messages/en.json` and `messages/ar.json` in your own namespace only, small targeted Edits (other builders edit the same files; re-read and retry on conflict). Keep `<temp>` tags. No em dashes. Never invent facts, numbers, certifications or clients; "since 1997" and "Ajman" are true.
- RTL: logical properties (`ps/pe/ms/me/start/end`), mirror decorative offsets. Rotated/vertical captions use `writing-mode` and are fine in both.
- Respect `prefers-reduced-motion` (final state visible, nothing hidden). No-JS must show all content. The H1 is never at opacity 0.
- `RevealOnScroll` auto-tags blocks inside `section .shell`; add `data-reveal-skip` to sections with their own choreography.
- Put CSS only in your own file under `src/app/pop/`. Don't edit globals.css, base.css, shared pop components, fonts, or other builders' files.
- The dev server is already running at http://localhost:3000 (do not start another, do not run `next build`). Type-check with `npx tsc --noEmit`, lint your files with `npx eslint <files>`.
- Screenshot with Playwright (`channel: 'msedge'`) from a throwaway script in the session scratchpad, at 390, 1024 and 1440, EN and AR, look at the images critically, iterate until it is genuinely poster-worthy next to the references. Don't delete files; list dead ones in your report. Don't commit.

## 6. Art manifest
Names resolve through `src/data/pop-art.generated.ts`; art arrives while you build, missing art renders an empty box of `ratio`. Never substitute emoji or code-drawn stand-ins for listed art.

| Name | What | w/h |
|---|---|---|
| `hero/bun-top` `hero/lettuce` `hero/tomato` `hero/cheese` `hero/patty` `hero/bun-bottom` | exploded burger layers | 1.6, 2, 2.2, 1.8, 2, 2 |
| `hero/fries` `hero/pizza` `hero/shawarma` `hero/salad` `hero/biryani` | floating foods | 0.9, 1, 0.8, 1.2, 1.2 |
| `hero/box` + `hero/box-front` | empty foil container and its front wall, same canvas, for layering food in between | 1.5 |
| `hero/box-full` `hero/lid` | packed container; cardboard-foil lid | 1.4, 2 |
| `seg/restaurants` `seg/cloud-kitchens` `seg/caterers` `seg/hotels` `seg/bakeries` `seg/distributors` `seg/home` | character scenes for the stamp cards, masked | 1.33 |
| `icon/factory` `icon/truck` `icon/pallet` `icon/people` | ink icons | 1.2 |
| `aloom/stand` `aloom/walk` `aloom/wave` `aloom/stack` `aloom/hardhat` `aloom/flat` `aloom/think` `aloom/measure` `aloom/phone` | mascot stills | ~0.7 |
| `scrap/1`…`scrap/6` | crumpled used foil, dented containers, bent lids | ~1.2 |
| `about/bike` `about/story` `about/coil` `about/feed` `about/press` `about/rim` `about/check` `about/ship` `about/crowd` | About stills (fallbacks of the films) | 1.78 |
| `bulk/stride` `misc/megaphone` `misc/map` `misc/hands` | bulk CTA, contact, quote extras | ~1.2 |

Films (`PopFilm`, same fallback names): `about/bike`, `about/coil`, `about/feed`, `about/press`, `about/rim`, `about/check`, `about/ship` (16:9 loops),
`aloom/collect` (walk loop with sack, 1:1), `aloom/scoop` (1:1), `aloom/stack` (1:1 loop), `bulk/stride` (16:9 loop).

## 7. Section colours on home (top to bottom)
Hero yellow → red → blue → yellow (scroll story) | conveyor ink checker | manifesto cream | bento sky | families white | featured mint |
finder red + white | segments yellow | recycle blue + yellow | why pink | FAQ white | bulk orange | footer night.
