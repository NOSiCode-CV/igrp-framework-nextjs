"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import Link from "next/link"
import { useCallback, useEffect, useId, useRef, useState } from "react"

import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { type IGRPColorRole, type IGRPColorVariants } from "../../lib/colors.js"

import { Button } from "../primitives/button.js"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../primitives/dropdown-menu.js"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../primitives/tabs.js"
import { IGRPBadge } from "./badge.js"
import { IGRPLoadingState } from "./feedback-states.js"
import { IGRPIcon, type IGRPIconName } from "./icon/index.js"

/** Sub-pixel slack when comparing scroll offsets. */
const SCROLL_EPSILON = 1
/** Gap kept between the active tab and the container edge when scrolling it into view. */
const SCROLL_PADDING = 16
/** Fraction of the visible width moved by one scroll-button press. */
const SCROLL_STEP = 0.7

function getScrollBehavior(): ScrollBehavior {
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return "auto"
  }
  return "smooth"
}

const tabListVariants = cva("gap-1.5", {
  variants: {
    variant: {
      default: "",
      outline: "bg-transparent",
      pills: "gap-1.5 bg-transparent",
      underline: "h-auto gap-1 rounded-none border-b bg-transparent text-foreground",
      cards:
        "relative h-auto gap-0.5 bg-transparent p-0 before:absolute before:inset-x-0 before:bottom-0 before:h-px before:bg-border",
    },
    fullWidth: {
      true: "w-full",
      false: "w-fit",
    },
  },
  defaultVariants: {
    variant: "default",
    fullWidth: false,
  },
})

// The primitive styles the selected trigger with `data-active:*` (widened to Radix's
// `data-state="active"` in tokens.css, ADR 0005), including `dark:data-active:*` surface
// classes. Horizon may not use `dark:`, so variants that replace the active surface use the
// important modifier to win in both themes. `underline` needs none of this: it renders the
// primitive's `line` variant, which already has a transparent active surface and the indicator.
const tabTriggerVariants = cva("px-4 py-1.5", {
  variants: {
    variant: {
      default: "",
      outline: "data-active:border-transparent! data-active:bg-muted! data-active:shadow-none!",
      pills:
        "rounded-full data-active:border-transparent! data-active:bg-primary! data-active:text-primary-foreground! data-active:shadow-none!",
      // Canvas «Horizonte»: 40 px, padding 12, 500 at rest and 600 selected; a 2 px indicator inset 8 px, radius 2.
      underline:
        "h-10 px-3 font-medium after:rounded-[2px] group-data-horizontal/tabs:after:inset-x-2 hover:bg-muted hover:text-foreground max-md:h-11 data-active:font-semibold data-active:after:bg-active-bar data-active:hover:bg-muted",
      cards:
        "overflow-hidden rounded-b-none border-x border-t border-b-0 border-border bg-muted py-2 data-active:z-10 data-active:border-border! data-active:bg-background! data-active:shadow-none!",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

/**
 * Single tab item.
 * @see IGRPTabs
 */
interface IGRPTabItem {
  /** Tab value (unique id). */
  value: string
  /** Tab label. May be empty for icon-only tabs, which then need `ariaLabel`. */
  label: React.ReactNode
  /** Accessible name for the tab. Required when `label` is empty; it replaces the visible content (icon, label, badge) in the accessible name. */
  ariaLabel?: string
  /** Route of this item. Used by `as="nav"`, where each item is a link. */
  href?: string
  /** Tab icon. */
  icon?: IGRPIconName
  /** Tab panel content. */
  content: React.ReactNode
  /** Whether the tab is disabled. */
  disabled?: boolean
  /** Keep the panel mounted (hidden) while inactive, preserving form and component state across tab switches. */
  keepMounted?: boolean
  /**
   * Badge node, e.g. `<IGRPBadge color="info">3</IGRPBadge>`, or a count (a number renders as an `IGRPBadge`). Rendered at
   * `badgePlacement` whether or not `showBadge` is set, and when set (`null` included,
   * which hides it) wins over `badgeContent` and friends.
   */
  badge?: React.ReactNode
  /**
   * Badge content (needs `showBadge`).
   * @deprecated Use `badge`.
   */
  badgeContent?: string | number
  /**
   * Badge variant.
   * @deprecated Use `badge`.
   */
  badgeVariant?: IGRPColorRole
  /**
   * Badge color.
   * @deprecated Use `badge`.
   */
  badgeColor?: IGRPColorVariants
  /**
   * CSS classes for the badge.
   * @deprecated Use `badge`.
   */
  badgeClassName?: string
  /** Additional CSS classes for this tab's trigger. */
  className?: string
}

/**
 * Props for the IGRPTabs component.
 * @see IGRPTabs
 */
interface IGRPTabsProps extends Omit<React.ComponentProps<typeof Tabs>, "children" | "asChild"> {
  /** Tab items. */
  items: IGRPTabItem[]
  /** CSS classes for the tab list. */
  tabListClassName?: string
  /** CSS classes for the tab content. */
  tabContentClassName?: string
  /** CSS classes for tab triggers. */
  tabTriggerClassName?: string
  /** Show icon on tabs. */
  showIcon?: boolean
  /** Icon position. */
  iconPlacement?: "start" | "end" | "top"
  /** Show badge on tabs. */
  showBadge?: boolean
  /** Badge position. */
  badgePlacement?: "start" | "end"
  /** Show border around content. */
  contentBorder?: boolean
  /** Tab list variant (default, outline, pills, underline, cards). Default `underline` (canvas «Horizonte»). */
  variant?: VariantProps<typeof tabListVariants>["variant"]
  /** Full-width tab list. */
  fullWidth?: boolean
  /** HTML id attribute of the root element. Takes precedence over `name`. */
  id?: string
  /** Identifier used as the root element's id when `id` is not given. */
  name?: string
  /** Show scroll indicators when tabs overflow. */
  showScrollIndicators?: boolean
  /** CSS classes for scroll buttons. */
  scrollButtonClassName?: string
  /**
   * `tabs` (default): ARIA tabs with panels. `nav`: a `<nav>` of links (`item.href`), the item
   * matching `value` marked `aria-current="page"`, and only that item's `content` rendered.
   * Name the landmark with `aria-label`.
   */
  as?: "tabs" | "nav"
  /** What happens when items do not fit. `menu` applies only to `as="nav"`; `tabs` always scrolls. */
  overflow?: "scroll" | "menu"
  /** With `overflow="menu"`: how many items stay in the bar; the rest go into the «Mais secções» menu. */
  maxVisible?: number
}

// Selected indicator: 2px bar plus weight 600, so selection is not shown by colour alone.
// `data-selected`, not aria-current: a clicked item looks selected while its route loads.
const navLinkClassName =
  "relative inline-flex h-10 shrink-0 items-center max-md:h-11 gap-1.5 rounded-sm px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:focus-ring data-selected:font-semibold data-selected:text-foreground data-selected:after:absolute data-selected:after:inset-x-2 data-selected:after:-bottom-px data-selected:after:h-0.5 data-selected:after:rounded-[2px] data-selected:after:bg-active-bar"

interface NavMeasure {
  /** Width available in the bar. */
  bar: number
  /** Width of each item, in `items` order. */
  items: number[]
  /** Width of the «Mais secções» button. */
  more: number
  gap: number
}

/** Indexes of the items that fit in the bar, in order. `pinned` (when >= 0) always stays, in the last slot if needed. */
function navVisibleIndexes(m: NavMeasure, pinned: number, max: number): number[] {
  const all = m.items.map((_, i) => i)
  if (max >= all.length && m.items.reduce((sum, w) => sum + w + m.gap, -m.gap) <= m.bar) return all
  const shown = pinned >= 0 ? [pinned] : []
  let used = pinned >= 0 ? m.items[pinned]! + m.gap : 0
  for (const i of all) {
    if (i === pinned) continue
    if (shown.length >= max || used + m.items[i]! + m.gap + m.more > m.bar) break
    shown.push(i)
    used += m.items[i]! + m.gap
  }
  return shown.sort((a, b) => a - b)
}

interface ScrollState {
  /** Content is hidden past the start edge (left in LTR, right in RTL). */
  start: boolean
  /** Content is hidden past the end edge. */
  end: boolean
  rtl: boolean
}

const NO_SCROLL: ScrollState = { start: false, end: false, rtl: false }

function TabsScrollButton({
  label,
  iconName,
  disabled,
  className,
  onClick,
}: {
  label: string
  iconName: "ChevronLeft" | "ChevronRight"
  disabled: boolean
  className?: string
  onClick: () => void
}) {
  // aria-disabled, not `disabled`: the button that reaches the end of the list stays
  // focusable, so a keyboard user does not lose their place when it becomes inert.
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className={cn("shrink-0 aria-disabled:bg-muted aria-disabled:text-muted-foreground", className)}
      onClick={() => {
        if (!disabled) onClick()
      }}
      aria-label={label}
      aria-disabled={disabled}
      type="button"
    >
      <IGRPIcon iconName={iconName} size={12} />
    </Button>
  )
}

/**
 * Tabs with icon, badge, and multiple style variants.
 */
function IGRPTabs({
  items,
  className: tabClassName,
  tabListClassName,
  tabContentClassName,
  tabTriggerClassName,
  showIcon = false,
  iconPlacement = "start",
  showBadge = false,
  badgePlacement = "end",
  orientation = "horizontal",
  contentBorder = false,
  defaultValue,
  value: controlledValue,
  onValueChange,
  variant = "underline",
  fullWidth,
  id,
  name,
  showScrollIndicators = true,
  scrollButtonClassName,
  as = "tabs",
  overflow = "scroll",
  maxVisible,
  ...restProps
}: IGRPTabsProps) {
  const i18n = useIGRPi18n()
  const tabItems = items ?? []
  const isControlled = controlledValue !== undefined

  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const [scrollState, setScrollState] = useState<ScrollState>(NO_SCROLL)

  const tabsListRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const [navMeasure, setNavMeasure] = useState<NavMeasure | null>(null)
  // The item clicked in `as="nav"`; stale once `value` moves away from `from` (the route arrived).
  const [pending, setPending] = useState<{ value: string; from: string } | null>(null)

  // Radix always receives a controlled value, so a default that arrives late, or an active tab that
  // is removed from `items`, resolves to the first enabled tab instead of leaving none selected.
  const fallbackValue = (tabItems.find((item) => !item.disabled) ?? tabItems[0])?.value ?? ""
  const currentValue = isControlled
    ? controlledValue
    : (tabItems.find((item) => item.value === uncontrolledValue)?.value ?? fallbackValue)

  const handleValueChange = (newValue: string) => {
    if (!isControlled) {
      setUncontrolledValue(newValue)
    }
    onValueChange?.(newValue)
  }

  const generatedId = useId()
  const rootId = id ?? name ?? generatedId

  const isHorizontal = orientation === "horizontal"

  const checkScrollability = useCallback(() => {
    const container = tabsListRef.current
    if (!container || !isHorizontal) {
      setScrollState((prev) => (prev === NO_SCROLL ? prev : NO_SCROLL))
      return
    }

    // scrollLeft is 0 at the start edge in both directions but goes negative in RTL, so measure
    // the distance from the start edge with Math.abs instead of assuming LTR.
    const rtl = getComputedStyle(container).direction === "rtl"
    const offset = Math.abs(container.scrollLeft)
    const next: ScrollState = {
      rtl,
      start: offset > SCROLL_EPSILON,
      end: offset + container.clientWidth < container.scrollWidth - SCROLL_EPSILON,
    }
    setScrollState((prev) =>
      prev.start === next.start && prev.end === next.end && prev.rtl === next.rtl ? prev : next
    )
  }, [isHorizontal])

  const scrollTabs = useCallback((edge: "start" | "end") => {
    const container = tabsListRef.current
    if (!container) return

    const rtl = getComputedStyle(container).direction === "rtl"
    // Logical -> physical: "end" is rightwards in LTR and leftwards in RTL.
    const sign = (edge === "end" ? 1 : -1) * (rtl ? -1 : 1)
    container.scrollBy({ left: sign * container.clientWidth * SCROLL_STEP, behavior: getScrollBehavior() })
  }, [])

  const scrollToActiveTab = useCallback(() => {
    const container = tabsListRef.current
    if (!container || !isHorizontal) return

    const activeTabElement = container.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
    if (!activeTabElement) return

    const containerRect = container.getBoundingClientRect()
    const tabRect = activeTabElement.getBoundingClientRect()
    const behavior = getScrollBehavior()

    // Rect deltas are physical and direction-agnostic; scrollBy clamps to the scrollable range.
    if (tabRect.left < containerRect.left) {
      container.scrollBy({ left: tabRect.left - containerRect.left - SCROLL_PADDING, behavior })
    } else if (tabRect.right > containerRect.right) {
      container.scrollBy({ left: tabRect.right - containerRect.right + SCROLL_PADDING, behavior })
    }
  }, [isHorizontal])

  useEffect(() => {
    const container = tabsListRef.current
    if (!container) return

    const scrollOptions: AddEventListenerOptions = { passive: true }
    container.addEventListener("scroll", checkScrollability, scrollOptions)
    checkScrollability()
    // The container's own box is fixed by the layout, so also observe the list inside it:
    // a label, badge or font change resizes the list without resizing the container.
    const resizeObserver = new ResizeObserver(checkScrollability)
    resizeObserver.observe(container)
    if (container.firstElementChild) resizeObserver.observe(container.firstElementChild)

    return () => {
      container.removeEventListener("scroll", checkScrollability, scrollOptions)
      resizeObserver.disconnect()
    }
  }, [checkScrollability, tabItems.length])

  useEffect(() => {
    scrollToActiveTab()
  }, [currentValue, scrollToActiveTab])

  const measureNav = as === "nav" && overflow === "menu"
  useEffect(() => {
    const nav = navRef.current
    const row = measureRef.current
    // No ResizeObserver (old browsers): keep the `maxVisible` fallback.
    if (!measureNav || !nav || !row || typeof ResizeObserver === "undefined") return
    const measure = () => {
      const items = Array.from(row.querySelectorAll<HTMLElement>("[data-measure-item]"), (el) => el.offsetWidth)
      const more = row.querySelector<HTMLElement>("[data-measure-more]")?.offsetWidth ?? 0
      const bar = nav.offsetWidth
      const gap = parseFloat(getComputedStyle(nav).columnGap) || 0
      // Zero widths mean no layout (jsdom, hidden parent): fall back to maxVisible.
      const valid = bar > 0 && more > 0 && items.every((w) => w > 0)
      setNavMeasure((prev) => {
        if (!valid) return null
        const same =
          prev && prev.bar === bar && prev.more === more && prev.gap === gap && prev.items.join() === items.join()
        return same ? prev : { bar, items, more, gap }
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(nav)
    observer.observe(row)
    return () => observer.disconnect()
  }, [measureNav, tabItems.length])

  if (tabItems.length === 0) {
    return null
  }

  const showIndicators = showScrollIndicators && isHorizontal && (scrollState.start || scrollState.end)
  const startLabel = scrollState.rtl ? i18n.tabs.scrollRight : i18n.tabs.scrollLeft
  const endLabel = scrollState.rtl ? i18n.tabs.scrollLeft : i18n.tabs.scrollRight

  const renderBadge = (item: IGRPTabItem, placement: "start" | "end") =>
    badgePlacement !== placement ? null : typeof item.badge === "number" ? (
      <IGRPBadge>{item.badge}</IGRPBadge>
    ) : item.badge !== undefined ? (
      item.badge
    ) : showBadge && item.badgeContent !== undefined ? (
      <IGRPBadge variant={item.badgeVariant} color={item.badgeColor} badgeClassName={item.badgeClassName}>
        {item.badgeContent}
      </IGRPBadge>
    ) : null

  const renderItemBody = (item: IGRPTabItem) => (
    <>
      {renderBadge(item, "start")}
      {showIcon && item.icon && iconPlacement !== "end" && <IGRPIcon iconName={item.icon} />}
      {item.label !== undefined && item.label !== null && item.label !== "" && <span>{item.label}</span>}
      {showIcon && item.icon && iconPlacement === "end" && <IGRPIcon iconName={item.icon} />}
      {renderBadge(item, "end")}
    </>
  )

  if (as === "nav") {
    // The route moved: the click it answered is done. Without this, Back to `from` revived it.
    if (pending && pending.from !== currentValue) setPending(null)
    const pendingValue =
      pending && pending.from === currentValue && pending.value !== currentValue ? pending.value : undefined
    const selectedValue = pendingValue ?? currentValue
    const pendingItem = tabItems.find((item) => item.value === pendingValue)
    const currentItem = tabItems.find((item) => item.value === currentValue)
    const current = (item: IGRPTabItem) => (item.value === currentValue ? ("page" as const) : undefined)
    const selected = (item: IGRPTabItem) => (item.value === selectedValue ? "" : undefined)

    let visible = tabItems
    let hidden: IGRPTabItem[] = []
    if (measureNav && navMeasure && navMeasure.items.length === tabItems.length) {
      const shown = navVisibleIndexes(
        navMeasure,
        tabItems.findIndex((item) => item.value === selectedValue),
        Math.max(1, maxVisible ?? tabItems.length)
      )
      visible = shown.map((i) => tabItems[i]!)
      hidden = tabItems.filter((_, i) => !shown.includes(i))
    } else if (measureNav && maxVisible !== undefined && maxVisible < tabItems.length) {
      visible = tabItems.slice(0, Math.max(0, maxVisible))
      hidden = tabItems.slice(Math.max(0, maxVisible))
    }

    const onLinkClick = (item: IGRPTabItem) => (event: React.MouseEvent) => {
      // Modifier and middle clicks open a new tab; this page does not navigate.
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      setPending(item.value === currentValue ? null : { value: item.value, from: currentValue })
    }
    const sectionName = (item: IGRPTabItem) =>
      typeof item.label === "string" && item.label !== "" ? item.label : (item.ariaLabel ?? item.value)
    const linkClassName = (item: IGRPTabItem) =>
      cn(navLinkClassName, iconPlacement === "top" && "flex-col", tabTriggerClassName, item.className)

    return (
      <div id={rootId} className={cn("relative flex w-full flex-col gap-2", tabClassName)}>
        {measureNav && (
          <div
            ref={measureRef}
            data-measure=""
            aria-hidden="true"
            className="pointer-events-none invisible absolute top-0 left-0 flex w-max gap-1"
          >
            {tabItems.map((item) => (
              <span key={item.value} data-measure-item="" data-selected="" className={linkClassName(item)}>
                {renderItemBody(item)}
              </span>
            ))}
            <Button variant="ghost" size="sm" type="button" tabIndex={-1} data-measure-more="" className="shrink-0">
              {i18n.tabsNav.more}
              <IGRPIcon iconName="ChevronDown" size={12} />
            </Button>
          </div>
        )}
        <nav
          ref={navRef}
          aria-label={restProps["aria-label"]}
          aria-labelledby={restProps["aria-labelledby"]}
          className={cn(
            "flex w-full items-center gap-1 border-b border-border",
            overflow === "scroll" &&
              "[scrollbar-width:none] overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
            tabListClassName
          )}
        >
          {visible.map((item) => (
            <Link
              key={item.value}
              href={item.href ?? "#"}
              aria-current={current(item)}
              data-selected={selected(item)}
              aria-label={item.ariaLabel}
              onClick={onLinkClick(item)}
              className={linkClassName(item)}
            >
              {renderItemBody(item)}
            </Link>
          ))}
          {hidden.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  className={cn(
                    "shrink-0",
                    hidden.some((item) => selected(item) !== undefined) && "font-semibold text-foreground"
                  )}
                >
                  {i18n.tabsNav.more}
                  <IGRPIcon iconName="ChevronDown" size={12} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-auto">
                {hidden.map((item) => (
                  <DropdownMenuItem key={item.value} asChild className="data-selected:font-semibold">
                    <Link
                      href={item.href ?? "#"}
                      aria-current={current(item)}
                      data-selected={selected(item)}
                      aria-label={item.ariaLabel}
                      onClick={onLinkClick(item)}
                    >
                      {renderItemBody(item)}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </nav>
        {(pendingItem || (currentItem?.content !== undefined && currentItem.content !== null)) && (
          <div
            className={cn(
              "w-full rounded-md border border-transparent p-4",
              contentBorder === true && "border-border",
              tabContentClassName
            )}
          >
            {pendingItem ? (
              <IGRPLoadingState
                variant="detail"
                showLabel
                label={igrpFormatMessage(i18n.tabsNav.loadingSection, { section: sectionName(pendingItem) })}
              />
            ) : (
              currentItem?.content
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <Tabs
      className={cn("w-full", orientation === "vertical" && "flex-row items-start", tabClassName)}
      orientation={orientation}
      {...restProps}
      id={rootId}
      value={currentValue}
      onValueChange={handleValueChange}
    >
      <div
        className={cn(
          "relative flex gap-1.5",
          isHorizontal ? "w-full items-center" : "flex-col items-start self-start"
        )}
      >
        {showIndicators && (
          <TabsScrollButton
            label={startLabel}
            iconName={scrollState.rtl ? "ChevronRight" : "ChevronLeft"}
            disabled={!scrollState.start}
            className={scrollButtonClassName}
            onClick={() => scrollTabs("start")}
          />
        )}
        <div
          ref={tabsListRef}
          className={cn(
            isHorizontal &&
              "flex-1 [scrollbar-width:none] overflow-x-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
            !isHorizontal && "w-full"
          )}
        >
          <TabsList
            variant={variant === "underline" ? "line" : "default"}
            className={cn(
              // The primitive's upstream `group-data-horizontal/tabs:h-9` is sized for
              // shadcn's `py-1` triggers; ours are `py-1.5` and the underline/cards
              // variants rely on content height. Same modifier, so cn() drops the h-9.
              isHorizontal && "group-data-horizontal/tabs:h-auto",
              tabListVariants({ variant, fullWidth }),
              // `w-max`, applied after the variant's `w-fit`, lets the list grow past the container
              // so the tabs scroll inside it; a full-width list fills the container but never
              // shrinks below its content.
              isHorizontal && (fullWidth === true ? "min-w-max" : "w-max"),
              fullWidth === true && orientation === "vertical" && "w-fit",
              tabListClassName
            )}
          >
            {tabItems.map((item) => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                disabled={item.disabled}
                aria-label={item.ariaLabel}
                className={cn(
                  tabTriggerVariants({ variant }),
                  iconPlacement === "top" && "flex-col",
                  tabTriggerClassName,
                  item.className
                )}
              >
                {renderItemBody(item)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {showIndicators && (
          <TabsScrollButton
            label={endLabel}
            iconName={scrollState.rtl ? "ChevronLeft" : "ChevronRight"}
            disabled={!scrollState.end}
            className={scrollButtonClassName}
            onClick={() => scrollTabs("end")}
          />
        )}
      </div>

      {tabItems.map((item) => (
        <TabsContent
          key={item.value}
          value={item.value}
          forceMount={item.keepMounted ? true : undefined}
          className={cn(
            "w-full rounded-md border border-transparent p-4 focus-visible:focus-ring",
            item.keepMounted && "data-[state=inactive]:hidden",
            contentBorder === true && "border-border",
            tabContentClassName
          )}
        >
          {item.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}

export { IGRPTabs, type IGRPTabsProps, type IGRPTabItem }
