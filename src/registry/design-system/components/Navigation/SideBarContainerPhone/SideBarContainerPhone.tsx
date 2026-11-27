import type { ComponentPropsWithoutRef } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { Aibottombar } from "@/registry/design-system/components/Publis/Aibottombar"
import { StatusBar } from "@/registry/design-system/components/Publis/StatusBar"
import { cn } from "@/registry/design-system/lib/utils"

import "@/registry/design-system/styles/harmony-heiti-fallback.css"
import "./side-bar-container-phone.css"

export interface SideBarContainerPhoneProps
  extends ComponentPropsWithoutRef<"aside"> {}

/**
 * Pixso `SideBarContainer-Phone` (5621:1).
 * The source node has no exposed root-level variant properties.
 */
export function SideBarContainerPhone({
  className,
  ...props
}: SideBarContainerPhoneProps) {
  return (
    <div className="hm-side-bar-container-phone">
      <div aria-hidden="true" className="hm-side-bar-container-phone__phone">
        <StatusBar {...{ "Color Mode": "Light" }} />
        <Aibottombar {...{ "Color Mode": "Light" }} />
      </div>
      <div aria-hidden="true" className="hm-side-bar-container-phone__scrim" />
      <aside
        aria-label="Side bar"
        className={cn("hm-side-bar-container-phone__panel", className)}
        {...props}
      >
        <header className="hm-side-bar-container-phone__title-bar">
          <button
            aria-label="Open navigation"
            className="hm-side-bar-container-phone__icon-button"
            type="button"
          >
            <HMSymbolIcon name="open_sidebar" size={24} />
          </button>
        </header>

        <div className="hm-side-bar-container-phone__subheader">
          <span className="hm-side-bar-container-phone__subheading-text">
            Subheading
          </span>
          <HMSymbolIcon
            className="hm-side-bar-container-phone__subheader-arrow"
            name="chevron_down"
            size={24}
          />
        </div>

        <button
          className="hm-side-bar-container-phone__add-list"
          type="button"
        >
          <span className="hm-side-bar-container-phone__icon-button">
            <HMSymbolIcon name="plus" size={24} />
          </span>
          <span className="hm-side-bar-container-phone__add-list-text">
            Add list
          </span>
        </button>
      </aside>
    </div>
  )
}
