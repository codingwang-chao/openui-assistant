import { useState } from "react"

import { HMSymbolIcon } from "@/registry/design-system/components/HMSymbolIcon"
import { cn } from "@/registry/design-system/lib/utils"

import "./action-bar.css"

const standardMaterialLayerClassNames = [
  "hm-material-style-layer-floating-thin-fill-1",
  "hm-material-style-layer-floating-thin-fill-2",
  "hm-material-style-layer-floating-thin-effect-1",
  "hm-material-style-layer-floating-thin-effect-3",
  "hm-material-style-layer-floating-thin-effect-4",
  "hm-material-style-layer-floating-thin-effect-5",
  "hm-material-style-layer-floating-thin-effect-6",
  "hm-material-style-layer-floating-thin-effect-7",
  "hm-material-style-layer-floating-thin-effect-8",
] as const

const actionBarPorts = ["ON", "OFF"] as const
const actionBarCounts = ["3", "5"] as const
const actionBarTransparencies = ["标准", "强", "弱"] as const

type ActionBarPort = (typeof actionBarPorts)[number]
type ActionBarCount = (typeof actionBarCounts)[number]
type ActionBarTransparency = (typeof actionBarTransparencies)[number]

interface ActionBarAction {
  id: string
  icon: string
  label: string
  onClick?: () => void
  primary?: boolean
  disabled?: boolean
  /** Icon shown when this action is the active/selected one (e.g. play ▶ → pause ⏸). */
  activeIcon?: string
}

interface ActionBarBaseProps {
  /** Pixso variant: `Port=ON/OFF`. ON is vertical, OFF is horizontal. */
  Port?: ActionBarPort
  /** Pixso variant: `个数=3/5`. */
  个数?: ActionBarCount
  actions?: ActionBarAction[]
  activeActionId?: string
  defaultActiveActionId?: string
  onActionClick?: (action: ActionBarAction) => void
  className?: string
}

interface ActionBarProps extends ActionBarBaseProps {
  /** Backward-compatible bridge for previous mixed ActionBar/FloatingActionBar API. */
  浮动?: boolean
  /** Used only when `浮动=true`; prefer `FloatingActionBar` for new code. */
  通透度?: ActionBarTransparency
}

interface FloatingActionBarProps extends ActionBarBaseProps {
  /** Pixso variant: `通透度=标准/强/弱`. */
  通透度?: ActionBarTransparency
}

const defaultActionGlyphs = {
  play: "play_fill",
  stopwatch: "stopwatch",
  voice: "mic_fill",
} as const

function resolveDefaultActions(count: ActionBarCount): ActionBarAction[] {
  if (count === "5") {
    return [
      { id: "stopwatch-leading", icon: defaultActionGlyphs.stopwatch, label: "Stopwatch" },
      { id: "stopwatch-secondary", icon: defaultActionGlyphs.stopwatch, label: "Stopwatch" },
      { id: "play", icon: defaultActionGlyphs.play, label: "Play", primary: true, activeIcon: "pause" },
      { id: "voice-secondary", icon: defaultActionGlyphs.voice, label: "Voice" },
      { id: "voice-trailing", icon: defaultActionGlyphs.voice, label: "Voice" },
    ]
  }

  return [
    { id: "stopwatch", icon: defaultActionGlyphs.stopwatch, label: "Stopwatch" },
    { id: "play", icon: defaultActionGlyphs.play, label: "Play", primary: true, activeIcon: "pause" },
    { id: "voice", icon: defaultActionGlyphs.voice, label: "Voice" },
  ]
}

function ActionBar({
  Port = "OFF",
  个数 = "3",
  浮动 = false,
  通透度 = "标准",
  actions,
  activeActionId,
  defaultActiveActionId,
  onActionClick,
  className,
}: ActionBarProps) {
  if (浮动) {
    return (
      <FloatingActionBar
        Port={Port}
        个数={个数}
        通透度={通透度}
        actions={actions}
        activeActionId={activeActionId}
        defaultActiveActionId={defaultActiveActionId}
        onActionClick={onActionClick}
        className={className}
      />
    )
  }

  return (
    <ActionBarFrame
      Port={Port}
      个数={个数}
      actions={actions}
      activeActionId={activeActionId}
      defaultActiveActionId={defaultActiveActionId}
      onActionClick={onActionClick}
      className={className}
      floating={false}
    />
  )
}

function FloatingActionBar({
  Port = "OFF",
  个数 = "3",
  通透度 = "标准",
  actions,
  activeActionId,
  defaultActiveActionId,
  onActionClick,
  className,
}: FloatingActionBarProps) {
  return (
    <ActionBarFrame
      Port={Port}
      个数={个数}
      通透度={通透度}
      actions={actions}
      activeActionId={activeActionId}
      defaultActiveActionId={defaultActiveActionId}
      onActionClick={onActionClick}
      className={className}
      floating
    />
  )
}

function ActionBarFrame({
  Port,
  个数,
  通透度,
  actions,
  activeActionId,
  defaultActiveActionId,
  onActionClick,
  className,
  floating,
}: ActionBarBaseProps & {
  Port: ActionBarPort
  个数: ActionBarCount
  通透度?: ActionBarTransparency
  floating: boolean
}) {
  const [uncontrolledActiveId, setUncontrolledActiveId] = useState<string | undefined>(
    defaultActiveActionId
  )
  const resolvedActions = actions && actions.length > 0 ? actions : resolveDefaultActions(个数)
  const resolvedActiveId = activeActionId ?? uncontrolledActiveId
  const useStandardMaterialLayers = floating && 通透度 === "标准"

  return (
    <div
      className={cn(
        "pixso-actionbar",
        floating && "pixso-actionbar--floating",
        className
      )}
      data-port={Port}
      data-count={个数}
      data-transparency={floating ? 通透度 : undefined}
    >
      <div
        className={cn(
          "pixso-actionbar__surface",
          useStandardMaterialLayers &&
            "hm-material-style-layer-floating-thin-effect-2",
        )}
      >
        {useStandardMaterialLayers
          ? standardMaterialLayerClassNames.map((layerClassName) => (
              <span
                className={cn("hm-material-style-layer", layerClassName)}
                key={layerClassName}
              />
            ))
          : null}
        {resolvedActions.map((action) => (
          <ActionBarItem
            key={action.id}
            action={action}
            active={action.id === resolvedActiveId}
            useActiveIcon={!floating}
            onActionClick={(clickedAction) => {
              // Toggle off when clicking the already-active button
              const nextId = clickedAction.id === resolvedActiveId ? undefined : clickedAction.id
              setUncontrolledActiveId(nextId)
              clickedAction.onClick?.()
              onActionClick?.(clickedAction)
            }}
          />
        ))}
      </div>
    </div>
  )
}

function ActionBarItem({
  action,
  active,
  useActiveIcon = true,
  onActionClick,
}: {
  action: ActionBarAction
  active: boolean
  useActiveIcon?: boolean
  onActionClick: (action: ActionBarAction) => void
}) {
  return (
    <button
      type="button"
      className={cn(
        "pixso-actionbar__item",
        action.primary
          ? "pixso-actionbar__item--primary"
          : "pixso-actionbar__item--standard"
      )}
      data-active={active ? "true" : undefined}
      aria-label={action.label}
      aria-pressed={active}
      disabled={action.disabled}
      title={action.label}
      onClick={() => onActionClick(action)}
    >
      <HMSymbolIcon
        name={active && useActiveIcon && action.activeIcon ? action.activeIcon : action.icon}
        size={24}
      />
    </button>
  )
}

export {
  ActionBar,
  FloatingActionBar,
  actionBarPorts,
  actionBarCounts,
  actionBarTransparencies,
}
export type {
  ActionBarProps,
  FloatingActionBarProps,
  ActionBarPort,
  ActionBarCount,
  ActionBarTransparency,
  ActionBarAction,
}
