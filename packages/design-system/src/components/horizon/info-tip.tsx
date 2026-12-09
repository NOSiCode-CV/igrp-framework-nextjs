"use client"

/*
 * The preview-then-pin behaviour (hover and focus preview the help; a click, Enter or Space
 * pin it until Escape, a second press, a press outside or focus leaving) is adapted from
 * Astryx's InfoTip (v0.7.16).
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this
 * software and associated documentation files (the "Software"), to deal in the Software
 * without restriction, including without limitation the rights to use, copy, modify,
 * merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to the following
 * conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies
 * or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
 * INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
 * PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
 * HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
 * CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR
 * THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

import { use, useRef, useState, type ReactNode } from "react"

import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../primitives/tooltip.js"
import { cn } from "./cn.js"
import { IGRPIcon } from "./icon/index.js"
import { IGRP_TOOLTIP_DELAY, IGRPTooltipContext } from "./tooltip.js"

interface IGRPInfoTipProps {
  /** The label the help explains: the button is named «Mais informação sobre {label}». */
  label: string
  /**
   * The help. Short, non-interactive text, and never the only place for something the
   * user needs to fill the field: that goes in the helper text under it.
   */
  content: ReactNode
  side?: "top" | "right" | "bottom" | "left"
  className?: string
}

/**
 * An «i» button next to a label with more information. Hover and focus preview the help;
 * a click, Enter or Space pin it until Escape, a second press, a press outside or focus
 * leaving. The help is the button's description while it shows.
 */
function IGRPInfoTip({ label, content, side = "top", className }: IGRPInfoTipProps) {
  const i18n = useIGRPi18n()
  const hasProvider = use(IGRPTooltipContext)
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const close = () => {
    setOpen(false)
    setPinned(false)
  }

  const tip = (
    // While pinned, Radix's own closes (pointer leaving) are ignored; the closes that end
    // a pin (Escape, press outside, blur) go through `close`.
    <Tooltip open={open} onOpenChange={(next) => (next ? setOpen(true) : !pinned && setOpen(false))}>
      <TooltipTrigger asChild>
        <button
          ref={buttonRef}
          type="button"
          aria-label={igrpFormatMessage(i18n.infoTip.moreInfoAbout, { label })}
          aria-expanded={pinned}
          // Radix closes on press; the press pins instead (see onClick). Cancelling the press
          // also cancels the browser's focus, so the button takes it itself, without the
          // focus ring a pointer press would not show.
          onPointerDown={(event) => {
            event.preventDefault()
            event.currentTarget.focus({ focusVisible: false })
          }}
          onClick={(event) => {
            // Skips Radix's close-on-click, and a clickable row or label around the button.
            event.preventDefault()
            event.stopPropagation()
            if (pinned) close()
            else {
              setOpen(true)
              setPinned(true)
            }
          }}
          onBlur={close}
          className={cn(
            // The invisible ::after grows the 24px button to a 44px target (below 768px, record 46,
            // and with any coarse pointer) without moving the label.
            "relative inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full align-middle text-muted-foreground outline-none hover:text-foreground focus-visible:focus-ring",
            "max-md:after:absolute max-md:after:-inset-2.5 max-md:after:content-['']",
            "pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']",
            className
          )}
        >
          <IGRPIcon iconName="Info" size={16} aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent
        side={side}
        sideOffset={6}
        onEscapeKeyDown={close}
        // A press on the button is "outside" the help for Radix; the button's own click
        // toggles the pin, and closing here first would make it pin again.
        onPointerDownOutside={(event) => {
          if (!buttonRef.current?.contains(event.target as Node)) close()
        }}
        className="text-pretty"
      >
        {content}
      </TooltipContent>
    </Tooltip>
  )

  // Hover previews after the shared 300 ms; focus and the pinning press open at once (Radix and `onClick`).
  return hasProvider ? tip : <TooltipProvider delayDuration={IGRP_TOOLTIP_DELAY}>{tip}</TooltipProvider>
}

export { IGRPInfoTip, type IGRPInfoTipProps }
