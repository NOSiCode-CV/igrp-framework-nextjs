"use client"

import type * as React from "react"

import { cn } from "./cn.js"
import { IGRPPageHeader, type IGRPPageHeaderProps } from "./page-header/index.js"
import { IGRPEntityHeader, type IGRPEntityHeaderProps } from "./entity-header.js"
import { IGRPTabs } from "./tabs.js"
import { IGRPLink } from "./typography/link.js"
import {
  IGRPEmptyState,
  IGRPInlineError,
  IGRPLoadingState,
  type IGRPEmptyStateProps,
  type IGRPInlineErrorProps,
} from "./feedback-states.js"
import { IGRPUnsavedChangesBar } from "./unsaved-changes-bar.js"
import { IGRPSettingsNav, type IGRPSettingsNavSection } from "./settings.js"
import { useIGRPLeaveGuard } from "../../hooks/use-leave-guard.js"
import { useIGRPi18n } from "../../i18n/index.js"

// Canvas «Horizon — Templates v3», «Templates de base»: each template composes the pieces of waves
// 1 and 2 and owns the page states, so every list, detail, form, settings and dashboard page reads
// and behaves the same.

type IGRPEmptyStateInput = Omit<IGRPEmptyStateProps, "kind"> & Partial<Pick<IGRPEmptyStateProps, "kind">>

// A standalone link (not inside text), so it keeps the 44 px touch target below 768 px (record 46).
function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <IGRPLink
      href={href}
      iconName="ArrowLeft"
      size="sm"
      underline="none"
      className="self-start text-muted-foreground max-md:min-h-11"
    >
      {label}
    </IGRPLink>
  )
}

// ---------------------------------------------------------------- List

type IGRPListPageProps = {
  header: IGRPPageHeaderProps
  /** An `IGRPListToolbar`. */
  toolbar?: React.ReactNode
  status: "loading" | "error" | "empty" | "no-results" | "ready"
  /** With `status="error"`; rows already loaded (children) stay under it. */
  error?: IGRPInlineErrorProps
  /** `kind` follows `status`: "empty" → no-data, "no-results" → no-results. */
  empty?: IGRPEmptyStateInput
  /** «A carregar {objeto}…». */
  loadingLabel?: string
  /** The list (an `IGRPDataTable`). */
  children?: React.ReactNode
  className?: string
}

function IGRPListPage({ header, toolbar, status, error, empty, loadingLabel, children, className }: IGRPListPageProps) {
  const i18n = useIGRPi18n()
  let body: React.ReactNode = children
  if (status === "loading") {
    body = <IGRPLoadingState variant="table" label={loadingLabel ?? i18n.loadingSpinner.label} />
  } else if ((status === "empty" || status === "no-results") && empty) {
    body = <IGRPEmptyState {...empty} kind={status === "empty" ? (empty.kind ?? "no-data") : "no-results"} />
  } else if (status === "error" && error) {
    body = (
      <>
        <IGRPInlineError {...error} />
        {children}
      </>
    )
  }
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <IGRPPageHeader {...header} />
      {toolbar}
      {body}
    </div>
  )
}

// ---------------------------------------------------------------- Detail

type IGRPDetailPageTab = { id: string; label: string; href: string; badge?: number }

type IGRPDetailPageProps = {
  /** Required: «Voltar a Utilizadores», never browser back. */
  back: { href: string; label: string }
  /** Its title is the page's h1. */
  entity: IGRPEntityHeaderProps
  /** Section routes, as navigation (`aria-current`). */
  tabs?: IGRPDetailPageTab[]
  activeTab?: string
  status: "loading" | "not-found" | "error" | "ready"
  notFound?: IGRPEmptyStateInput
  error?: IGRPInlineErrorProps
  loadingLabel?: string
  /** The current section's panel. */
  children?: React.ReactNode
  className?: string
}

function IGRPDetailPage({
  back,
  entity,
  tabs,
  activeTab,
  status,
  notFound,
  error,
  loadingLabel,
  children,
  className,
}: IGRPDetailPageProps) {
  const i18n = useIGRPi18n()
  let body: React.ReactNode = children
  if (status === "loading")
    body = <IGRPLoadingState variant="detail" label={loadingLabel ?? i18n.loadingSpinner.label} />
  else if (status === "not-found" && notFound) body = <IGRPEmptyState {...notFound} kind={notFound.kind ?? "no-data"} />
  else if (status === "error" && error) body = <IGRPInlineError {...error} />
  const current = activeTab ?? tabs?.[0]?.id
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <BackLink {...back} />
      <IGRPEntityHeader {...entity} />
      {tabs && tabs.length > 0 ? (
        <IGRPTabs
          as="nav"
          value={current}
          items={tabs.map((tab) => ({
            value: tab.id,
            label: tab.label,
            href: tab.href,
            badge: tab.badge,
            content: tab.id === current ? body : null,
          }))}
        />
      ) : (
        body
      )}
    </div>
  )
}

// ---------------------------------------------------------------- Form

type IGRPFormPageProps = {
  title: string
  description?: string
  back?: { href: string; label: string }
  /** The `id` of the form the bar submits. */
  formId: string
  dirty?: boolean
  pending?: boolean
  /** Verb and object: «Criar departamento». */
  submitLabel: string
  pendingLabel?: string
  /** Runs after the «Sair sem guardar?» check when there are changes. */
  onCancel: () => void
  /** Named in «Sair sem guardar?». */
  leaveDescription?: React.ReactNode
  /** The form, with its `IGRPFormSection`s and error summary. */
  children: React.ReactNode
  className?: string
}

function IGRPFormPage({
  title,
  description,
  back,
  formId,
  dirty = false,
  pending = false,
  submitLabel,
  pendingLabel,
  onCancel,
  leaveDescription,
  children,
  className,
}: IGRPFormPageProps) {
  const guard = useIGRPLeaveGuard(dirty && !pending, { description: leaveDescription })
  const cancel = async () => {
    if (await guard.confirmLeave()) onCancel()
  }
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {back && <BackLink {...back} />}
      <IGRPPageHeader title={title} description={description} />
      {children}
      <IGRPUnsavedChangesBar
        dirty={dirty}
        pending={pending}
        submitLabel={submitLabel}
        pendingLabel={pendingLabel}
        formId={formId}
        onCancel={() => void cancel()}
      />
      {guard.dialog}
    </div>
  )
}

// ---------------------------------------------------------------- Settings

type IGRPSettingsPageProps = {
  title: string
  description?: string
  /** One URL per section. */
  sections: IGRPSettingsNavSection[]
  current?: string
  /** Accessible name of the section navigation. */
  navLabel: string
  /** The section's `IGRPSettingsCard`s. */
  children: React.ReactNode
  className?: string
}

function IGRPSettingsPage({
  title,
  description,
  sections,
  current,
  navLabel,
  children,
  className,
}: IGRPSettingsPageProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <IGRPPageHeader title={title} description={description} />
      <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <IGRPSettingsNav sections={sections} current={current} aria-label={navLabel} />
        <div className="flex min-w-0 flex-col gap-4">{children}</div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Dashboard

type IGRPDashboardPageProps = {
  title: string
  subtitle?: string
  status: "loading" | "error" | "ready"
  error?: IGRPInlineErrorProps
  loadingLabel?: string
  /** An `IGRPAttentionCard`. */
  attention?: React.ReactNode
  /** An `IGRPMetricGrid` with up to 4 `IGRPMetricCard`s. */
  metrics?: React.ReactNode
  /** An `IGRPActivityFeed` in a card. */
  activity?: React.ReactNode
  /** An `IGRPShortcutsCard`. */
  shortcuts?: React.ReactNode
  className?: string
}

function IGRPDashboardPage({
  title,
  subtitle,
  status,
  error,
  loadingLabel,
  attention,
  metrics,
  activity,
  shortcuts,
  className,
}: IGRPDashboardPageProps) {
  const i18n = useIGRPi18n()
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <IGRPPageHeader title={title} description={subtitle} />
      {status === "loading" ? (
        <IGRPLoadingState variant="cards" rows={4} label={loadingLabel ?? i18n.loadingSpinner.label} />
      ) : status === "error" && error ? (
        <IGRPInlineError {...error} />
      ) : (
        <>
          {attention}
          {metrics}
          {(activity || shortcuts) && (
            <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              {activity}
              {shortcuts}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export {
  IGRPListPage,
  type IGRPListPageProps,
  IGRPDetailPage,
  type IGRPDetailPageProps,
  type IGRPDetailPageTab,
  IGRPFormPage,
  type IGRPFormPageProps,
  IGRPSettingsPage,
  type IGRPSettingsPageProps,
  IGRPDashboardPage,
  type IGRPDashboardPageProps,
}
