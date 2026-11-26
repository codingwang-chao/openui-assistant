/**
 * Base UI Drawer re-export.
 *
 * One file per package, deliberately: a single barrel would put every
 * primitive package into the dependency closure of every component, so
 * installing a plain Button would demand the whole set — and fail wherever the
 * target project does not carry them all.
 *
 * This directory is the migration seam. Sheet moved off the Radix dialog
 * primitive onto Base UI's Drawer here (D002 decision 4): the Drawer carries
 * the native swipe-to-dismiss gesture, snap points and virtual-keyboard
 * handling that the hand-written drag hook used to approximate. Swapping the
 * behavior base is a rewrite of this file plus the component's thin style
 * layer, not of the component tree.
 *
 * Base UI ships every part under a single `Drawer` namespace, so consume it as:
 *   import { Drawer } from "./drawer-primitive";
 *   <Drawer.Root>…<Drawer.Popup>…</Drawer.Root>
 */
export * from "@base-ui/react/drawer"
