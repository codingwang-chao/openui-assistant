import type { ChangeEvent, HTMLAttributes, KeyboardEvent } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { FloatingSearchPhone } from "@/registry/design-system/components/Input/FloatingSearchPhone"
import { IconButton } from "@/registry/design-system/components/Publis/IconButton"
import { cn } from "@/registry/design-system/lib/utils"

import type { FloatingSearchSecondPagePhoneOpacity } from "./floating-search-second-page-phone.constants"
import "./floating-search-second-page-phone.css"
import type { FloatingSearchPhoneSearch, FloatingSearchPhoneState } from "@/registry/design-system/components/Input/FloatingSearchPhone/floating-search-phone.constants"

export interface FloatingSearchSecondPagePhoneProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  通透度?: FloatingSearchSecondPagePhoneOpacity
  文本?: string
  显示扫描?: boolean
  显示清除?: boolean
  显示光标?: boolean
  占位?: boolean
  search?: FloatingSearchPhoneSearch
  状态?: FloatingSearchPhoneState
  onBackClick?: () => void
  onSearchClick?: () => void
  onScanClick?: () => void
  onClearClick?: () => void
  onSearch?: (value: string) => void
}

function FloatingSearchSecondPagePhone({
  通透度 = "标准",
  文本 = "Music",
  显示扫描 = true,
  显示清除 = true,
  显示光标 = true,
  占位 = false,
  search = "OFF",
  状态,
  onBackClick,
  onSearchClick,
  onScanClick,
  onClearClick,
  onSearch,
  className,
  ...props
}: FloatingSearchSecondPagePhoneProps) {
  const handleActionKeyDown = (callback?: () => void) => (event: KeyboardEvent) => {
    if (!callback) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      callback()
    }
  }

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.value === "") onClearClick?.()
  }

  return (
    <div
      className={cn("hm-floating-search-second-page-phone", className)}
      data-opacity={通透度}
      data-has-scan={显示扫描 ? "true" : "false"}
      data-placeholder={占位 ? "true" : "false"}
      {...props}
    >
      <IconButton
        Icon={1}
        aria-label="返回"
        className="hm-fssp__button hm-fssp__button--back"
        glyphNodes={[<BackIcon key="back" />]}
        onClick={onBackClick}
        onKeyDown={handleActionKeyDown(onBackClick)}
        role="button"
        tabIndex={onBackClick ? 0 : -1}
        通透度={mapIconButtonOpacity(通透度)}
        尺寸={40}
      />

      <FloatingSearchPhone
        Search={search}
        className={cn(
          "hm-fssp__search",
          !显示清除 && "hm-fssp__search--hide-clear",
          !显示光标 && "hm-fssp__search--hide-caret",
        )}
        defaultValue={占位 ? undefined : 文本}
        onChange={handleSearchChange}
        onClick={onSearchClick}
        onSearch={onSearch}
        placeholder={占位 ? 文本 : undefined}
        状态={状态}
        通透度={通透度}
      />

      {显示扫描 ? (
        <IconButton
          Icon={1}
          aria-label="扫描"
          className="hm-fssp__button hm-fssp__button--scan"
          glyphNodes={[<ScanIcon key="scan" />]}
          onClick={onScanClick}
          onKeyDown={handleActionKeyDown(onScanClick)}
          role="button"
          tabIndex={onScanClick ? 0 : -1}
          通透度={mapIconButtonOpacity(通透度)}
          尺寸={40}
        />
      ) : null}
    </div>
  )
}

function mapIconButtonOpacity(通透度: FloatingSearchSecondPagePhoneOpacity) {
  switch (通透度) {
    case "标准":
      return "材质-标准"
    case "强":
      return "材质-强"
    case "降档":
      return "材质-降档"
    case "弱":
      return "材质-强"
  }
}

function BackIcon() {
  return <HMSymbolIcon name="chevron_left" size={24} />
}

function ScanIcon() {
  return <HMSymbolIcon name="line_viewfinder" size={24} />
}

export { FloatingSearchSecondPagePhone }
