import {
  createContext,
  useContext,
  type KeyboardEvent as ReactKeyboardEvent,
  type FocusEvent as ReactFocusEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"

import type { MotionValue } from "framer-motion"

/**
 * The reorder channel — an INTERNAL seam between `List` and the two parts that
 * take part in a drag: the row and its handle.
 *
 * It exists for the same structural reason `list-media-context` does: the
 * competition between a row's other gestures (vertical scroll, `SwipeAction`'s
 * horizontal drag, the 500ms hold) can only be arbitrated in one place, and
 * that place is the list, which owns the rows' geometry. A row cannot measure
 * its siblings and must not be the second copy of the axis rules in
 * `lib/gestures`.
 *
 * Two levels, deliberately:
 *
 *   List  → {@link ListReorderScope}   what the whole list can offer (one per `List`)
 *   Row   → {@link ListReorderRow}     what one row is allowed to do right now
 *
 * A row is given the second only when it can actually be reordered — it has a
 * `reorderId`, it is not `disabled`, and its `List` declared `onReorder`. A
 * handle with no row context renders as an inert button rather than as a
 * gesture that would fail halfway; the development warning in `list.tsx` names
 * the row that is in that state.
 *
 * Every row REGISTERS, movable or not. The event's `from` / `to` are indices
 * into the caller's array, and that array contains the rows that cannot move:
 * leaving one out of the measurement would make `arrayMove(from, to)` shift
 * somebody else's record. A row with no `reorderId` therefore registers under
 * an auto key it never reports.
 *
 * Nothing here is exported from the registry item: the file ships because
 * `ui/list.tsx` imports it, and its exports are for that file alone.
 */

/** Which gesture starts a drag. `handle` is the default; `long-press` holds the whole row. */
export type ListDragActivation = "handle" | "long-press"

/** What a row hands the list so the engine can measure it and move it. */
export interface ListReorderRegistration {
  /**
   * The row's `<li>`. A getter rather than the node, because a re-render may
   * swap the element (a list that changes its own markup) and a captured node
   * would then be measured at a position nothing is drawn at.
   */
  element: () => HTMLLIElement | null
  /**
   * The row's own vertical offset. Per row, not per list: the dragged row is
   * the only one whose position follows a finger, and a single shared value
   * would translate every row at once.
   */
  offsetY: MotionValue<number>
  /**
   * Whether this row can be picked up. Rows that cannot (a `disabled` row, or
   * one without a `reorderId`) still REGISTER: they occupy an index in the
   * caller's array, and an index that skips them would move the wrong record.
   */
  movable: boolean
}

/** What a `List` offers its rows. Read by `ListItem`, never by a caller. */
export interface ListReorderScope {
  /** True when the list declared `onReorder`; false leaves every row exactly as it was. */
  enabled: boolean
  activation: ListDragActivation
  /** The row lifted by a pointer drag, or null. */
  activeId: string | null
  /** The row owned by a keyboard session, or null. */
  keyboardId: string | null
  /** True once a pointer drag has crossed at least one row — the raised shadow tier. */
  crossed: boolean
  /** Signed px a row must travel to open the gap at the current target. 0 when it must not move. */
  shiftFor: (id: string) => number
  registerRow: (id: string, registration: ListReorderRegistration) => () => void
  beginPointerDrag: (id: string, origin: { pointerId: number; clientY: number }) => void
  handleKeyDown: (id: string, event: ReactKeyboardEvent<HTMLElement>) => void
  handleBlur: (id: string, element: HTMLElement) => void
}

/** What one row is allowed to do, handed to its `ListItemDragHandle`. */
export interface ListReorderRow {
  id: string
  /** This row is the one lifted under the pointer. */
  active: boolean
  /** This row is the one a keyboard session owns. */
  keyboardActive: boolean
  /** Signed px this row must travel to make room, from the list's layout state. */
  shift: number
  /** True when the row's own `disabled` prop is set — its handle goes inert. */
  disabled: boolean
  beginPointerDrag: (event: ReactPointerEvent<HTMLElement>) => void
  onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void
  onBlur: (event: ReactFocusEvent<HTMLElement>) => void
}

const ListReorderScopeContext = createContext<ListReorderScope | null>(null)
const ListReorderRowContext = createContext<ListReorderRow | null>(null)

/** The list-level channel, or null outside a reorderable `List`. */
export function useListReorderScope(): ListReorderScope | null {
  return useContext(ListReorderScopeContext)
}

/** The row-level channel, or null on a row that cannot be reordered. */
export function useListReorderRow(): ListReorderRow | null {
  return useContext(ListReorderRowContext)
}

/** Rendered by `List` around its `<ul>`. Carries the value and nothing else. */
export function ListReorderScopeProvider({
  children,
  value,
}: {
  children: ReactNode
  value: ListReorderScope
}) {
  return (
    <ListReorderScopeContext.Provider value={value}>{children}</ListReorderScopeContext.Provider>
  )
}

/** Rendered by `ListItem` around a reorderable row. */
export function ListReorderRowProvider({
  children,
  value,
}: {
  children: ReactNode
  value: ListReorderRow
}) {
  return <ListReorderRowContext.Provider value={value}>{children}</ListReorderRowContext.Provider>
}
