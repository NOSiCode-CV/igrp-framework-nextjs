"use client"

import * as React from "react"
import { cn } from "cn"

import { igrpFormatMessage, useIGRPi18n } from "../../i18n/index.js"

interface IGRPFormSectionProps extends Omit<React.ComponentProps<"section">, "title"> {
  title: React.ReactNode
  /** Errors in this section; the title says «1 erro» / «{count} erros». */
  errorCount?: number
  description?: React.ReactNode
}

/** A titled section of a long form. Never collapsible, so a section with errors is never hidden. */
function IGRPFormSection({ title, errorCount = 0, description, className, children, ...props }: IGRPFormSectionProps) {
  const t = useIGRPi18n().formSection
  const headingId = React.useId()
  const errors =
    errorCount === 1 ? t.errorsOne : errorCount > 1 ? igrpFormatMessage(t.errorsOther, { count: errorCount }) : null
  return (
    <section
      data-slot="form-section"
      aria-labelledby={headingId}
      className={cn("flex flex-col gap-(--field-gap)", className)}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-heading flex items-baseline gap-2 text-[15px] font-bold">
          <span id={headingId}>{title}</span>
          {errors && <span className="text-sm font-normal text-destructive"> {errors}</span>}
        </h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}

export { IGRPFormSection, type IGRPFormSectionProps }
