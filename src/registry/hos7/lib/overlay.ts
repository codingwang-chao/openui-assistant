/**
 * How close a positioned overlay may come to the edge of the viewport, in px.
 *
 * ## What this fixes
 *
 * Radix's positioner ships `avoidCollisions: true` and `collisionPadding: 0`.
 * Those two defaults are easy to read as one guarantee and are not: collisions
 * ARE avoided — the panel flips to the other side, and it is shifted back into
 * view rather than hanging off — but the line it is shifted back to is the
 * viewport edge itself. So a panel that would overflow does not overflow; it
 * comes to rest flush against the side of the screen, inside the page margin
 * every other element in the library respects.
 *
 * That is what shipped. Measured on the popover preview at a 1280px window —
 * not a phone, not a narrow band: `getBoundingClientRect().left === 0`, with
 * `--page-margin` reading 16px on the same document. It reproduced on the first
 * card that opened near the left of the page.
 *
 * The three positioned overlays in the library — popover, dropdown-menu, select
 * — all took the default, which is to say none of them passed the prop at all.
 * `combobox` and `command-palette` are not in that set on purpose: their
 * primitives' `Positioner` is deliberately never rendered (the list is in-flow),
 * so there is no collision geometry to pad. `text-selection` positions itself
 * against its container rather than the viewport and is a separate question.
 *
 * ## Why `popover` does not consume this, though it has the same defect
 *
 * It is the one overlay with an arrow, and the arrow and this padding compete
 * for the same space. Radix hides an arrow it cannot aim: floating-ui clamps
 * the arrow's offset into `[arrowPadding, width - arrowPadding - arrowWidth]`,
 * and any clamping at all sets `centerOffset !== 0`, which Radix answers with
 * `visibility: hidden`. Pushing the card 16px off the edge moves it further
 * from a trigger that is still near that edge, so the arrow has further to
 * reach and starts getting clamped sooner.
 *
 * Measured, at 390px with the trigger at the page margin: the card lands at 16,
 * the arrow needs to sit at 23.8 to point at the trigger's centre of 47.8, and
 * `arrowPadding` (24, which reproduces the legacy arrow positions and is not a
 * number to trade away) clamps it to 24. **0.2px of clamping, and the arrow
 * disappears** — on the popover CT fixture, which places its trigger exactly
 * where a real one sits.
 *
 * So the two are not independent: with this padding the arrow is lost whenever
 * the trigger's centre is under 48px from the edge; without it, under 32px. The
 * band where that difference exists is narrow — a trigger 32 to 64px wide,
 * sitting on the page margin. Anything narrower has no arrow either way (a 24px
 * icon button's centre lands at 28, short of the 32 the CURRENT behaviour
 * already needs); anything wider keeps it either way.
 *
 * ## Why it stays out, now that nobody is waiting on it
 *
 * This was left open for a ruling. The ruling removed the arrow from the
 * confirmation bubble entirely (2026-08-09), which is the composition the
 * question was about — so the trade no longer has a consumer arguing either
 * side, and the reason for the omission changed rather than resolved.
 *
 * It stays out because nothing alive needs it in, not because a decision is
 * pending. Adding it is a library-level call somebody can make on the merits:
 * every popover that composes an arrow near a screen edge pays for it, and
 * today that is none of them. Written down because "waiting on a ruling" and
 * "nobody needs it" look identical from the outside and lead to opposite
 * actions — the first says wait, the second says decide.
 *
 * `overlay.test.ts` pins the membership of the set so the omission stays
 * deliberate rather than looking like an oversight.
 *
 * ## Why a number here rather than the token
 *
 * The value is `--page-margin` — an overlay coming to rest against the same
 * line the content region and the navigation bar already share is the whole
 * point, and any other number would be a fourth opinion about where the edge
 * of a page is. But `collisionPadding` is read by the positioner as a JS
 * number: it is arithmetic on a rect, not a style, so a `var()` cannot reach
 * it. Hence one named constant, in `lib/` because all three consumers are
 * different components and none of them should have to import from another.
 *
 * `overlay-collision-padding.test.ts` reads the token out of `base.css` and
 * fails if the two drift, which is the same arrangement `MENU_PANEL_WIDTH` has
 * with `w-[224px]` — a number that must exist twice, kept in step by a test
 * rather than by anyone remembering.
 *
 * ## The known edge of that test
 *
 * `--page-margin` is declared as `var(--harmony-page-margin, 16px)`, so a theme
 * that sets `--harmony-page-margin` moves the token and NOT this constant. The
 * test can only compare against the literal fallback in `base.css`; it cannot
 * see a bridge value supplied at runtime. So what it pins is the default theme,
 * which is the case that shipped wrong. A theme that re-declares the page
 * margin and wants overlays to follow has to say so here as well — stated
 * because a gate whose boundary is written down is worth more than one assumed
 * to have none.
 */
export const OVERLAY_COLLISION_PADDING = 16
