/**
 * Shared gesture constants and arbitration helpers.
 *
 * Every finger-following interaction in HOS7 (sheet detents, swipe actions,
 * pull to refresh) reads its physics from here so the whole library feels like
 * one system. The helpers are pure functions on purpose: gesture arbitration is
 * the easiest place to introduce subtle bugs, so it must be unit-testable
 * without a DOM.
 */
/**
 * Audited against the platform's gesture specification on 2026-08-09, the same
 * three-class scheme the motion tokens use: PLATFORM for a documented platform
 * value, HOS7 for one of ours. These six numbers all read alike and are not
 * alike, and a number with no source reads exactly like a number with one, so
 * `gestures.test.ts` now requires the class to be stated.
 *
 * Three have platform counterparts. Read the first pass of this audit if you
 * want the reason that sentence is worth distrusting: it said ONE, because it
 * compared against the platform's gesture material and stopped. Two of the
 * three counterparts are in the COMPONENT material instead — a pull threshold
 * is documented on the refresh component, not among the gestures — and a
 * negative is only ever as strong as the set that was searched. The count was
 * wrong for four commits' worth of confidence and nothing about it looked
 * uncertain.
 *
 * All three now hold the platform's value. `pullThreshold` already did. The
 * audit deliberately left the other two alone and escalated instead, because
 * nothing here recorded why either number was what it was, and swapping an
 * unexplained number for a borrowed one that nobody had felt is not an
 * improvement — it just changes which number is undefended. They were settled
 * the only way a touch feel can be: on 2026-08-09 the prototype was dragged and flicked
 * both in the viewer and chose the platform value for each. That is the
 * provenance. It is a decision, not a measurement, and it is written down so
 * the next reader does not re-derive it from the coincidence that both numbers
 * happen to match a spec.
 *
 * One more that is a match rather than a divergence, and would otherwise look
 * like a gap: `nearestTarget` picks the geometrically closest detent, which is
 * the platform's rule that a detent changes once displacement passes half the
 * way to it. Same rule, arrived at independently, stated so nobody "fixes" it
 * into agreement with something it already agrees with.
 */
export const GESTURE = {
  /**
   * Movement (px) required before a drag commits to an axis. Below this
   * threshold a horizontal row swipe must not steal vertical list scrolling.
   *
   * PLATFORM, exactly: 5vp. This was 10 until 2026-08-09 — twice the platform's
   * value, with no recorded reason for either the number or the divergence.
   */
  directionLockThreshold: 5,
  /**
   * Momentum projection window (ms) used to pick the release target.
   *
   * HOS7. The platform does not project a release target at all — it hands the
   * release to a spring that inherits the finger's velocity, so where the thing
   * lands falls out of the physics instead of being predicted. Ours predicts,
   * because a detent has to be CHOSEN before the animation starts. Different
   * mechanism, so there is no platform number to compare this to.
   */
  projectionMs: 200,
  /**
   * Downward velocity (px/ms) above which a flick dismisses the sheet.
   *
   * PLATFORM, exactly: 1000px/s, the speed above which the platform's
   * half-modal moves to the detent the finger is heading for. This was 0.5
   * until 2026-08-09 — half the platform's, so half the force closed a sheet.
   *
   * Not to be confused with the platform's 100vp/s, which is the threshold for
   * RECOGNISING a swipe at all. That one answers a different question, so the
   * tidy ten-fold ratio between them means nothing. Written down because the
   * first pass of this audit did line them up, and concluded from it.
   *
   * Nor with `PULL_COMMIT_VELOCITY` in `use-pull-to-refresh.ts`, which is now
   * numerically identical and is not this. Moving here to the platform value is
   * what put them on the same number; before that they were 0.5 and 1. If this
   * one moves again, that one has no reason to follow.
   */
  dismissVelocity: 1,
  /** HOS7 — rubber-band damping applied when dragging past the end of the range. */
  damping: 0.5,
  /** HOS7 — fraction of row width that triggers the default swipe action on release. */
  fullSwipeRatio: 0.75,
  /**
   * Pull distance (px) that arms a refresh.
   *
   * PLATFORM, exactly: the platform's refresh component arms at 64vp when it
   * has no prompt text, which is the case this library ships. Documented on the
   * component rather than among the gestures, which is why the first pass of
   * this audit filed it as ours.
   */
  pullThreshold: 64,
} as const;

export type Axis = "x" | "y";

/**
 * Project where the gesture would come to rest, given current position and
 * velocity. This is what makes a fast flick land on the next detent instead of
 * snapping back to the nearest one geometrically.
 */
export function projectMomentum(
  position: number,
  velocity: number,
  ms: number = GESTURE.projectionMs,
): number {
  return position + velocity * ms;
}

/**
 * Decide which axis a drag has committed to. Returns null while the movement
 * is still under the lock threshold, meaning no one should claim the gesture
 * yet.
 */
export function lockAxis(
  dx: number,
  dy: number,
  threshold: number = GESTURE.directionLockThreshold,
): Axis | null {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < threshold && absY < threshold) return null;
  return absX > absY ? "x" : "y";
}

/** Rubber-band resistance for dragging beyond a boundary. */
export function applyDamping(delta: number, damping: number = GESTURE.damping): number {
  return delta * damping;
}

/** Pick the value in `targets` closest to `value`. */
export function nearestTarget(value: number, targets: readonly number[]): number {
  if (targets.length === 0) {
    throw new Error("nearestTarget requires at least one target");
  }
  return targets.reduce((best, candidate) =>
    Math.abs(candidate - value) < Math.abs(best - value) ? candidate : best,
  );
}

/**
 * Resolve where a released drag should settle: project momentum first, then
 * snap to the nearest available target.
 */
export function settleTarget(
  position: number,
  velocity: number,
  targets: readonly number[],
  ms: number = GESTURE.projectionMs,
): number {
  return nearestTarget(projectMomentum(position, velocity, ms), targets);
}

/**
 * A downward flick past the dismiss velocity closes the sheet, but only when
 * it is already at its lowest detent — otherwise the flick just changes detent.
 */
export function shouldDismiss(
  velocity: number,
  atLowestDetent: boolean,
  threshold: number = GESTURE.dismissVelocity,
): boolean {
  return atLowestDetent && velocity > threshold;
}

/**
 * Arbitration between a scrollable sheet body and the sheet drag itself: the
 * drag only takes over once the content is scrolled to the top and the finger
 * keeps moving down. Otherwise the gesture belongs to the scroll container.
 */
export function shouldTakeOverScroll(scrollTop: number, dy: number): boolean {
  return scrollTop <= 0 && dy > 0;
}

/** Whether a horizontal drag released past the full-swipe ratio. */
export function isFullSwipe(
  distance: number,
  rowWidth: number,
  ratio: number = GESTURE.fullSwipeRatio,
): boolean {
  if (rowWidth <= 0) return false;
  return Math.abs(distance) / rowWidth >= ratio;
}
