import type { HTMLAttributes } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"

interface WifiIconProps extends HTMLAttributes<HTMLSpanElement> {
  Flux?: boolean
}

function WifiIcon({ Flux = false, style, ...props }: WifiIconProps) {
  return (
    <HMSymbolIcon
      data-flux={Flux || undefined}
      name="wifi"
      size={16}
      style={{
        width: "15.3442px",
        height: "12px",
        ...style,
      }}
      {...props}
    />
  )
}

export { WifiIcon }
export type { WifiIconProps }
