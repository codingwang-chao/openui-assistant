import { createContext, useContext, type ReactNode } from "react"

/**
 * The media slot's context (Plan-043 A5) — an INTERNAL seam, not a public API.
 *
 * The defect this exists to close (#148): a caller drops an `IconTile` into a
 * `ListItemMedia` without writing `size`, the tile takes its own ladder's 48px
 * default, and the row renders "the plate is too small, the glyph too big"
 * — across two generated apps, three times. The slot already knows what box it
 * is; the tile does not. So the slot publishes itself, and the two components
 * whose ladders the slot has an opinion about (IconTile, Avatar) read it when
 * — only when — their own `size` prop is omitted. An explicit size always
 * wins, silently and forever: the context is a DEFAULT, not a clamp.
 *
 * Why this file is a lib and not part of ui/list.tsx: IconTile and Avatar must
 * not import `ui/list.tsx` back — a row is not allowed to sit in the
 * dependency closure of every project that installs a tile or an avatar.
 * The variant union is therefore mirrored here as a closed type; ui/list.tsx's
 * public union is structurally identical, and the one direction of import
 * (list → lib) is what keeps them from forking unnoticed — the lib's type is
 * the narrower fact, the component's union is the published one.
 *
 * `auto` deliberately provides NO default: the whole point of that slot is
 * media that brings its own geometry, and a slot-sized tile inside it would
 * be the clamp this context refuses to be. dot/badge are smaller than any
 * ladder rung and publish nothing for the same reason — the context has
 * opinions about exactly the pairings the truth pins (24 tile in the 24 slot,
 * 40 avatar in the avatar slot, 48 image in the image slot).
 */

/** The media slot's own variant union, mirrored internally. See the note above. */
export type ListMediaSlotVariant =
  | "default"
  | "dot"
  | "badge"
  | "avatar"
  | "image"
  | "auto"

const ListMediaSlotContext = createContext<ListMediaSlotVariant | null>(null)

/** The slot a sizing-capable child is sitting in, or null outside any slot. */
export function useListMediaSlot(): ListMediaSlotVariant | null {
  return useContext(ListMediaSlotContext)
}

/**
 * Wraps a media slot's children. Rendered by `ListItemMedia` alone — the
 * provider is exported for the component's own file, not for callers, and it
 * carries no behaviour beyond the value.
 */
export function ListMediaSlotProvider({
  children,
  variant,
}: {
  children: ReactNode
  variant: ListMediaSlotVariant
}) {
  return <ListMediaSlotContext.Provider value={variant}>{children}</ListMediaSlotContext.Provider>
}

/**
 * The EXPLICIT over-tier table (Plan-043 A5) — the pairings a slot refuses
 * when the caller wrote a size out. `null` (key absent) means the slot has no
 * opinion for that component: `auto` never has one, and the small slots have
 * no rung to name.
 *
 * This is the ONE table. The development runtime reads it here, and the
 * `hos7/list-media-size-compatible` ESLint rule carries a copy that
 * `packages/eslint-plugin-hos7/tests/rules.test.js` holds against this
 * original — the same discipline list.tsx's DELEGATING_TRIGGERS regex uses,
 * because this file ships into consuming projects (which cannot import the
 * plugin back) while the plugin must not depend on repo source.
 */
export const LIST_MEDIA_SIZE_COMPAT: Readonly<
  Record<"IconTile" | "Avatar", Partial<Record<ListMediaSlotVariant, readonly string[]>>>
> = {
  IconTile: {
    default: ["xs"],
  },
  Avatar: {
    avatar: ["default"],
    image: ["lg"],
  },
}

/**
 * Whether an EXPLICIT size is one the slot has ruled out. `null` means no
 * verdict: the slot has no opinion about this component, or the size/slot is
 * not statically present. A verdict is returned only when both the slot and
 * the size are known — never a guess.
 */
export function incompatibleListMediaSize(
  component: keyof typeof LIST_MEDIA_SIZE_COMPAT,
  slot: ListMediaSlotVariant | null,
  size: string | undefined,
): boolean | null {
  if (size === undefined || slot === null) return null
  const allowed = LIST_MEDIA_SIZE_COMPAT[component][slot]
  if (allowed === undefined) return null
  return !allowed.includes(size)
}
