'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { IGRPButton, IGRPCopyTo } from '@igrp/igrp-framework-react-design-system';

import { useIGRPChromeI18n } from '../i18n/context.js';

export interface IGRPErrorPageProps {
  /** HTTP status. Any other value (or none) shows the generic «Algo correu mal». */
  status?: 401 | 403 | 404 | 500 | 503 | number;
  /** Defaults to the chrome catalog entry for `status`. */
  title?: string;
  /** Defaults to the chrome catalog entry for `status`. */
  message?: string;
  /** «Tentar novamente» for 500, 503 and unknown statuses. Without it they link home. */
  onRetry?: () => void;
  /** Defaults to `/`. */
  homeHref?: string;
  /** 404 only: the page to go back to. Without it a 404 links home. */
  backHref?: string;
  /** Label for `backHref`, e.g. «Voltar a Clientes OAuth». Defaults to the chrome catalog. */
  backLabel?: string;
  /** 401 only. Defaults to `/login`. */
  signInHref?: string;
  /** Error reference (the digest id), shown with a copy button. */
  reference?: string;
}

const COPY_KEY = {
  401: 'unauthorized',
  403: 'forbidden',
  404: 'notFound',
  500: 'serverError',
  503: 'unavailable',
} as const;

/**
 * Page-level error by HTTP status. It is the page content, so it carries no
 * `role="alert"`: focus moves to the title on mount and the reader reads it.
 */
export function IGRPErrorPage({
  status,
  title,
  message,
  onRetry,
  homeHref = '/',
  backHref,
  backLabel,
  signInHref = '/login',
  reference,
}: IGRPErrorPageProps) {
  const chrome = useIGRPChromeI18n().errorPage;
  const key = (status !== undefined && COPY_KEY[status as keyof typeof COPY_KEY]) || 'unknown';
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  let action: { label: string; href: string } | null = null;
  if (key === 'unauthorized') action = { label: chrome.signIn, href: signInHref };
  else if (key === 'notFound' && backHref)
    action = { label: backLabel ?? chrome.back, href: backHref };
  else if (key === 'forbidden' || key === 'notFound' || !onRetry)
    action = { label: chrome.home, href: homeHref };

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
      {status !== undefined && (
        <p className="font-mono text-4xl font-semibold text-muted-foreground">{status}</p>
      )}
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="text-2xl font-semibold text-foreground outline-none"
      >
        {title ?? chrome[`${key}Title`]}
      </h1>
      <p className="max-w-md text-muted-foreground">{message ?? chrome[`${key}Description`]}</p>
      <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row">
        {action ? (
          <IGRPButton asChild>
            <Link href={action.href}>{action.label}</Link>
          </IGRPButton>
        ) : (
          <IGRPButton onClick={onRetry}>{chrome.retry}</IGRPButton>
        )}
        {reference && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            {chrome.reference}{' '}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground">
              {reference}
            </code>
            <IGRPCopyTo value={reference} />
          </span>
        )}
      </div>
    </div>
  );
}
