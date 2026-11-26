import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * `max-w-content` — and any future --container-* utility registered in @theme —
 * is a NAMED max-width utility, not an arbitrary value, so stock tailwind-merge
 * does not know it belongs to the max-width group: a variant's `max-w-[156px]`
 * or a caller's `max-w-*` would fail to override it, and card's sm tile
 * regressed to the base 328 ceiling exactly this way. Teach the merge the
 * --container-* names so cn() resolves them like any other max-w-* utility.
 */
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "max-w": [{ "max-w": ["content"] }] } },
});

/**
 * Merge class names with Tailwind conflict resolution.
 *
 * Every component composes its classes through `cn(variants({...}), className)`
 * so a caller-supplied className deterministically overrides the default one.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
