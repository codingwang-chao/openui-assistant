import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  type ComponentProps,
  type CSSProperties,
  type ElementType,
  type MouseEvent as ReactMouseEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from "react"

import { motion, useMotionValue } from "framer-motion"

import {
  PRESSING_SUPPRESSIONS,
  useLongPress,
  type LongPressDetail,
} from "../hooks/use-long-press"
import { useListReorder, type ListReorderEvent } from "../hooks/use-list-reorder"
import { Slot } from "../lib/as-child"
import { isDevelopment } from "../lib/dev"
import {
  ListReorderRowProvider,
  ListReorderScopeProvider,
  useListReorderRow,
  useListReorderScope,
  type ListDragActivation,
  type ListReorderRow,
  type ListReorderScope,
} from "../lib/list-reorder-context"
import { ListMediaSlotProvider } from "../lib/list-media-context"
import { cn } from "../lib/utils"
import { Icon } from "./icon"

export type { ListDragActivation, ListReorderEvent }

export interface ListProps extends ComponentProps<"ul"> {
  variant?: "default" | "plain"
  onReorder?: (event: ListReorderEvent) => void
  dragActivation?: ListDragActivation
}

export function List({
  className,
  variant = "default",
  onReorder,
  dragActivation = "handle",
  ref,
  ...props
}: ListProps) {
  const reorder = useListReorder({ onReorder, dragActivation })

  const setListRef = useCallback(
    (node: HTMLUListElement | null) => {
      reorder.listRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as MutableRefObject<HTMLUListElement | null>).current = node
    },
    [ref, reorder.listRef],
  )

  const scope: ListReorderScope = reorder

  return (
    <ListReorderScopeProvider value={scope}>
      <ul
        ref={setListRef}
        className={cn(
          "flex w-full list-none flex-col",
          variant === "plain" ? "[--list-rule-display:none]" : "[--list-rule-display:block]",
          className
        )}
        data-slot="list"
        data-variant={variant}
        role="list"
        {...props}
      />
      {reorder.enabled ? (
        <span
          aria-atomic="true"
          aria-live="polite"
          className="sr-only"
          role="status"
        >
          <span key={reorder.announcement.seq}>{reorder.announcement.text}</span>
        </span>
      ) : null}
    </ListReorderScopeProvider>
  )
}

interface ListItemPrimaryContextValue {
  activatePrimary: () => void
  disabled: boolean
  chevronOwnedByEnvelope: boolean
}

const ListItemPrimaryContext = createContext<ListItemPrimaryContextValue | null>(null)

const MEDIA_BOX = {
  default: "size-6",
  dot: "size-2",
  badge: "size-4",
  avatar: "size-10",
  image: "size-12",
  auto: "",
} satisfies Record<NonNullable<ListItemMediaProps["variant"]>, string>

export interface ListItemPrimaryActionProps
  extends Omit<
    ComponentProps<"button">,
    "aria-label" | "children" | "disabled" | "onClick" | "type"
  > {
  onClick: NonNullable<ComponentProps<"button">["onClick"]>
  "aria-label": string
}

export function ListItemPrimaryAction({
  className,
  ref,
  ...props
}: ListItemPrimaryActionProps) {
  return (
    <button
      className={cn(
        "absolute inset-0 z-[var(--z-base,0)] cursor-pointer appearance-none",
        "rounded-[var(--hos7-row-wash-radius,var(--hos7-surface-radius,var(--radius-12)))]",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        "before:pointer-events-none before:absolute before:inset-0 before:content-['']",
        "before:rounded-[var(--hos7-row-wash-radius,var(--hos7-surface-radius,var(--radius-12)))]",
        "before:transition-colors before:duration-[calc(var(--motion-duration-fast)*var(--motion-scale))]",
        "hover:before:bg-(--harmony-interactive-hover) active:before:bg-(--harmony-interactive-pressed)",
        className
      )}
      data-slot="list-item-primary-action"
      {...props}
      ref={ref}
      type="button"
    />
  )
}

export interface ListItemProps extends Omit<ComponentProps<"li">, "onClick" | "type"> {
  asChild?: boolean
  disabled?: boolean
  onClick?: ComponentProps<"button">["onClick"]
  onLongPress?: (detail: LongPressDetail) => void
  reorderId?: string
  type?: ComponentProps<"button">["type"]
}

export function ListItem({
  asChild,
  children,
  className,
  disabled,
  onClick,
  onLongPress,
  reorderId,
  ref: callerRef,
  type = "button",
  style,
  ...props
}: ListItemProps) {
  const legacyTarget = asChild === true || onClick !== undefined
  const { primaryAction, children: cleanedChildren } = extractPrimaryActions(children, legacyTarget)
  const primaryMode = !legacyTarget && primaryAction !== null
  const primarySuppressed = primaryMode && disabled === true

  const legacyInteractive = !primaryMode && (legacyTarget || disabled !== undefined)

  const reorderScope = useListReorderScope()
  const reorderEnabled = reorderScope?.enabled === true
  const reorderable = reorderEnabled && reorderId !== undefined && disabled !== true

  const autoId = useId()
  const registrationId = reorderId ?? `auto-${autoId}`

  const offsetY = useMotionValue(0)
  const rowRef = useRef<HTMLLIElement | null>(null)
  const pressRef = useRef<{ pointerId: number; clientY: number } | null>(null)

  const registerRow = reorderScope?.registerRow
  useEffect(() => {
    if (!reorderEnabled || registerRow === undefined) return
    return registerRow(registrationId, {
      element: () => rowRef.current,
      offsetY,
      movable: reorderable,
    })
  }, [reorderEnabled, registrationId, reorderable, registerRow, offsetY])

  const setRowRef = useCallback(
    (node: HTMLLIElement | null) => {
      rowRef.current = node
      if (typeof callerRef === "function") callerRef(node)
      else if (callerRef) (callerRef as MutableRefObject<HTMLLIElement | null>).current = node
    },
    [callerRef],
  )

  if (
    isDevelopment() &&
    (props["aria-haspopup"] !== undefined || props["aria-expanded"] !== undefined)
  ) {
    console.error(
      "[List] A Trigger wrapped this ListItem (`<Trigger asChild><ListItem>`), so its " +
        "aria-haspopup / aria-expanded / ref landed on the <li> instead of the row button — " +
        "screen readers do not announce the popup and focus is lost when it closes. Write the " +
        "row outside instead: `<ListItem asChild><DialogTrigger>…</DialogTrigger></ListItem>` " +
        "(the documented order), or control the overlay from the row's onClick with no trigger " +
        "at all.",
    )
  }

  const { main, trailing } = splitTrailingActions(cleanedChildren, legacyInteractive)

  const chevronHit =
    legacyInteractive &&
    trailing.length > 0 &&
    Children.toArray(cleanedChildren).some(
      (child) => isValidElement(child) && child.type === ListItemChevron,
    )
  const wrapDirectChevron = (node: ReactNode, key?: number): ReactNode =>
    isValidElement(node) && node.type === ListItemChevron ? (
      <span
        key={key}
        className="absolute! inset-y-0 end-0 z-[var(--z-sticky,100)] flex w-(--tap-min) items-center justify-center"
        data-slot="list-item-chevron-hit"
      >
        {node}
      </span>
    ) : (
      node
    )
  const targetChildren = chevronHit
    ? Array.isArray(main)
      ? main.map((child, index) => wrapDirectChevron(child, index))
      : wrapDirectChevron(main)
    : main

  const primaryRef = useRef<HTMLButtonElement | null>(null)
  const activatePrimary = useCallback(() => {
    if (primarySuppressed) return
    primaryRef.current?.click()
  }, [primarySuppressed])
  const primaryContextValue = useMemo<ListItemPrimaryContextValue | null>(
    () =>
      primaryMode
        ? { activatePrimary, disabled: primarySuppressed, chevronOwnedByEnvelope: false }
        : null,
    [primaryMode, activatePrimary, primarySuppressed],
  )

  const primaryModeChildren = primaryMode
    ? Children.toArray(cleanedChildren).map((child, index) => {
        if (!isValidElement(child) || child.type !== ListItemChevron) return child
        return (
          <span
            key={child.key ?? `list-item-chevron-${index}`}
            className="absolute inset-y-0 end-0 z-[var(--z-local-raised,1)] flex w-(--tap-min) items-center justify-center"
            data-slot="list-item-chevron-hit"
            onClick={activatePrimary}
          >
            <ListItemPrimaryContext.Provider
              value={{ ...primaryContextValue!, chevronOwnedByEnvelope: true }}
            >
              {child}
            </ListItemPrimaryContext.Provider>
          </span>
        )
      })
    : cleanedChildren
  const primaryChildren = primaryMode ? Children.toArray(cleanedChildren) : []
  const primaryReservesChevron =
    primaryMode &&
    primaryChildren.some((child) => isValidElement(child) && child.type === ListItemChevron)

  const reorderLongPress = reorderable && reorderScope?.activation === "long-press"

  const held = onLongPress !== undefined && !primaryMode && !reorderLongPress
  const longPress = useLongPress({
    disabled: reorderLongPress ? false : !held || disabled === true,
    onLongPress: (detail) => {
      if (reorderLongPress) {
        if (!detail.fromContextMenu && pressRef.current !== null && reorderId !== undefined) {
          reorderScope?.beginPointerDrag(reorderId, pressRef.current)
        }
        return
      }
      onLongPress?.(detail)
    },
  })
  const holdSurface = held || reorderLongPress

  if (isDevelopment() && primaryMode && onLongPress !== undefined) {
    console.error(
      "[List] ListItem takes onLongPress together with a ListItemPrimaryAction. The primary " +
        "action wins and onLongPress is ignored: the row has one tap target in this version. " +
        "Put the hold's menu behind an ordinary trigger in <ListItemActions>, or use the " +
        "legacy ListItem onClick + onLongPress pair without a primary action.",
    )
  }

  const active = reorderable && reorderScope?.activeId === reorderId
  const keyboardActive = reorderable && reorderScope?.keyboardId === reorderId
  const shift = reorderEnabled ? (reorderScope?.shiftFor(registrationId) ?? 0) : 0

  if (isDevelopment() && reorderEnabled && reorderId === undefined && disabled !== true) {
    const label = rowLabel(children)
    console.error(
      `[List] A ListItem inside a List with onReorder has no reorderId${
        label === null ? "" : ` (the row titled "${label}")`
      }, so it cannot be dragged. Give every reorderable row a stable reorderId; a ` +
        "row without one is left in place, but it is still counted in the event's indices " +
        "because the caller's array contains it.",
    )
  }

  if (isDevelopment() && reorderLongPress && onLongPress !== undefined) {
    const label = rowLabel(children)
    console.error(
      `[List] ListItem${label === null ? "" : ` "${label}"`} is in a List with ` +
        'dragActivation="long-press" and also takes onLongPress. The hold now starts a ' +
        "drag, so the menu will not open. Move the menu behind an ordinary trigger in " +
        "<ListItemActions>, or use the default dragActivation=\"handle\" for this list.",
    )
  }

  if (!legacyInteractive && !primaryMode && isDevelopment() && hasChevron(children)) {
    console.error(
      "[List] ListItem renders a ListItemChevron but takes no onClick, is not asChild and has " +
        "no ListItemPrimaryAction, so the row promises a destination and does nothing. Give " +
        "the row a ListItemPrimaryAction or an onClick (or asChild with a link), or drop the " +
        "chevron.",
    )
  }

  if (isDevelopment() && asChild === true && !hasChevron(children)) {
    const opens = opensSomethingElse(children)
    if (opens) {
      console.error(
        `[List] ListItem is asChild around ${opens} but renders no ListItemChevron, so the ` +
          "row opens something while looking like plain text. Add a <ListItemChevron />, or " +
          "move the interaction onto a control of its own.",
      )
    }
  }

  if (isDevelopment() && held && !hasMenuTrigger(children)) {
    console.error(
      "[List] ListItem takes onLongPress but renders no DropdownMenuTrigger, so the only way " +
        "to open its menu is a gesture a keyboard cannot make and nothing on screen announces. " +
        "Put the same menu behind a trigger in <ListItemActions>.",
    )
  }

  const rowValue: ListReorderRow = {
    id: reorderId ?? "",
    active,
    keyboardActive,
    shift,
    disabled: disabled === true,
    beginPointerDrag: (event) => {
      if (reorderId === undefined) return
      reorderScope?.beginPointerDrag(reorderId, {
        pointerId: event.pointerId,
        clientY: event.clientY,
      })
    },
    onKeyDown: (event) => {
      if (reorderId === undefined) return
      reorderScope?.handleKeyDown(reorderId, event)
    },
    onBlur: (event) => {
      if (reorderId === undefined) return
      reorderScope?.handleBlur(reorderId, event.currentTarget)
    },
  }

  const Row: ElementType = reorderable ? motion.li : "li"

  const rowStyle = (
    reorderable
      ? { y: offsetY, ...style, ["--list-row-shift" as string]: `${shift}px` }
      : style
  ) as CSSProperties | undefined

  const rowContent = primaryMode ? (
    <>
      {primaryModeChildren}
      {primaryAction !== null && !primarySuppressed ? (
        <ListItemPrimaryAction
          {...primaryAction.props}
          {...(reorderLongPress ? longPress.handlers : {})}
          ref={primaryRef}
        />
      ) : null}
    </>
  ) : legacyInteractive ? (
    <>
      <ListItemTarget
        asChild={asChild}
        className={holdSurface ? PRESSING_SUPPRESSIONS : undefined}
        disabled={disabled}
        onClick={onClick}
        pressing={holdSurface && longPress.pressing}
        type={asChild ? undefined : type}
        {...(holdSurface ? longPress.handlers : {})}
      >
        {targetChildren}
      </ListItemTarget>
      {trailing}
    </>
  ) : (
    cleanedChildren
  )

  return (
    <Row
      ref={setRowRef}
      className={cn(
        "relative isolate flex w-full items-center gap-3",
        "has-[[data-slot=list-item-value]]:flex-wrap",
        primaryMode
          ? primaryReservesChevron
            ? "px-3 pe-(--tap-min)"
            : "px-3"
          : legacyInteractive
            ? trailing.length > 0
              ? chevronHit
                ? "pe-(--tap-min) pl-0"
                : "pr-3 pl-0"
              : "px-0"
            : "px-3",
        "min-h-[max(var(--tap-min),var(--list-row-media-floor,0px),var(--list-row-text-floor,0px))]",
        "[--list-row-text-floor:--spacing(12)]",
        "[--list-rule-inset:--spacing(3)]",
        "has-[[data-slot=list-item-media][data-variant=dot]]:[--list-rule-inset:32px]",
        "has-[[data-slot=list-item-media][data-variant=badge]]:[--list-rule-inset:40px]",
        "has-[[data-slot=list-item-media][data-variant=default]]:[--list-rule-inset:48px]",
        "has-[[data-slot=list-item-media][data-variant=avatar]]:[--list-rule-inset:64px]",
        "has-[[data-slot=list-item-media][data-variant=image]]:[--list-rule-inset:72px]",
        "has-[[data-slot=list-item-media][data-variant=avatar]]:[--list-row-media-floor:--spacing(16)]",
        "has-[[data-slot=list-item-media][data-variant=image]]:[--list-row-media-floor:--spacing(16)]",
        "has-[[data-slot=list-item-description]]:not-[:has([data-slot=list-item-caption])]:[--list-row-text-floor:--spacing(16)]",
        "has-[[data-slot=list-item-caption]]:[--list-row-text-floor:--spacing(20)]",
        "after:absolute after:top-0 after:right-3 after:h-[0.5px] after:content-['']",
        "after:left-[var(--list-rule-inset)] after:bg-border",
        "after:[display:var(--list-rule-display,block)]",
        "first:after:[display:none]",
        holdSurface && !legacyInteractive && PRESSING_SUPPRESSIONS,
        reorderable &&
          [
            "translate-y-[var(--list-row-shift,0px)]",
            "transition-[translate,box-shadow,scale] duration-[calc(var(--motion-duration-normal)*var(--motion-scale))] ease-(--motion-ease-standard)",
            "data-[reorder-active]:z-[var(--z-sticky,100)]",
            "data-[reorder-active]:shadow-(--shadow-md)",
            "data-[reorder-crossed]:shadow-(--shadow-lg)",
            "data-[reorder-active]:scale-[calc(2-var(--motion-press-scale))]",
            "data-[reorder-keyboard]:shadow-(--shadow-md)",
            "data-[reorder-keyboard]:scale-[calc(2-var(--motion-press-scale))]",
            "data-[reorder-active]:select-none",
            "data-[reorder-active]:[-webkit-touch-callout:none]",
          ].join(" "),
        className
      )}
      data-interactive={legacyInteractive ? "" : undefined}
      data-pressing={!legacyInteractive && longPress.pressing ? "" : undefined}
      data-reorder-active={active ? "" : undefined}
      data-reorder-crossed={active && reorderScope?.crossed === true ? "" : undefined}
      data-reorder-id={reorderable ? reorderId : undefined}
      data-reorder-keyboard={keyboardActive ? "" : undefined}
      data-reorder-shift={shift === 0 ? undefined : shift}
      data-slot="list-item"
      style={rowStyle}
      {...props}
      {...((held || reorderLongPress) && !legacyInteractive ? longPress.handlers : {})}
      {...(reorderLongPress
        ? {
            onPointerDownCapture: (event: ReactPointerEvent<HTMLLIElement>) => {
              props.onPointerDownCapture?.(event as ReactPointerEvent<HTMLLIElement>)
              pressRef.current = { pointerId: event.pointerId, clientY: event.clientY }
            },
          }
        : {})}
    >
      <ListItemPrimaryContext.Provider value={primaryContextValue}>
        {reorderable ? (
          <ListReorderRowProvider value={rowValue}>{rowContent}</ListReorderRowProvider>
        ) : (
          rowContent
        )}
      </ListItemPrimaryContext.Provider>
    </Row>
  )
}

function ListItemTarget({
  asChild,
  className,
  disabled,
  pressing,
  ...props
}: ComponentProps<"button"> & { asChild?: boolean; pressing?: boolean }) {
  const classes = cn(
    "flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 text-left self-stretch",
    "outline-none",
    "rounded-[var(--hos7-row-wash-radius,var(--radius-12))]",
    "before:absolute before:inset-0 before:rounded-[var(--hos7-row-wash-radius,var(--radius-12))] before:content-['']",
    "before:z-[var(--z-base,0)] [&>*]:relative",
    "before:transition-colors before:duration-[calc(var(--motion-duration-fast)*var(--motion-scale))]",
    "hover:before:bg-(--harmony-interactive-hover)",
    "active:before:bg-(--harmony-interactive-pressed)",
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
    "disabled:pointer-events-none disabled:opacity-40",
    "aria-disabled:pointer-events-none aria-disabled:opacity-40",
    className
  )
  if (asChild) {
    return (
      <Slot
        aria-disabled={disabled ? true : undefined}
        className={classes}
        data-pressing={pressing ? "" : undefined}
        data-slot="list-item-target"
        {...props}
      />
    )
  }
  return (
    <button
      className={classes}
      data-pressing={pressing ? "" : undefined}
      data-slot="list-item-target"
      disabled={disabled}
      {...props}
    />
  )
}

export interface ListItemMediaProps extends ComponentProps<"div"> {
  variant?: "default" | "dot" | "badge" | "avatar" | "image" | "auto"
}

export function ListItemMedia({
  children,
  className,
  variant = "default",
  ...props
}: ListItemMediaProps) {
  const primary = useContext(ListItemPrimaryContext)
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center",
        MEDIA_BOX[variant],
        primary?.disabled === true && "opacity-40",
        variant === "auto" && "py-2",
        "[&>*]:max-h-full [&>*]:max-w-full",
        className
      )}
      data-slot="list-item-media"
      data-variant={variant}
      {...props}
    >
      <ListMediaSlotProvider variant={variant}>{children}</ListMediaSlotProvider>
    </div>
  )
}

export function ListItemContent({ className, ...props }: ComponentProps<"div">) {
  const primary = useContext(ListItemPrimaryContext)
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col justify-center py-3.25",
        primary?.disabled === true && "opacity-40",
        "min-w-16",
        "has-[[data-slot=list-item-description]]:not-[:has([data-slot=list-item-caption])]:py-2",
        "has-[[data-slot=list-item-caption]]:py-1.75",
        className
      )}
      data-slot="list-item-content"
      {...props}
    />
  )
}

export function ListItemTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "truncate text-[length:var(--text-base)] leading-[var(--leading-21)] font-medium text-foreground",
        className
      )}
      data-slot="list-item-title"
      {...props}
    />
  )
}

export function ListItemDescription({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "truncate text-[length:var(--text-sm)] leading-[var(--leading-19)] text-muted-foreground",
        className
      )}
      data-slot="list-item-description"
      {...props}
    />
  )
}

export function ListItemCaption({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "truncate text-[length:var(--text-sm)] leading-[var(--leading-19)] text-(--harmony-font-tertiary)",
        className
      )}
      data-slot="list-item-caption"
      {...props}
    />
  )
}

export function ListItemValue({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "min-w-0 max-w-[45%] shrink text-end text-[length:var(--text-sm)] leading-[var(--leading-19)] tabular-nums text-muted-foreground",
        "line-clamp-2 break-words",
        className
      )}
      data-slot="list-item-value"
      {...props}
    />
  )
}

export function ListItemActions({ className, ...props }: ComponentProps<"div">) {
  const primary = useContext(ListItemPrimaryContext)
  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-2",
        primary !== null && "relative z-[var(--z-local-raised,1)]",
        className
      )}
      data-slot="list-item-actions"
      {...props}
    />
  )
}

export interface ListItemDragHandleProps
  extends Omit<ComponentProps<"button">, "aria-label" | "type"> {
  "aria-label": string
}

export function ListItemDragHandle({
  children,
  className,
  disabled,
  onBlur,
  onKeyDown,
  onPointerDown,
  ...props
}: ListItemDragHandleProps) {
  const row = useListReorderRow()
  const inert = row === null || row.disabled || disabled === true

  return (
    <button
      className={cn(
        "relative flex size-(--tap-min) shrink-0 touch-none cursor-grab items-center justify-center",
        "rounded-full text-muted-foreground active:cursor-grabbing",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        "disabled:pointer-events-none disabled:opacity-40",
        className
      )}
      data-slot="list-item-drag-handle"
      disabled={inert}
      onBlur={(event) => {
        row?.onBlur(event)
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        row?.onKeyDown(event)
        onKeyDown?.(event)
      }}
      onPointerDown={(event) => {
        if (!inert && event.button === 0) row?.beginPointerDrag(event)
        onPointerDown?.(event)
      }}
      type="button"
      {...props}
    >
      {children ?? <Icon name="sort" size={24} />}
    </button>
  )
}

export function ListItemChevron({ className, onClick, ...props }: ComponentProps<"span">) {
  const primary = useContext(ListItemPrimaryContext)
  const ownsActivation = primary !== null && !primary.chevronOwnedByEnvelope
  const activates = ownsActivation && !primary.disabled
  return (
    <span
      className={cn(
        "flex shrink-0 items-center",
        primary?.disabled === true && "opacity-40",
        ownsActivation && "size-(--tap-min) justify-center",
        className
      )}
      data-slot="list-item-chevron"
      {...props}
      onClick={activates ? chevronActivation(primary, onClick) : onClick}
    >
      <Icon className="text-muted-foreground" name="chevron_right" size={16} />
    </span>
  )
}

const INTERACTIVE_ANCESTOR =
  "a[href], button, input, select, textarea, summary, [contenteditable=true], " +
  "[role=button], [role=link], [role=switch], [role=checkbox], [role=radio], " +
  "[role=menuitem], [role=tab], [role=option], [role=slider], [aria-haspopup]"

function hasInteractiveAncestor(element: Element): boolean {
  for (let node = element.parentElement; node !== null; node = node.parentElement) {
    if (node.matches(INTERACTIVE_ANCESTOR)) return true
  }
  return false
}

function chevronActivation(
  primary: ListItemPrimaryContextValue,
  callersOnClick: ComponentProps<"span">["onClick"],
) {
  return (event: ReactMouseEvent<HTMLSpanElement>) => {
    callersOnClick?.(event)
    if (event.defaultPrevented) return
    if (hasInteractiveAncestor(event.currentTarget)) return
    primary.activatePrimary()
  }
}

function opensSomethingElse(children: ReactNode): string | null {
  const [only] = Children.toArray(children)
  if (!isValidElement(only)) return null
  if (only.type === "a" && (only.props as { href?: string }).href !== undefined) return "a link"
  const name = typeof only.type === "function" ? only.type.name : null
  return name && /^(AlertDialog|Dialog|Drawer|DropdownMenu|Popover|Sheet)Trigger$/.test(name)
    ? `a ${name}`
    : null
}

function hasMenuTrigger(children: ReactNode): boolean {
  return Children.toArray(children).some((child) => {
    if (!isValidElement(child)) return false
    const name = typeof child.type === "function" ? child.type.name : null
    if (name !== null && /Trigger$/.test(name)) return true
    const nested = (child.props as { children?: ReactNode }).children
    return nested === undefined ? false : hasMenuTrigger(nested)
  })
}

function hasChevron(children: ReactNode): boolean {
  return Children.toArray(children).some((child) => {
    if (!isValidElement(child)) return false
    if (child.type === ListItemChevron) return true
    if (child.type === ListItem) return false
    const nested = (child.props as { children?: ReactNode }).children
    return nested === undefined ? false : hasChevron(nested)
  })
}

function splitTrailingActions(
  children: ReactNode,
  legacyInteractive: boolean,
): { main: ReactNode; trailing: ReactNode[] } {
  if (!legacyInteractive) return { main: children, trailing: [] }
  const main: ReactNode[] = []
  const actions: ReactNode[] = []
  const handles: ReactNode[] = []
  for (const child of Children.toArray(children)) {
    if (isValidElement(child) && child.type === ListItemActions) actions.push(child)
    else if (isValidElement(child) && child.type === ListItemDragHandle) handles.push(child)
    else main.push(child)
  }
  return {
    main: main.length === 1 ? main[0] : main,
    trailing: [...actions, ...handles],
  }
}

function rowLabel(children: ReactNode): string | null {
  for (const child of Children.toArray(children)) {
    if (!isValidElement(child)) continue
    if (child.type === ListItemTitle) {
      const text = flattenText((child.props as { children?: ReactNode }).children).trim()
      if (text !== "") return text
    }
    const nested = (child.props as { children?: ReactNode }).children
    if (nested !== undefined) {
      const found = rowLabel(nested)
      if (found !== null) return found
    }
  }
  return null
}

function flattenText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(flattenText).join("")
  if (isValidElement(node)) return flattenText((node.props as { children?: ReactNode }).children)
  return ""
}

function isPrimaryActionElement(node: ReactNode): node is ReactElement<ListItemPrimaryActionProps> {
  return isValidElement(node) && node.type === ListItemPrimaryAction
}

function containsPrimaryAction(node: ReactNode): boolean {
  return Children.toArray(node).some((child) => {
    if (!isValidElement(child)) return false
    if (isPrimaryActionElement(child)) return true
    if (child.type === ListItem) return false
    const nested = (child.props as { children?: ReactNode }).children
    return nested !== undefined && containsPrimaryAction(nested)
  })
}

function stripNestedPrimaryActions(node: ReactNode, onFound: () => void): ReactNode {
  if (!containsPrimaryAction(node)) return node
  const children = Children.toArray(node).map((child) => {
    if (isPrimaryActionElement(child)) {
      onFound()
      return null
    }
    if (!isValidElement(child)) return child
    if (child.type === ListItem) return child
    const nested = (child.props as { children?: ReactNode }).children
    if (nested === undefined || !containsPrimaryAction(nested)) return child
    return cloneElement(
      child as ReactElement<{ children?: ReactNode }>,
      undefined,
      stripNestedPrimaryActions(nested, onFound),
    )
  })
  return children.length === 1 ? children[0] : children
}

interface PrimaryActionExtraction {
  primaryAction: ReactElement<ListItemPrimaryActionProps> | null
  children: ReactNode
}

function extractPrimaryActions(
  children: ReactNode,
  legacyTarget: boolean,
): PrimaryActionExtraction {
  if (!containsPrimaryAction(children)) return { primaryAction: null, children }

  const warnings: string[] = []
  let primaryAction: ReactElement<ListItemPrimaryActionProps> | null = null
  let droppedHandlerless = false
  let droppedExtra = false
  let droppedLegacy = false
  const kept: ReactNode[] = []

  for (const child of Children.toArray(children)) {
    if (isPrimaryActionElement(child)) {
      if (legacyTarget) {
        droppedLegacy = true
        continue
      }
      if (typeof (child.props as { onClick?: unknown }).onClick !== "function") {
        droppedHandlerless = true
        continue
      }
      if (primaryAction === null) {
        primaryAction = child
        continue
      }
      droppedExtra = true
      continue
    }
    kept.push(child)
  }

  let nestedFound = false
  const cleaned = kept.map((child) =>
    stripNestedPrimaryActions(child, () => {
      nestedFound = true
    }),
  )

  if (isDevelopment()) {
    if (droppedLegacy) {
      warnings.push(
        "[List] ListItem takes onClick/asChild (the legacy row target) together with " +
          "ListItemPrimaryAction. The legacy target wins and the primary action is not " +
          "rendered: one row has one target. Drop one of the two.",
      )
    }
    if (droppedHandlerless) {
      warnings.push(
        "[List] ListItemPrimaryAction without an onClick handler was removed: it would " +
          "render a full-row button that does nothing. Pass onClick (and an aria-label " +
          "naming the row), or remove the part.",
      )
    }
    if (droppedExtra) {
      warnings.push(
        "[List] ListItem renders more than one ListItemPrimaryAction; only the first is " +
          "used. A row has one primary action — make the others independent controls in " +
          "ListItemActions.",
      )
    }
    if (nestedFound) {
      warnings.push(
        "[List] A ListItemPrimaryAction was found nested inside another element or a " +
          "fragment, not as a direct child of ListItem, and was removed: it would render " +
          "an untracked full-row button inside that subtree. Keep the part a direct child " +
          "of ListItem.",
      )
    }
    for (const warning of warnings) console.error(warning)
  }

  return {
    primaryAction,
    children: cleaned.length === 1 ? cleaned[0] : cleaned,
  }
}
