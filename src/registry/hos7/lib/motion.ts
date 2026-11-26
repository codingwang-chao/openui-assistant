import { useEffect, useState } from "react";

import { animate, motionValue, type MotionValue } from "framer-motion";

/**
 * HOS7 Motion tokens.
 *
 * Supplied on two tracks: CSS variables drive `transition` (see base.css), and
 * these JS constants drive springs — spring parameters cannot be expressed as
 * CSS variables.
 *
 * Hard boundary between the two engines:
 *  - Anything finger-following (sheet / swipe / pull / picker) uses
 *    framer-motion MotionValues, so frames never go through React state.
 *  - Anything discrete (pressed / checked / expanded, color, opacity) uses a
 *    CSS transition. Never pull in a motion component for those.
 *
 * Enter transitions always ease out; never ease in.
 *
 * This doc used to add that "the easing curves are HarmonyOS truth values
 * copied from the legacy library". It was the second hand-written copy of a
 * claim that was wrong for three of the five curves; base.css holds the
 * corrected provenance, per value, and is the place to read it. Not repeated
 * here, because two copies of a provenance claim is how the wrong one survived
 * this long.
 */
export const MOTION = {
  /**
   * Milliseconds. Mirrors --motion-duration-* in base.css, and `motion.test.ts`
   * enforces that — see the note on `easing` for why that gate exists.
   */
  duration: {
    instant: 100,
    fast: 150,
    normal: 200,
    /**
     * The odd one out, and deliberately so. The other four are speed words;
     * this is a scene. Two reasons it is not `medium`: that word and `normal`
     * both say "in the middle" and a reader cannot tell which is longer, and
     * the platform's own label for this step is "complex animation" — its
     * example is a rotation — which would suggest this library's page slide is
     * something intricate when it is one translate. `page` says the thing that
     * is actually true of every consumer of it.
     */
    page: 300,
    slow: 350,
    /**
     * HOS7, not a platform step. A one-shot ceremony — content the user
     * watches (a sheen sweep, a print animation), not a state change the user
     * waits through; 1150ms is the field-measured sheen that proved the
     * interaction ladder has a second domain. Nothing that blocks input reads
     * it. base.css carries the same ruling on the token itself.
     */
    ceremony: 1150,
  },
  /**
   * Cubic-bezier control points. Mirrors --motion-ease-* in base.css.
   *
   * It said that before and it was not true: this object was missing
   * `entrance` entirely and shipped `--motion-ease-in` under the name `sharp`,
   * so the two tracks disagreed on both membership and naming while claiming to
   * mirror. Nothing noticed because nothing looked — `cssEasing` and the JS
   * curve names have no consumer in the library today, which is exactly the
   * condition under which a mirror rots.
   *
   * The fix is not the rename; the rename is what the fix produced.
   * `motion.test.ts` now parses base.css and requires this object to match it
   * name-for-name and value-for-value, so a token added on the CSS side and
   * forgotten here fails rather than drifts.
   */
  easing: {
    standard: [0.2, 0, 0.2, 1],
    /**
     * The platform's own standard curve, which `standard` above is not — read
     * base.css for why that name is the way it is. Its material names the cases
     * rather than leaving them to be inferred: image scaling, tab switching,
     * and the Switch control.
     */
    switch: [0.4, 0, 0.2, 1],
    emphasized: [0.25, 0.8, 0.25, 1.2],
    out: [0, 0, 0.2, 1],
    in: [0.4, 0, 1, 1],
    entrance: [0.16, 1, 0.3, 1],
  },
  /**
   * Spring presets for gesture settle animations.
   *
   * Stated in framer's units. The platform states springs as
   * `response` (seconds to settle) and `dampingFraction` (the damping ratio),
   * so nothing here can be compared to a platform value as written. The
   * conversion is standard second-order physics, not something borrowed from a
   * document:
   *
   *     response = 2 * PI / sqrt(stiffness / mass)
   *     dampingFraction = damping / (2 * sqrt(stiffness * mass))
   *
   * Verified rather than assumed: the platform publishes one worked conversion,
   * stiffness 128 / damping 12 / mass 1 to response 0.555 / dampingFraction
   * 0.53, and these two formulas reproduce it to three decimals. That matters
   * because the published example is tagged as illustrative, not normative — so
   * it is used here only to check arithmetic, never as a value to copy.
   *
   * What ours come to (mass defaults to 1 where unstated):
   *
   *     sheet   420 / 40   ->  response 0.307   dampingFraction 0.976
   *     row     500 / 42   ->  response 0.281   dampingFraction 0.939
   *     gentle  300 / 30   ->  response 0.363   dampingFraction 0.866
   *
   * All three are considerably stiffer and more damped than the platform's
   * default elastic spring (response 0.55, dampingFraction 0.825). `row` is the
   * one that follows a finger, and the platform specifies a separate, much
   * faster spring for that case (response 0.15, dampingFraction 0.86) — ours
   * takes roughly twice as long to settle. Recorded, not changed: whether to
   * move is a gesture question, decided against the gesture material rather
   * than here.
   */
  spring: {
    /** Half-modal sheet settle. */
    sheet: { stiffness: 420, damping: 40, mass: 1 },
    /** Swipe-action row rebound. */
    row: { stiffness: 500, damping: 42 },
    /** Pull-to-refresh retraction. */
    gentle: { stiffness: 300, damping: 30 },
  },
} as const;

/**
 * What an interactive surface transitions, for how long, and on which curve —
 * the wash, the ring, the ink, and the transform family. Spread it into a
 * component's cva base and add nothing else.
 *
 * Split out of `pressMotion` because the dip is the part not everybody wants.
 * A text field takes the same hover fill and the same focus ring as a button
 * and must not sink under the finger, and until 2026-08-10 that difference was
 * expressed by writing no transition at all: `capsuleSurface` — and therefore
 * the Select and Combobox triggers — plus `textarea` and `composer` carried
 * `hover:bg-…` and `active:bg-…` with nothing to ease them, so the most-used
 * control in the library snapped between three fills while every button beside
 * it eased. `input` had a fourth answer, `transition-shadow`, which covered its
 * ring and not its fill. Four surfaces, four different amounts of nothing, and
 * the divergence stayed invisible because a missing transition renders as a
 * correct-looking instant change rather than as anything broken.
 *
 * Why a class string and not a CSS class or a helper function:
 *  - A `@utility` in base.css would be a second place to look for the same
 *    thing and would sit outside the Tailwind/CVA single track (§0.1.3).
 *  - A function that COMPOSES the transition list (`pressMotion("box-shadow")`)
 *    cannot work at all: Tailwind v4 finds candidates by scanning source text,
 *    so a class assembled at runtime is never generated. Every class has to
 *    survive as a literal, which is what this constant is.
 *
 * The property list is the union of what the four callers used to name
 * separately, and naming one property a component never changes costs nothing
 * — a transition only runs when a value actually moves. Four divergent lists
 * were the real cost: `tabs` named `background-color,color` and so its press
 * would have snapped, which is the same trap toggle documents at close range.
 * The transform family is spelled out in full because Tailwind v4 emits
 * `scale-*` / `translate-*` as the standalone `scale` and `translate`
 * properties, not as `transform`.
 *
 * The two distances are variables, not literals, so the dial is in the token
 * layer (base.css) rather than in four class strings: retuning the press depth
 * is one edit, a subtree can override it, and reduced motion takes both to
 * their identity values so the movement is removed rather than merely
 * shortened.
 */
export const washMotion = [
  "transition-[background-color,background-image,box-shadow,color,transform,translate,scale,rotate]",
  "duration-[calc(var(--motion-duration-fast)*var(--motion-scale))]",
  "ease-(--motion-ease-standard)",
].join(" ");

/** `washMotion` plus the dip: the recipe for a surface a finger presses. */
export const pressMotion = [washMotion, "active:scale-(--motion-press-scale)"].join(" ");

/**
 * The other discrete-motion recipe: a container of pages that travels sideways
 * when the selection changes, rather than swapping what is on screen.
 *
 * It lives beside `pressMotion` for the reason stated at the top of this file —
 * a second home for the same kind of thing is a second place to look — and it
 * is a literal class string for the same reason too: Tailwind v4 finds
 * candidates by scanning source text, so anything assembled at runtime is never
 * generated.
 *
 * `translate` alone, not `transform`. The mover is `translate-x-[…]`, which
 * Tailwind v4 emits as the standalone `translate` property, and naming
 * `transform` would transition a property that never changes while leaving the
 * one that does to snap. That is the same trap `pressMotion` documents from the
 * other side, where the full family had to be spelled out.
 *
 * Both tokens are named cases rather than inferred ones, which is the whole
 * reason this constant is not three lines of `standard` and `normal`. The
 * platform states 300ms for `Tabs.animationDuration` and names tab switching in
 * the case list for its standard curve. Reasoning from the design ladder
 * instead gets both wrong: it would pick 350 for the distance, and it would
 * pick the curve this library happens to call `standard`, which is the
 * platform's DAMPING curve under a name of ours.
 */
export const switchMotion = [
  "transition-[translate]",
  "duration-[calc(var(--motion-duration-page)*var(--motion-scale))]",
  "ease-(--motion-ease-switch)",
].join(" ");

/**
 * `--motion-scale` off an element, once, with no React involved.
 *
 * The hook below is for values React renders with — a spring passed into a
 * `motion` component's `transition` has to be part of a render to reach it. A
 * gesture is the other case: the number is wanted at one instant, inside an
 * event handler, and going through state to get it would schedule a render per
 * takeover to deliver something the handler could have read directly.
 *
 * Returns 1 for a missing or unparseable value rather than 0. The two are not
 * interchangeable: 0 is the reduced-motion setting and means "remove the
 * movement", so defaulting to it would silently disable motion on any element
 * the token has not reached — a failure that looks exactly like the preference
 * being honoured.
 */
export function readMotionScale(element: Element | null | undefined): number {
  if (!element) return 1;
  const parsed = Number.parseFloat(getComputedStyle(element).getPropertyValue("--motion-scale"));
  return Number.isFinite(parsed) ? parsed : 1;
}

/**
 * `--motion-scale` as a number, read off the element the cascade applies to.
 *
 * The variable is the library's single motion dial: CSS multiplies every
 * duration by it and `prefers-reduced-motion` sets it to 0 (base.css), and the
 * token panel can retune it on a subtree. A spring lives in JS, where `calc()`
 * cannot reach it, so the value is sampled from an element rather than assumed.
 *
 * Sampled after every commit with no dependency list, because nothing in React
 * observes a CSS custom property changing. `setState` with an unchanged number
 * bails out, so this settles in one extra render and then stays quiet. A retune
 * that lands in the same commit as a selection change reaches the following
 * transition, not that one.
 *
 * It lives here rather than in a component because both travelling markers —
 * the segmented control's pill and the tab bar's indicator — need the same
 * number for the same reason, and a second copy would be a second thing to
 * retune.
 */
export function useMotionScale(ref: { current: HTMLElement | null }): number {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const raw = getComputedStyle(element).getPropertyValue("--motion-scale").trim();
    const parsed = Number.parseFloat(raw);
    setScale(Number.isFinite(parsed) ? parsed : 1);
  });
  return scale;
}

/**
 * Where a gesture starts, on a value that may still be animating.
 *
 * Hard constraint 9 requires a running animation to be interruptible by a new
 * gesture. framer does not give that for free: `set()` writes the value but
 * leaves the animation running, so it overwrites the finger on its next frame
 * (asserted in motion.test.ts). Only `stop()` hands the value over.
 *
 * The stop and the starting offset are returned together on purpose. A gesture
 * needs the offset anyway — it is what the drag is measured from — so the one
 * call a hook cannot skip is also the one that performs the handover. Reading
 * the offset from a discrete state instead (`open === "trailing" ? -w : 0`) is
 * the same bug in its second half: it answers where the row was PARKED, not
 * where it actually is mid-settle, so a takeover jumps.
 *
 * What `stop()` does NOT discard is the value's velocity, and that turns out to
 * be load-bearing: framer seeds a spring with `value.getVelocity()` before
 * spreading the caller's transition, so a release spring inherits the finger's
 * speed unless a transition passes `velocity` explicitly. None of ours does, so
 * the inheritance is on — and it is on by omission, which is the fragile kind.
 * `motion.test.ts` asserts it directly rather than trusting this paragraph.
 *
 * The platform runs TWO springs across a gesture and carries `overlapDuration`
 * on each: the finger-following curve (response 0.15) declares 0.25s, and the
 * release curve (response 0.55) declares 0. `overlapDuration` ramps the
 * response from the PREVIOUS animation's value to this one's, so those two
 * numbers say the smoothing happens when a finger takes over something already
 * moving, and NOT on release. Worth stating plainly because the first reading
 * of this table had it backwards: release is where the two engines visibly
 * differ, so that is where a reader goes looking for the divergence, and the
 * quarter second sitting in the table is easy to attach to it.
 *
 * On release we already match — framer seeds the settle spring with the live
 * velocity (asserted below), which is the same inheritance the platform
 * documents, and neither side ramps anything.
 *
 * Takeover is where we differed, and `carryMomentum` below is the answer. What
 * remains divergent is the finger-following phase itself: the platform springs
 * toward the finger at response 0.15, we track it at 1:1. That is a different
 * question — how a drag feels normally, not how an interruption feels — and it
 * stays open.
 *
 * As of 2026-08-09 nothing in the library calls this: all three takeover sites
 * went to `startGestureCarry`, which does what this does and then carries the
 * momentum. It stays because it is published API and because "hand the value
 * over and pin it immediately" is a coherent thing to want — but wanting it is
 * a decision, and `motion.test.ts` asserts the call count is zero here so that
 * adding one is a thing somebody has to justify rather than a default reached
 * for by whoever copied the nearest hook.
 *
 * @returns the value's live position — use it as the drag's base.
 */
export function takeOverGesture(value: { stop: () => void; get: () => number }): number {
  value.stop();
  return value.get();
}

/**
 * The platform's `overlapDuration` for the finger-following curve.
 *
 * PLATFORM: `responsiveSpringMotion()` defaults to 0.25s (the release curve
 * defaults to 0, which is why nothing ramps on release).
 */
export const TAKEOVER_OVERLAP_MS = 250;

/**
 * Time constants of decay to fit inside the overlap window.
 *
 * Named rather than inlined because it is the dial between "the carry is still
 * visibly finishing when the window closes" and "the carry is over so early the
 * window is decorative".
 *
 * At four, most of the carry is spent by the window's close and the remainder
 * goes on draining smoothly instead of being cut — which is the intent, since
 * `overlapDuration` is where the transition is COMPLETE, not where it is
 * truncated. This comment first claimed the leftover was "under a pixel at any
 * velocity a finger produces", which was wrong and is worth leaving on the
 * record: a critically damped carry is v0·t·exp(-t/tau), and the leading t
 * makes its tail slower than the bare exponential that estimate came from. At a
 * 1000px/s release it is nearer 5px. The test measures the fraction rather than
 * the pixels, because the pixel figure scales with the release velocity and a
 * number that only holds at one speed reads as if it held at all of them.
 */
const CARRY_TIME_CONSTANTS = 4;

/**
 * What a finger landing on something already in motion should feel like.
 *
 * `takeOverGesture` makes the interruption POSSIBLE — it stops the settle so
 * the finger owns the value. This decides how it lands. Stopping alone is
 * position-continuous and velocity-discontinuous: the element was travelling at
 * v and is now pinned under a finger that has not moved yet, so it stops dead
 * in one frame. That reads as a catch, and it is the thing hard constraint 9
 * does not cover — the constraint says a running animation must be
 * interruptible, not what interrupting should feel like.
 *
 * The carry is a separate value the drag adds to its finger-derived target. It
 * starts at zero and is launched with the interrupted motion's velocity, so the
 * element keeps travelling for a moment and is drawn back under the finger
 * rather than snapping to it. Both continuities hold: position, because the
 * carry starts at zero; velocity, because the carry starts with the velocity
 * the element already had.
 *
 * Critically damped on purpose. An underdamped carry would cross zero — the
 * element would be pulled back PAST the finger before settling, which is worse
 * than the catch it replaces. Critical damping is `damping = 2*sqrt(k*m)`, and
 * with mass 1 the pair falls out of the window alone:
 *
 *     omega = CARRY_TIME_CONSTANTS * 1000 / TAKEOVER_OVERLAP_MS   (rad/s)
 *     stiffness = omega^2       damping = 2 * omega
 *
 * so retuning the window moves both, and neither is a number anybody typed.
 *
 * Time-scaled by `--motion-scale` on the same argument as `markerSpring`: the
 * same curve played `s` times slower is stiffness/s² and damping/s, which
 * leaves the damping ratio — and therefore the no-overshoot guarantee — exactly
 * where it was.
 *
 * Returns null when there is nothing to carry, and the caller must treat that
 * as "track the finger 1:1 from the first frame". Two cases produce it and they
 * are one case underneath: a gesture that starts on a resting element has no
 * momentum to preserve, and reduced motion has asked for none. A resting start
 * is the common case, so the common case is byte-identical to the behaviour
 * before this existed.
 */
export function carryMomentum(
  velocity: number,
  motionScale: number,
  prefersReducedMotion: boolean,
): { velocity: number; transition: SpringTransition & { velocity: number } } | null {
  if (prefersReducedMotion || motionScale <= 0) return null;
  if (!Number.isFinite(velocity) || velocity === 0) return null;
  const omega = (CARRY_TIME_CONSTANTS * 1000) / TAKEOVER_OVERLAP_MS;
  return {
    velocity,
    transition: {
      ...timeScaleSpring({ stiffness: omega * omega, damping: 2 * omega }, motionScale),
      velocity,
    },
  };
}

/** What a drag holds while the interrupted momentum drains away. */
export type GestureCarry = {
  /** Write a finger-derived position. The carry rides on top of it. */
  follow: (position: number) => void;
  /** End the gesture: stop the decay and stop writing to the value. */
  stop: () => void;
};

/**
 * Take a value over from whatever was animating it, and carry the momentum.
 *
 * The pairing is deliberate. `takeOverGesture` alone reads the position and
 * stops the animation; doing that and then writing finger positions is the hard
 * catch this replaces. The velocity has to be read BEFORE the stop, which is
 * the one ordering constraint a caller cannot see from the outside — so it is
 * not left to the caller.
 *
 * Returns `null` when there is nothing to carry: a resting element, or reduced
 * motion. `null` means "write positions straight to the value", so the common
 * case — a drag that starts on something standing still — takes exactly the
 * code path it took before this existed.
 *
 * A subscription, not a per-frame read. If the finger lands and then holds
 * still, no pointer event fires, and a carry the drag had to ASK for would
 * freeze mid-decay with the element parked wherever the momentum had pushed it.
 * The decay drives the value itself and `follow` only updates where it decays
 * TO, which makes a stationary finger the same as a moving one.
 */
export function startGestureCarry(
  value: MotionValue<number>,
  motionScale: number,
  prefersReducedMotion: boolean,
): { base: number; carry: GestureCarry | null } {
  const velocity = value.getVelocity();
  const params = carryMomentum(velocity, motionScale, prefersReducedMotion);
  value.stop();
  const base = value.get();
  if (!params) return { base, carry: null };

  const carry = motionValue(0);
  let position = base;
  const unsubscribe = carry.on("change", (offset) => value.set(position + offset));
  const decay = animate(carry, 0, params.transition);

  return {
    base,
    carry: {
      follow: (next) => {
        position = next;
        value.set(next + carry.get());
      },
      stop: () => {
        decay.stop();
        unsubscribe();
      },
    },
  };
}

/** A framer spring, in framer's own units. */
export type SpringTransition = {
  type: "spring";
  stiffness: number;
  damping: number;
  mass?: number;
};

/**
 * A spring preset played `motionScale` times slower.
 *
 * Time-scaling a spring is not a duration multiply: the same curve played `s`
 * times slower has stiffness/s² and damping/s, which leaves the damping ratio
 * — the shape of the settle, and with it any no-overshoot guarantee — exactly
 * where it was. The mass is a property of the object, not of the clock, so it
 * rides through unchanged.
 *
 * This is the one copy of those two divisions. There were four — `markerSpring`,
 * `edgeSwipeSpring`, `carryMomentum` and, missing entirely, `springTransition`
 * — and the fourth is the reason this exists rather than being three tidy
 * duplicates: the library's single motion dial reached the two travelling
 * markers and the page stack, and did not reach the swipe row's settle or the
 * pull's retraction, because those two went through the one helper that had
 * never been given the number. A dial that reaches most things is harder to
 * notice than one that reaches nothing.
 */
export function timeScaleSpring(
  spring: { stiffness: number; damping: number; mass?: number },
  motionScale: number,
): SpringTransition {
  return {
    type: "spring",
    stiffness: spring.stiffness / (motionScale * motionScale),
    damping: spring.damping / motionScale,
    ...(spring.mass === undefined ? {} : { mass: spring.mass }),
  };
}

/**
 * The travelling marker's spring, time-scaled by `--motion-scale`. At the
 * default scale of 1 this is exactly the `row` preset.
 */
export function markerSpring(motionScale: number): SpringTransition {
  return timeScaleSpring(MOTION.spring.row, motionScale);
}

export type MotionDuration = keyof typeof MOTION.duration;
export type MotionEasing = keyof typeof MOTION.easing;
export type MotionSpring = keyof typeof MOTION.spring;

/**
 * Reduced-motion spring replacement.
 *
 * CSS handles its own degradation through `--motion-scale: 0`; this is the JS
 * half. Displacement collapses while opacity still animates, so the interface
 * never teleports in a way that is hard to follow.
 */
export const REDUCED_MOTION_TRANSITION = { duration: 0.01 } as const;

/**
 * Resolve a spring preset, honouring both ways of asking for less motion.
 *
 * `motionScale` is required, and that is the whole point of the third
 * parameter. It used to take only the preference, so it answered the media
 * query and ignored the dial: `--motion-scale: 0.5` on a subtree slowed every
 * CSS transition, both travelling markers and the page stack, and left the
 * swipe row's settle and the pull's retraction running at full speed — and
 * `--motion-scale: 0` did not stop them at all. A default of 1 would have kept
 * that failure available to anyone who forgot the argument, which is exactly
 * how it survived; a required parameter makes the scale something the caller
 * has to go and fetch. `readMotionScale(element)` is how, and it takes the
 * element the cascade actually applies to, not the document.
 *
 * A scale of 0 IS the reduced-motion setting (base.css sets it there under the
 * media query), so it lands on the same near-instant transition rather than on
 * a division by zero.
 */
export function springTransition(
  preset: MotionSpring,
  prefersReducedMotion: boolean,
  motionScale: number,
): typeof REDUCED_MOTION_TRANSITION | SpringTransition {
  if (prefersReducedMotion || motionScale <= 0) return REDUCED_MOTION_TRANSITION;
  return timeScaleSpring(MOTION.spring[preset], motionScale);
}

/**
 * Duration in seconds (framer-motion unit), scaled for reduced motion and by
 * `--motion-scale`.
 *
 * Required for the same reason the spring's is, and with one deliberate caller
 * passing 1: a reduced-motion REPLACEMENT is not a scaled animation. When the
 * dial is at 0 the page stack swaps screens on a cross-fade instead of a
 * travel, and multiplying that by the dial would remove it too and leave a
 * repaint that reads as a broken screen. Those sites pass 1 in the open, so the
 * exception is visible where it is taken.
 */
export function durationSeconds(
  preset: MotionDuration,
  prefersReducedMotion: boolean,
  motionScale: number,
): number {
  if (prefersReducedMotion) return 0.01;
  return (MOTION.duration[preset] * motionScale) / 1000;
}

/** Format an easing preset as a CSS `cubic-bezier(...)` value. */
export function cssEasing(preset: MotionEasing): string {
  return `cubic-bezier(${MOTION.easing[preset].join(", ")})`;
}
