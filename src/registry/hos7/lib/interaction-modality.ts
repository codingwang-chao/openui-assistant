import { useEffect } from "react";

/**
 * Which modality the user is currently driving the page with.
 *
 * ## Why this exists at all
 *
 * The focus box is an ACCESSIBILITY affordance in this design system, not a
 * general "you clicked me" acknowledgement — a mouse or a finger already told
 * the user where the press landed. Every one of the library's 45 focus rings is
 * spelled `focus-visible:`, so for buttons, chips and links CSS alone already
 * gets this right: `:focus-visible` is false when a `<button>` is clicked.
 *
 * Text inputs are the platform-level exception. The CSS spec requires that an
 * element "which supports keyboard input" always matches `:focus-visible`
 * whenever it is focused, because the very next thing that happens is typing —
 * and Chromium and WebKit both implement it that way (measured: clicking an
 * `<input>` matches `:focus-visible`, clicking a `<button>` does not). So on a
 * text field the pseudo-class cannot distinguish "focused by pointer" from
 * "focused by keyboard", and the only way to tell them apart is to remember
 * which device the user last touched.
 *
 * That memory is what this module is: a ref-counted listener pair that
 * publishes the current modality as an attribute on the document element (or,
 * for a surface-scoped target, on that surface root), so components can branch
 * on it in plain CSS — no context, no re-render, no per-component state to keep
 * in sync.
 *
 * It is deliberately library-level rather than private to `input`: nothing
 * about the question is about text fields, and the next component that needs
 * "was this pointer or keyboard" must not grow a second, subtly different copy.
 */
export type InteractionModality = "keyboard" | "pointer";

/**
 * The published answer, set on `document.documentElement`. Components read it
 * as an ancestor selector — `html[data-interaction-modality=pointer] &:focus`.
 */
export const INTERACTION_MODALITY_ATTRIBUTE = "data-interaction-modality";

/**
 * The keys that mean "this user is navigating", and therefore the keys that
 * flip the modality back to `keyboard`.
 *
 * This is an ALLOWLIST, and that is the whole point of it. The obvious
 * implementation — every keydown that is not a bare modifier counts as
 * keyboard, which is what React Aria does — is wrong here: a user who clicks
 * into a field and starts typing would flip the modality on the first
 * character and watch a focus box appear under their own hands. So typing is
 * not navigation, and only the keys that move or activate focus are listed.
 */
const NAVIGATION_KEYS = new Set([
  "Tab",
  "Escape",
  "Enter",
  " ",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
]);

/**
 * The only two keys that still mean "navigate" once the event lands inside
 * something that takes text.
 *
 * Everything else in the allowlist above is text EDITING in that context, not
 * navigation: Space types a space, Enter inserts a newline, and the arrows,
 * Home/End and PageUp/PageDown all move the caret within the value. Tab and
 * Escape are the exceptions because neither one can be typed — they leave the
 * field, which is exactly the moment a focus ring becomes wanted again.
 *
 * The first version of this file listed only Enter and Space, and that was a
 * real defect rather than an omission of edge cases: click into a field (no
 * ring, correct), press an arrow to move the caret, and the ring appeared
 * under the user's own hands — the precise failure mode the comment above
 * claims this allowlist exists to prevent. The unit test asserted the broken
 * behaviour as correct, so nothing caught it.
 *
 * Stated as "what still counts" rather than "what is exempt" so that adding a
 * key to NAVIGATION_KEYS later defaults to the safe side inside text fields.
 */
const FOCUS_MOVING_KEYS = new Set(["Tab", "Escape"]);

/**
 * `<input>` types that take no text — for these, Space activates the control
 * the way it does on a button, so it stays a navigation key.
 */
const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

function isTextEntryTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element || typeof element.tagName !== "string") return false;
  if (element.isContentEditable) return true;
  if (element.tagName === "TEXTAREA") return true;
  if (element.tagName !== "INPUT") return false;
  return !NON_TEXT_INPUT_TYPES.has((element as HTMLInputElement).type);
}

/** Whether a keydown should be read as "the user is navigating by keyboard". */
export function isKeyboardModalityEvent(event: KeyboardEvent): boolean {
  if (!NAVIGATION_KEYS.has(event.key)) return false;
  if (!FOCUS_MOVING_KEYS.has(event.key) && isTextEntryTarget(event.target)) return false;
  return true;
}

/**
 * The initial modality is `keyboard`, and that is a deliberately CONSERVATIVE
 * choice rather than a neutral one.
 *
 * Before the first event there is no evidence either way, and the two wrong
 * answers are not equally wrong: guessing `pointer` hides the focus indicator
 * from a keyboard or screen-reader user until they happen to press a key that
 * this module recognises, while guessing `keyboard` shows a focus box to a
 * mouse user for the length of one interaction at most — the pointerdown that
 * focuses anything arrives before the focus does, so in practice the box never
 * paints. The failure that costs an assistive-technology user their place on
 * the page is the one not to risk.
 *
 * It is also the right answer during server rendering, where there is no
 * document to read and no interaction to have happened yet.
 */
let modality: InteractionModality = "keyboard";

interface Tracker {
  count: number;
  detach: () => void;
}

/**
 * What the attribute can be published on.
 *
 * A `Document` is the default and the only form that existed first: the
 * attribute lands on its `<html>`. An element is the surface-scoped form used
 * by `OverlayRoot`: an isolated preview, a phone frame or an iframe body owns
 * its own modality, and publishing on the host's document element would make
 * a field inside the surface read the host page's answer.
 */
export type InteractionModalityTarget = Document | HTMLElement;

/**
 * One entry per tracked target, and a target rather than a module-global
 * singleton because the component may not live in the top-level document — a
 * component test harness mounts inside an iframe, and the attribute has to land
 * on the `<html>` that is an ancestor of the component or the CSS never
 * matches. An element target is the surface-scoped case above.
 */
const trackers = new Map<InteractionModalityTarget, Tracker>();

function ownDocument(): Document | undefined {
  return typeof document === "undefined" ? undefined : document;
}

/**
 * Structural, not `instanceof`: an iframe's `Document` comes from another
 * realm, so the constructor check fails for exactly the case this module has
 * to support.
 */
function isDocument(target: InteractionModalityTarget): target is Document {
  return target.nodeType === 9;
}

function publish(target: InteractionModalityTarget, next: InteractionModality): void {
  if (isDocument(target)) target.documentElement.setAttribute(INTERACTION_MODALITY_ATTRIBUTE, next);
  else target.setAttribute(INTERACTION_MODALITY_ATTRIBUTE, next);
}

function setModality(next: InteractionModality): void {
  if (modality === next) return;
  modality = next;
  for (const target of trackers.keys()) publish(target, next);
}

/** The current modality. `keyboard` before any interaction, and under SSR. */
export function getInteractionModality(): InteractionModality {
  return modality;
}

function release(target: InteractionModalityTarget): void {
  const tracker = trackers.get(target);
  if (!tracker) return;
  tracker.count -= 1;
  if (tracker.count > 0) return;
  trackers.delete(target);
  tracker.detach();
}

/**
 * Start publishing the modality on `target`, and return the disposer.
 *
 * A `Document` publishes on its document element and listens on the document,
 * which is the original behaviour and the default. An element publishes and
 * listens on that element instead: interactions inside the surface are heard
 * even when nothing tracks the surrounding document, and the attribute sits on
 * the surface root the CSS and the components inside it can read. The modality
 * itself is still the module's single shared answer, exactly as it is across
 * documents today, so a change heard by any tracker is published on every
 * tracked target.
 *
 * Ref-counted: however many components ask for the same target, the listeners
 * are installed once and removed when the last of them lets go. The returned
 * disposer is idempotent, so a double cleanup cannot decrement the count twice
 * and tear the listeners out from under everyone else.
 *
 * Listens in the capture phase so a component that calls `stopPropagation` on
 * its own keydown cannot blind the tracker.
 *
 * Safe with no DOM: under SSR it does nothing and hands back a no-op.
 */
export function trackInteractionModality(
  target: InteractionModalityTarget | undefined = ownDocument(),
): () => void {
  if (!target) return () => {};

  const existing = trackers.get(target);
  if (existing) {
    existing.count += 1;
  } else {
    const onPointerDown = () => setModality("pointer");
    // Typed as `Event` because the union target (Document | HTMLElement)
    // resolves `addEventListener` to the element overload, whose listener
    // takes an `Event`. The runtime event is a KeyboardEvent by construction.
    const onKeyDown = (event: Event) => {
      if (isKeyboardModalityEvent(event as KeyboardEvent)) setModality("keyboard");
    };
    target.addEventListener("pointerdown", onPointerDown, true);
    target.addEventListener("keydown", onKeyDown, true);
    trackers.set(target, {
      count: 1,
      detach() {
        target.removeEventListener("pointerdown", onPointerDown, true);
        target.removeEventListener("keydown", onKeyDown, true);
        if (isDocument(target)) target.documentElement.removeAttribute(INTERACTION_MODALITY_ATTRIBUTE);
        else target.removeAttribute(INTERACTION_MODALITY_ATTRIBUTE);
      },
    });
    publish(target, modality);
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    release(target);
  };
}

/**
 * Keep the modality attribute published for as long as the calling component is
 * mounted.
 *
 * Returns nothing on purpose: the answer is delivered through CSS, so a
 * modality change repaints without re-rendering a single component.
 */
export function useInteractionModality(): void {
  useEffect(() => trackInteractionModality(), []);
}
