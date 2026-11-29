'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { unstable_rethrow } from 'next/navigation';
import { cn, IGRPButton } from '@igrp/igrp-framework-react-design-system';
import { HomeIcon } from 'lucide-react';

import { useIGRPChromeI18n } from '../i18n/context.js';
import { igrpResolveErrorCopy, type IGRPErrorCopyResolver } from '../i18n/error-copy.js';
import { IGRPErrorPage } from './error-page.js';
import { statusFromDigest as defaultStatusFromDigest } from './status-from-digest.js';

const RESET_DELAY_MS = 400;

/**
 * Props for {@link IGRPSegmentError}.
 *
 * The component is designed for a **segment-level** Next.js App Router
 * `error.tsx` — that is, an error boundary nested inside a parent layout
 * (header / sidebar chrome). For errors that must render *without* surrounding
 * layout (root `global-error.tsx`, bootstrap failures), use `IGRPGlobalError`
 * instead.
 */
export interface IGRPSegmentErrorProps {
  /** Error passed into the App Router `error.tsx` boundary. */
  error: Error & { digest?: string };

  /** Next.js-provided reset function — re-renders the erroring segment. */
  reset: () => void;

  /**
   * Optional override. If a segment wants to render entirely custom content
   * it can pass children; all other props are ignored.
   */
  children?: React.ReactNode;

  /**
   * Resolves user-facing copy for the error. May return a full or partial
   * `{ title, description }`; missing keys fall back to the chrome catalog's
   * entry for the error's platform `code`, then to its generic copy.
   */
  resolveCopy?: IGRPErrorCopyResolver;

  /** Link target for the "go home" button. Defaults to `/`. */
  homeHref?: string;

  /** Label for the home button. Defaults to the chrome catalog. */
  homeLabel?: string;

  /** Label for the reset button. Defaults to the chrome catalog. */
  resetLabel?: string;

  /** Label shown while the reset is in progress. Defaults to the chrome catalog. */
  retryingLabel?: string;

  /** Label prefix for the error reference ID. Defaults to the chrome catalog. */
  errorRefLabel?: string;

  /**
   * Maps `error.digest` to an HTTP status. When it returns one, the boundary
   * renders `IGRPErrorPage` for that status instead of the section card.
   * Defaults to `statusFromDigest`, which reads Next.js HTTP fallback digests and the
   * status that `@igrp/framework-next`'s `AppError` puts in its digest (`<id>-<status>|…`).
   */
  statusFromDigest?: (digest: string | undefined) => number | undefined;
}

function IGRPSegmentError({
  error,
  reset,
  children,
  resolveCopy,
  homeHref = '/',
  homeLabel,
  resetLabel,
  retryingLabel,
  errorRefLabel,
  statusFromDigest = defaultStatusFromDigest,
}: IGRPSegmentErrorProps) {
  const chrome = useIGRPChromeI18n();
  const labels = {
    home: homeLabel ?? chrome.segmentError.home,
    reset: resetLabel ?? chrome.segmentError.reset,
    retrying: retryingLabel ?? chrome.segmentError.retrying,
    errorRef: errorRefLabel ?? chrome.segmentError.errorRef,
  };
  const [isResetting, setIsResetting] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // `reset()` unmounts this fallback on success, so the pending timer has to be
  // cancellable from outside its own callback.
  useEffect(
    () => () => {
      if (resetTimer.current !== null) clearTimeout(resetTimer.current);
    },
    [],
  );

  useEffect(() => {
    // When custom children are provided this boundary renders them verbatim and
    // does nothing else — but the hooks above MUST still run on every render
    // (Rules of Hooks), so the children short-circuit lives here and below the
    // hooks, never before them.
    if (children) return;
    unstable_rethrow(error);
    // Basic dev-time logging. Templates should compose a `reportError` hook
    // above this boundary for production observability.
    console.error('[IGRPSegmentError]', error);
  }, [error, children]);

  if (children) return <>{children}</>;

  const status = statusFromDigest(error.digest);
  if (status !== undefined) {
    return (
      <IGRPErrorPage
        status={status}
        onRetry={reset}
        homeHref={homeHref}
        reference={error.digest?.split('|', 1)[0]}
      />
    );
  }

  const { title, description } = igrpResolveErrorCopy(
    error,
    { byCode: chrome.errorCodes, fallback: chrome.segmentError },
    resolveCopy,
  );

  const handleReset = () => {
    setIsResetting(true);
    resetTimer.current = setTimeout(() => {
      resetTimer.current = null;
      reset();
      setIsResetting(false);
    }, RESET_DELAY_MS);
  };

  return (
    <div className={cn('flex min-h-[320px] items-center justify-center p-6')}>
      <div className={cn('w-full max-w-xl rounded-lg border border-border bg-card p-6 shadow-sm')}>
        <div className={cn('flex flex-col gap-4')}>
          <div role="alert" className={cn('flex flex-col gap-1')}>
            <h2 className={cn('text-lg font-semibold text-foreground')}>{title}</h2>
            <p className={cn('text-sm text-muted-foreground')}>{description}</p>
          </div>

          {/* AppError digests are `<id>|<message>`: the reference is the id. */}
          {error.digest ? (
            <p className={cn('text-xs text-muted-foreground')}>
              {labels.errorRef}{' '}
              <code
                className={cn('rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground')}
              >
                {error.digest.split('|', 1)[0]}
              </code>
            </p>
          ) : null}

          <div className={cn('flex flex-col items-stretch gap-2 sm:flex-row sm:items-center')}>
            <IGRPButton
              onClick={handleReset}
              disabled={isResetting}
              showIcon
              iconName="RefreshCw"
              iconClassName={cn(
                'transition-transform',
                isResetting && 'animate-spin motion-reduce:animate-none',
              )}
            >
              <span>{isResetting ? labels.retrying : labels.reset}</span>
            </IGRPButton>
            <IGRPButton asChild variant="outline">
              <Link href={homeHref}>
                <HomeIcon data-icon="inline-start" aria-hidden="true" />
                {labels.home}
              </Link>
            </IGRPButton>
          </div>
        </div>
      </div>
    </div>
  );
}

export { IGRPSegmentError };
