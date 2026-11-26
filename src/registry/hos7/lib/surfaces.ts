import { washMotion } from "./motion"

/**
 * Shared appearance for the library's interactive capsules.
 *
 * A closed Select, a Combobox trigger, an Input, a Composer field — different
 * geometry, one surface. Everything that is NOT geometry lives here: the resting
 * fill, the hover and press washes, the focus ring, the invalid ring, the
 * disabled treatment, and the type. Everything that IS geometry — height, width,
 * radius, padding, gap — stays with the component, because each one has its own
 * truth entries and they legitimately differ.
 *
 * Why it is a class string and not a `@utility` or a function, the same two
 * reasons `pressMotion` gives: a utility in base.css would be a second place to
 * look for the same thing and would sit outside the Tailwind/CVA single track,
 * and Tailwind v4 finds candidates by scanning source text, so a class assembled
 * at runtime is never generated. Every class here has to survive as a literal.
 *
 * What this replaces. Combobox's trigger carried its own hand-written copy of
 * these nine lines, with a comment saying it was done "the way Select does it".
 * Two of the nine had drifted: the inline padding (12 against Select's 16 — the
 * visible one, spotted by eye) and the press token (`interactive-pressed`
 * against Select's `interactive-click`, which happen to hold the same value, so
 * that one could never have been seen). Nothing compared the copies, and the
 * comment claiming they matched read exactly as it would have if they did.
 *
 * The press token is `interactive-pressed`, which is the majority spelling in
 * this library. `--harmony-interactive-click` resolves to the identical rgba,
 * and the two being separate names for one value is a token-layer question
 * recorded rather than settled here.
 *
 * Five other components hold their own copy of some of this — checkbox,
 * command-palette, composer, input, textarea. They are not converted: each has
 * a different shape and would need its own reading of which lines are surface
 * and which are its own, and doing that in the same pass as this would make one
 * reviewable change into six unreviewable ones.
 */
export const capsuleSurface = [
  // The font family is pinned unquoted: the truth entries are the bare family
  // name, and a computed read comes back with fallbacks attached. An arbitrary
  // PROPERTY, not `font-[HarmonyHeiTi]` — tailwind-merge classifies the latter
  // as a weight and drops it against `font-medium`.
  "[font-family:HarmonyHeiTi] font-medium whitespace-nowrap text-foreground outline-none",
  // The opaque capsule fill (what the legacy "plain surface" transparency
  // values collapsed into). A material variant replaces it with bg-transparent.
  "bg-(--harmony-comp-background-tertiary)",
  "hover:bg-[linear-gradient(var(--harmony-interactive-hover),var(--harmony-interactive-hover))]",
  "active:bg-[linear-gradient(var(--harmony-interactive-pressed),var(--harmony-interactive-pressed))]",
  // The wash owns the transition that eases it, for the same reason §1.17 says
  // a material owns its paint: the three fills above are one behaviour, and
  // splitting the change from the thing that changes is how they came apart.
  // Neither consumer had one — `select.tsx` contained no `transition` at all
  // and `combobox.tsx` eased its LIST rows and not its trigger — so the most
  // pressed control in the library snapped between three fills while every
  // button beside it eased. Nothing showed it: an un-eased change renders as a
  // correct instant one.
  washMotion,
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-2",
  // aria-invalid alone is the error state (no error prop): the ring turns
  // destructive persistently, so the styling cannot drift from what assistive
  // technology is told.
  "aria-invalid:outline-2 aria-invalid:outline-solid aria-invalid:outline-destructive aria-invalid:outline-offset-2",
  "disabled:pointer-events-none disabled:opacity-40",
].join(" ")

/**
 * The inline padding a capsule's leading edge rests at.
 *
 * Separated from the geometry it sits among for one reason, and it is the
 * reason this whole file exists: a Combobox next to a Select is two capsules
 * side by side, and a reader sees their text start at different distances from
 * the curve. Height and radius differing is invisible in that comparison —
 * those are each component's own answer to its own question — but the leading
 * inset is the one geometric value that reads as a mistake when it disagrees.
 *
 * 16px is Select's truth (`default.paddingLeft`, from `select.md`). The
 * trailing side stays with the component: it is set by what sits there — a
 * chevron, a clear button, nothing — and those genuinely differ.
 */
export const CAPSULE_INLINE_START = "pl-4"
