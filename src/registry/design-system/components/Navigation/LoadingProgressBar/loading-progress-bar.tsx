import type { HTMLAttributes } from "react"

import { cn } from "@/registry/design-system/lib/utils"

import "./loading-progress-bar.css"

const loadingProgressBarSegments = [0, 1, 2, 3, 4] as const

interface LoadingProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /**
   * Pixso visible override: title.
   * The source node defines this prop but the selected progress bar does not render title text.
   * @default true
   */
  title?: boolean
  /**
   * Pixso visible override: Description.
   * The source node defines this prop but the selected progress bar does not render description text.
   * @default true
   */
  Description?: boolean
}

function LoadingProgressBar({
  title = true,
  Description = true,
  className,
  ...props
}: LoadingProgressBarProps) {
  return (
    <div
      aria-label="Loading progress"
      aria-valuemax={loadingProgressBarSegments.length}
      aria-valuemin={0}
      aria-valuenow={1}
      className={cn("hm-loading-progress-bar", className)}
      data-description-visible={Description}
      data-title-visible={title}
      role="progressbar"
      {...props}
    >
      {loadingProgressBarSegments.map((segment) => (
        <span
          aria-hidden="true"
          className="hm-loading-progress-bar__segment"
          data-active={segment === 0}
          key={segment}
        />
      ))}
    </div>
  )
}

export { LoadingProgressBar, loadingProgressBarSegments }
export type { LoadingProgressBarProps }
