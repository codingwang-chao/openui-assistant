import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";

import { GESTURE, lockAxis } from "../lib/gestures";
import { haptic as fireHaptic, type HapticType } from "../lib/haptics";

/**
 * Press and hold to open something — the interaction every row, bubble and
 * thumbnail on this platform has and this library did not.
 *
 * NOT to be confused with `hooks/use-press-repeat`, which is also a hold and is
 * a different interaction: that one repeats an action for as long as the finger
 * stays down (the stepper's ± buttons), so its timing is a CADENCE and the
 * press keeps producing. This one fires exactly once, at a THRESHOLD, and the
 * press produces nothing before it. The two numbers are 500 and 400 and the
 * similarity is a coincidence — see the note on LONG_PRESS.threshold, which
 * also records that only one of the two has a source.
 *
 * What the hook owns, and the reason it is a hook rather than three
 * implementations: every one of these is a way to get the interaction subtly
 * wrong, and getting it wrong is invisible until a finger is on glass.
 *
 *  - the threshold, from a named constant rather than a literal per call site
 *  - cancel on movement, at the SAME distance the library uses to commit a drag
 *    to an axis, so a list that scrolls under the finger never also opens a menu
 *  - cancel on release, on pointercancel, and on a release that lands off the
 *    element (the pointer-capture case `use-press-repeat` also handles)
 *  - swallow the click the completed press synthesizes, so a row that navigates
 *    on tap does not also navigate behind the menu it just opened
 *  - the platform's right-click equivalent, because a context menu that only
 *    answers to a finger is missing on every desktop viewport this library also
 *    ships to (D003 ruled the long-press and right-click paths one variant)
 *  - one haptic pulse at the threshold, which is the only signal the user gets
 *    that the hold worked before the menu paints
 *
 * It does NOT own the menu. The menu is `ui/dropdown-menu`, composed by the
 * host in the ordinary controlled way (`open` / `onOpenChange`), and the
 * keyboard path to it is a real `DropdownMenuTrigger` the host renders. A menu
 * reachable only by holding a finger down does not exist for a keyboard user,
 * and that is not a degradation this hook can paper over from in here.
 */

/**
 * The one number this interaction is, plus the one it borrows.
 *
 * Stated in the same two classes `lib/gestures` uses — PLATFORM for a value the
 * platform documents, HOS7 for one of ours — and `use-long-press.test.ts`
 * requires the class to be written down, for the reason that file gives: a
 * borrowed number and an invented one are indistinguishable once typed, and the
 * invented one is the one that must not be defended as though a spec required
 * it.
 *
 * Not in `lib/gestures` with the other six, and this is worth a sentence
 * because that is where a reader will look for it: GESTURE holds the physics of
 * a gesture that FOLLOWS a finger (thresholds in px, velocities, damping),
 * where this is a duration, and `use-press-repeat` already established that a
 * hold's timing lives with the hook that implements it. If a second consumer of
 * a long-press duration ever appears, that is the moment to move it, not now.
 */
export const LONG_PRESS = {
  /**
   * Milliseconds a press must be held before it fires.
   *
   * PLATFORM: the platform's long-press gesture recognises at 500ms by default,
   * and the two mobile platforms this library is measured against sit either
   * side of it (iOS Haptic Touch at about 0.5s, Android's system default
   * nearer 0.8s). 500 is also what this project's own mobile-UX audit
   * recommended for the web implementation before any of it was built
   * (Plan-001 attachment, AGUI audit §10.2a).
   *
   * Do not read the 400 in `use-press-repeat`'s STEPPER_PRESS_CADENCE as a
   * sibling of this. That one is a lead-in before an auto-repeat starts and has
   * no source at all: it is stated in `contracts/_specs.json`, which
   * `contracts/stepper.md` is generated from, which the hook's own comment then
   * cites as its authority — so the chain closes on itself, and the legacy
   * counter it was ported from implements no hold-to-repeat whatsoever. Filed
   * rather than changed; a number nobody has felt should not be swapped for a
   * borrowed one just to make the two agree.
   */
  threshold: 500,
  /**
   * Movement (px) that cancels the hold.
   *
   * HOS7 by construction rather than by choice — it is `GESTURE.directionLockThreshold`
   * read symbolically, so it is the platform's 5vp for as long as that is. The
   * two decide the same question from opposite sides: past this distance a drag
   * has committed to an axis and belongs to the scroller or the row swipe, and
   * the same instant is when this press stops being a press. Two independent
   * numbers here would mean a window in which both a scroll and a menu are
   * live, which is the defect, not the tuning.
   */
  moveTolerance: GESTURE.directionLockThreshold,
} as const;

/** Where the press was, so a host can hand the point to whatever it opens. */
export interface LongPressDetail {
  /** Viewport coordinates of the press that fired. */
  x: number;
  y: number;
  /** `touch` / `pen` / `mouse`, or `mouse` for the right-click path. */
  pointerType: string;
  /** True when this came from the platform's right-click equivalent, not a held press. */
  fromContextMenu: boolean;
}

export interface UseLongPressParameters {
  /** Fires once, at the threshold. Never mid-press, never twice for one press. */
  onLongPress: (detail: LongPressDetail) => void;
  /** No gesture at all while disabled. */
  disabled?: boolean;
  /** Override the hold duration. Defaults to `LONG_PRESS.threshold`. */
  threshold?: number;
  /** Override the cancel distance. Defaults to `LONG_PRESS.moveTolerance`. */
  moveTolerance?: number;
  /**
   * A press that starts inside something matching this selector is not this
   * element's press. The default covers the general case — a control nested in
   * the pressed surface owns its own press — and a host overrides it when its
   * PRIMARY tap target is itself a control that covers the surface, which is
   * the shape `attachment` has: an invisible full-card trigger over the tile,
   * with the remove button above that. There the default would refuse every
   * press on the card, so the host names its action slot instead.
   *
   * A selector rather than a ref list because the check runs on the press's
   * actual target, which is whatever the caller composed — the host cannot hold
   * a ref to it.
   */
  ignoreWithin?: string;
  /** Test seam. */
  haptic?: (type: HapticType) => void;
}

/**
 * Handlers to spread on the pressed surface. `onClickCapture` is in the set and
 * is load-bearing: it runs before the same element's own `onClick`, which is
 * the only place a completed hold can stop the tap it is about to become.
 */
export interface LongPressHandlers {
  onClickCapture: (event: ReactMouseEvent) => void;
  onContextMenu: (event: ReactMouseEvent) => void;
  onPointerCancel: (event: ReactPointerEvent) => void;
  onPointerDown: (event: ReactPointerEvent) => void;
  onPointerLeave: (event: ReactPointerEvent) => void;
  onPointerMove: (event: ReactPointerEvent) => void;
  onPointerUp: (event: ReactPointerEvent) => void;
}

export interface UseLongPress {
  handlers: LongPressHandlers;
  /**
   * True from pointerdown until the press ends, either way.
   *
   * State rather than a ref because a host stamps it as `data-pressing` and
   * hangs two things off it that must exist for the WHOLE press and not a frame
   * of it: `user-select: none`, so the platform's own text-selection gesture —
   * which arms at roughly this same threshold — does not select a paragraph out
   * from under the menu, and the press dip, which is the only feedback the user
   * has that the hold is being counted.
   */
  pressing: boolean;
}

/**
 * What a surface being held has to stop doing, as a class string because three
 * components need the same two and a fourth will need them unchanged.
 *
 * Lives with the hook rather than in one of the three components, so the third
 * one does not import it from the first: `bubble` reaching into `list` for a
 * class string is a dependency between two components that have nothing to do
 * with each other.
 *
 * Both are scoped to `data-[pressing]` by the hosts rather than applied at rest.
 * At rest a bubble is text a reader should be able to select and a row is text
 * the platform's own callout should still reach; it is only DURING a hold that
 * the platform's text-selection gesture — which arms at roughly this same
 * threshold — would select a paragraph out from under the menu.
 *
 * `-webkit-touch-callout` is separate from `onContextMenu` and not redundant
 * with it: iOS's callout is not a contextmenu event, so preventing that one does
 * not stop this one. It is a SECOND menu racing ours off the same press.
 */
export const PRESSING_SUPPRESSIONS =
  "data-[pressing]:select-none data-[pressing]:[-webkit-touch-callout:none]";

/** Controls that own their own press, and so are not the surface's press. */
const INTERACTIVE_WITHIN = "a,button,input,select,textarea,[role=button],[role=link],[role=menuitem]";

export function useLongPress({
  onLongPress,
  disabled = false,
  threshold = LONG_PRESS.threshold,
  moveTolerance = LONG_PRESS.moveTolerance,
  ignoreWithin = INTERACTIVE_WITHIN,
  haptic = fireHaptic,
}: UseLongPressParameters): UseLongPress {
  // Refs, not deps: a callback re-created every render must not resubscribe the
  // global listener or restart the timer mid-hold. `use-press-repeat` takes the
  // same shape for the same reason.
  const paramsRef = useRef({ onLongPress, disabled, threshold, moveTolerance, ignoreWithin, haptic });
  paramsRef.current = { onLongPress, disabled, threshold, moveTolerance, ignoreWithin, haptic };

  const [pressing, setPressing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const originRef = useRef<{ x: number; y: number } | null>(null);
  // Whether THIS press already fired. Read by the click swallow and cleared
  // there, so the suppression lasts exactly one click and a later tap on the
  // same row still navigates.
  const firedRef = useRef(false);
  const releaseGlobalRef = useRef<(() => void) | null>(null);

  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    originRef.current = null;
    if (releaseGlobalRef.current) {
      releaseGlobalRef.current();
      releaseGlobalRef.current = null;
    }
    setPressing(false);
  }, []);

  // Unmounting mid-hold must not leave a timer holding a reference to a
  // callback that will fire into a gone component.
  useEffect(() => cancel, [cancel]);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent) => {
      const params = paramsRef.current;
      if (params.disabled) return;
      // Primary button only. `button` is 0 for touch and pen too; a middle-click
      // or a stylus barrel press is not a long press.
      if (event.button !== 0) return;
      const target = event.target;
      if (
        params.ignoreWithin &&
        target instanceof Element &&
        target.closest(params.ignoreWithin) !== null &&
        // The bound element itself matching the selector is the normal case —
        // a list row's target IS a button. Only a press that starts on a
        // control BELOW the surface belongs to that control.
        target.closest(params.ignoreWithin) !== event.currentTarget
      ) {
        return;
      }

      originRef.current = { x: event.clientX, y: event.clientY };
      setPressing(true);
      firedRef.current = false;

      // A release anywhere ends the press. Without this, a finger that lifts
      // outside the element leaves `pressing` stuck on and the timer running,
      // and the menu opens some time after the user let go.
      if (typeof window !== "undefined") {
        const onGlobalEnd = () => cancel();
        window.addEventListener("pointerup", onGlobalEnd);
        window.addEventListener("pointercancel", onGlobalEnd);
        releaseGlobalRef.current = () => {
          window.removeEventListener("pointerup", onGlobalEnd);
          window.removeEventListener("pointercancel", onGlobalEnd);
        };
      }

      const { pointerType } = event;
      const point = { x: event.clientX, y: event.clientY };
      timerRef.current = setTimeout(() => {
        const live = paramsRef.current;
        timerRef.current = null;
        if (live.disabled) return;
        firedRef.current = true;
        // The buzz comes before the callback, not after: the callback opens an
        // overlay, and a pulse that lands after the paint reads as a response
        // to the menu rather than to the hold.
        live.haptic("medium");
        live.onLongPress({ ...point, pointerType, fromContextMenu: false });
        // The press is over as an interaction even though the finger is still
        // down — the dip releases and selection is allowed again, because from
        // here the overlay owns the pointer.
        setPressing(false);
      }, params.threshold);
    },
    [cancel],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent) => {
      const origin = originRef.current;
      if (origin === null) return;
      // `lockAxis` rather than a hand-written distance test: the answer to "has
      // this movement committed to an axis" has exactly one implementation in
      // this library, and a second one here would be a second threshold to keep
      // in step. Any committed axis cancels — a vertical commit is the list
      // scrolling, a horizontal one is the row swipe, and neither is a press.
      if (lockAxis(event.clientX - origin.x, event.clientY - origin.y, paramsRef.current.moveTolerance) !== null) {
        cancel();
      }
    },
    [cancel],
  );

  const onContextMenu = useCallback((event: ReactMouseEvent) => {
    const params = paramsRef.current;
    if (params.disabled) return;
    // Two jobs in one handler, and the second is the reason the first is not
    // enough on its own. Suppressing the platform's own menu is required
    // whatever happens next: on a touch device the callout fires from the same
    // hold this hook is timing, so leaving it alone means the system menu and
    // ours race. Opening ours is D003's ruling that the long-press and
    // right-click paths are one variant of one component, which also makes this
    // the only path a mouse has — nobody holds a mouse button down for half a
    // second.
    event.preventDefault();
    cancel();
    firedRef.current = true;
    params.onLongPress({
      x: event.clientX,
      y: event.clientY,
      pointerType: "mouse",
      fromContextMenu: true,
    });
  }, [cancel]);

  const onClickCapture = useCallback((event: ReactMouseEvent) => {
    if (!firedRef.current) return;
    firedRef.current = false;
    // Both halves. `preventDefault` stops an `<a>` navigating; `stopPropagation`
    // stops the React onClick on this element and every ancestor, which is
    // where a row's own handler lives. Neither alone is sufficient and the pair
    // is exactly the tap that the completed hold has already answered.
    event.preventDefault();
    event.stopPropagation();
  }, []);

  return {
    handlers: {
      onClickCapture,
      onContextMenu,
      onPointerCancel: cancel,
      onPointerDown,
      onPointerLeave: cancel,
      onPointerMove,
      onPointerUp: cancel,
    },
    pressing,
  };
}
