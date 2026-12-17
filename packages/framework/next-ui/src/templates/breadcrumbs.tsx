'use client';

import { Fragment, useMemo, useRef } from 'react';
import { useBreadcrumbOverflow } from '../hooks/use-breadcrumb-overflow.js';
import { useIGRPChromeI18n } from '../i18n/context.js';
import Link from 'next/link';
import { useSelectedLayoutSegments } from 'next/navigation';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem as BreadcrumbListItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  useIsMobile,
  cn,
} from '@igrp/igrp-framework-react-design-system';
import { ChevronRightIcon } from 'lucide-react';

/**
 * A single breadcrumb segment. Exported so server layouts can type their
 * item arrays without importing from deep paths.
 */
export interface BreadcrumbItem {
  label: string;
  href: string;
}

interface IGRPTemplateBreadcrumbsProps {
  className?: string;
  /**
   * Pre-resolved breadcrumb items. When provided, all URL logic is skipped.
   * They win over a trail a page declares with `<IGRPPageBreadcrumbs>`; that trail
   * reaches the header through `IGRPHeaderBreadcrumbs` instead.
   * Pass from a server component that has access to route params and can fetch
   * data. The home item is always rendered by the component — do not include it.
   */
  items?: BreadcrumbItem[];
  /**
   * App-level route → label map. Keys are full hrefs.
   * Define once in a shared config and import the same object in generateMetadata
   * for a single source of truth between page titles and breadcrumb labels.
   *
   * @example
   * const ROUTE_LABELS = {
   *   '/settings': 'Settings',
   *   '/settings/users': 'User Management',
   * }
   *
   * Define this object once at module scope (or memoize it). Passing a fresh
   * object literal on every render re-runs the breadcrumb computation.
   */
  routeLabels?: Record<string, string>;
  /**
   * Per-instance escape hatch for segments not covered by routeLabels.
   * Return undefined to fall through to auto-formatting.
   * Wrap in useCallback to avoid triggering a recompute on every parent render.
   */
  formatLabel?: (segment: string, href: string) => string | undefined;
  /** Screen-reader label for the home icon.. Defaults to the chrome catalog. */
  homeLabel?: string;
  /** Screen-reader label for the collapsed-items menu.. Defaults to the chrome catalog. */
  ellipsisLabel?: string;
  /** Home link destination. Defaults to '/' */
  homeHref?: string;
  /** Collapse threshold (item count). Defaults to 4 */
  maxItems?: number;
  /** Items visible after the ellipsis when collapsed. Defaults to 1 */
  itemsAfterCollapse?: number;
}

/** Stable reference so the default does not bust the useMemo dependency every render. */
const EMPTY_ROUTE_LABELS: Record<string, string> = {};

/** A segment that reads as a code (`DEPT_FINANCAS`, `ABC123`, a UUID) is shown as it is. */
const UPPER_CODE = /^[A-Z0-9_]+$/;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function formatSegmentLabel(segment: string): string {
  if (UPPER_CODE.test(segment) || UUID.test(segment)) return segment;
  return segment
    .split(/[-_]/)
    .flatMap((part) => part.split(/(?=[A-Z])/))
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function IGRPTemplateBreadcrumbs({
  className,
  items,
  routeLabels = EMPTY_ROUTE_LABELS,
  formatLabel,
  homeLabel,
  ellipsisLabel,
  homeHref = '/',
  maxItems = 4,
  itemsAfterCollapse = 1,
}: IGRPTemplateBreadcrumbsProps) {
  const chrome = useIGRPChromeI18n();
  // A page-declared trail reaches the header through `IGRPHeaderBreadcrumbs`;
  // here an explicit `items` always wins over the URL.
  // Always call — hooks cannot be conditional. Ignored when items is provided.
  // Under Next `cacheComponents`/PPR this becomes a DYNAMIC read: if a consumer
  // enables it and this renders inside a statically-cached shell, wrap the
  // component in <Suspense> (a fallback can reuse controlled mode with items={[]}).
  const segments = useSelectedLayoutSegments();
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLOListElement>(null);

  const breadcrumbItems = useMemo<BreadcrumbItem[]>(() => {
    // Controlled mode: items provided — skip all URL logic
    if (items !== undefined) {
      return items;
    }

    // Auto-derive mode: use useSelectedLayoutSegments()
    // Filter route groups like (igrp) and parallel route slots like @slot
    const filteredSegments = segments.filter(
      (segment) => !/^\(.*\)$/.test(segment) && !segment.startsWith('@'),
    );

    if (filteredSegments.length === 0) {
      return [];
    }

    return filteredSegments.map((segment, index) => {
      const href = `/${filteredSegments.slice(0, index + 1).join('/')}`;
      const label =
        routeLabels[href] ?? formatLabel?.(segment, href) ?? formatSegmentLabel(segment);

      return { label, href };
    });
  }, [items, segments, routeLabels, formatLabel]);

  // Derived from the ITEMS, never from the rendered output. Keying it off the
  // collapsed markup instead would oscillate: collapsing removes the overflow,
  // which un-collapses, which restores it.
  const contentKey = breadcrumbItems.map((item) => item.href).join('|');
  const forceCollapse = breadcrumbItems.length > maxItems || isMobile;
  const isOverflowing = useBreadcrumbOverflow(containerRef, contentKey, forceCollapse);

  if (breadcrumbItems.length === 0) {
    return null;
  }

  const shouldCollapse = forceCollapse || isOverflowing;
  const lastItems = breadcrumbItems.slice(-itemsAfterCollapse);
  const middleItems = shouldCollapse ? breadcrumbItems.slice(0, -itemsAfterCollapse) : [];

  const renderBreadcrumbItem = (item: BreadcrumbItem, isLast: boolean, key: string) => (
    <Fragment key={key}>
      <BreadcrumbSeparator>
        <ChevronRightIcon strokeWidth={2} />
      </BreadcrumbSeparator>
      <BreadcrumbListItem>
        {isLast ? (
          <BreadcrumbPage className={cn('text-sm font-medium')}>{item.label}</BreadcrumbPage>
        ) : (
          <BreadcrumbLink asChild>
            {/* 44 px tall below 768 px (record 46); the header row is 52 px. */}
            <Link
              href={item.href}
              className={cn('text-sm max-md:inline-flex max-md:min-h-11 max-md:items-center')}
            >
              {item.label}
            </Link>
          </BreadcrumbLink>
        )}
      </BreadcrumbListItem>
    </Fragment>
  );

  return (
    <Breadcrumb className={cn('text-sm min-w-0', className)}>
      <BreadcrumbList
        ref={containerRef}
        className={cn('gap-0.5 sm:gap-0.5 text-sm overflow-hidden')}
      >
        <BreadcrumbListItem>
          <BreadcrumbLink asChild>
            <Link
              href={homeHref}
              className={cn(
                'text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors max-md:min-h-11',
              )}
            >
              {homeLabel ?? chrome.breadcrumbs.home}
            </Link>
          </BreadcrumbLink>
        </BreadcrumbListItem>

        {shouldCollapse && middleItems.length > 0 ? (
          <>
            <BreadcrumbSeparator>
              <ChevronRightIcon strokeWidth={2} />
            </BreadcrumbSeparator>
            <BreadcrumbListItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    'flex items-center justify-center gap-1 rounded-sm outline-none focus-visible:focus-ring max-md:min-h-11 max-md:min-w-11',
                  )}
                >
                  <BreadcrumbEllipsis />
                  <span className={cn('sr-only')}>
                    {ellipsisLabel ?? chrome.breadcrumbs.ellipsis}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuGroup>
                    {middleItems.map((item, index) => (
                      <DropdownMenuItem key={`${item.href}-${index}`} asChild>
                        <Link href={item.href} className={cn('flex items-center gap-2')}>
                          {item.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </BreadcrumbListItem>
            {lastItems.map((item, index) => {
              const isLast = index === lastItems.length - 1;
              return renderBreadcrumbItem(item, isLast, `collapsed-${item.href}-${index}`);
            })}
          </>
        ) : (
          breadcrumbItems.map((item, index) => {
            const isLast = index === breadcrumbItems.length - 1;
            return renderBreadcrumbItem(item, isLast, `${item.href}-${index}`);
          })
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export { IGRPTemplateBreadcrumbs, type IGRPTemplateBreadcrumbsProps };
