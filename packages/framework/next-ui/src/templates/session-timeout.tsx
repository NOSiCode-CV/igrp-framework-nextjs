'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useIGRPSession } from '@igrp/framework-next-auth/client';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  igrpFormatMessage,
  useIGRPLocale,
} from '@igrp/igrp-framework-react-design-system';

import { useIGRPChromeI18n } from '../i18n/context.js';

/** localStorage key other tabs of the same origin watch for activity. */
const ACTIVITY_KEY = 'igrp:session-activity'; // igrp-i18n-ignore
const DRAFT_PREFIX = 'igrp:draft:'; // igrp-i18n-ignore
const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'] as const;
/** At most one cross-tab broadcast per this window; pointermove fires constantly. */
const BROADCAST_EVERY_MS = 5_000;
/** Seconds left at which the polite live region speaks, largest first. */
const MILESTONES = [120, 60, 30] as const;
/** Auth pages handle the signed-out state themselves (same rule as `IGRPSessionWatcher`). */
const AUTH_UI_PATH = /^\/(login|logout)(\/|$)/;

/**
 * Returns what the person typed that is safe to keep on this device: leave
 * out passwords, secrets and files.
 */
export type IGRPGetDraft = () => unknown;

export interface IGRPSessionTimeoutProps {
  /** Minutes without pointer or keyboard activity before the session ends. Defaults to 30. */
  idleMinutes?: number;
  /** Seconds before the end at which the warning opens. Defaults to 120. */
  warnSeconds?: number;
  /** «Continuar sessão», e.g. a token refresh. A rejection shows an error in the dialog. */
  onContinue: () => void | Promise<void>;
  /** «Terminar sessão», or no answer before the countdown ends. Called once. */
  onExpire: () => void;
  /**
   * With `getDraft`: on expiry, before `onExpire`, `getDraft()` is stored as
   * JSON in localStorage under `igrp:draft:<draftKey>`. Restore it after the
   * new sign-in with `igrpReadDraft(draftKey)`, then `igrpClearDraft(draftKey)`.
   */
  draftKey?: string;
  /** See {@link IGRPGetDraft}: no passwords, secrets or files. */
  getDraft?: IGRPGetDraft;
}

function broadcast(at: number) {
  try {
    localStorage.setItem(ACTIVITY_KEY, String(at));
  } catch {
    // Storage blocked: this tab still works, other tabs just don't hear about it.
  }
}

/** Forms mounted anywhere register here, so the framework-mounted timeout saves them too. */
const registeredDrafts = new Map<string, IGRPGetDraft>();

function saveDraft(key: string, getDraft: IGRPGetDraft) {
  try {
    localStorage.setItem(DRAFT_PREFIX + key, JSON.stringify(getDraft()));
  } catch {
    // A failing getDraft, an unserialisable value or blocked storage must not stop the sign-out.
  }
}

/** The draft `IGRPSessionTimeout` saved under `key`, or `undefined`. */
export function igrpReadDraft<T = unknown>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(DRAFT_PREFIX + key);
    return raw === null ? undefined : (JSON.parse(raw) as T);
  } catch {
    return undefined;
  }
}

/** Removes a saved draft, once the form has restored it. */
export function igrpClearDraft(key: string) {
  try {
    localStorage.removeItem(DRAFT_PREFIX + key);
  } catch {
    // Storage blocked: nothing was saved there either.
  }
}

/**
 * Saves this form's draft when the session times out, for the
 * `IGRPSessionTimeout` the framework mounts (`config.sessionTimeout`).
 * `getDraft` must leave out passwords, secrets and files.
 */
export function useIGRPSessionDraft(key: string, getDraft: IGRPGetDraft) {
  const latest = useRef(getDraft);
  useEffect(() => {
    latest.current = getDraft;
  });
  useEffect(() => {
    const read = () => latest.current();
    registeredDrafts.set(key, read);
    return () => {
      if (registeredDrafts.get(key) === read) registeredDrafts.delete(key);
    };
  }, [key]);
}

type EndArgs = Pick<IGRPSessionTimeoutProps, 'onExpire' | 'draftKey' | 'getDraft'>;

function endSession({ onExpire, draftKey, getDraft }: EndArgs) {
  if (draftKey && getDraft) saveDraft(draftKey, getDraft);
  for (const [key, read] of registeredDrafts) saveDraft(key, read);
  onExpire();
}

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** «2 minutos», «1 minuto», «30 segundos» in the active locale. */
const spokenTime = (seconds: number, locale: string) =>
  seconds % 60 === 0
    ? new Intl.NumberFormat(locale, { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(
        seconds / 60,
      )
    : new Intl.NumberFormat(locale, { style: 'unit', unit: 'second', unitDisplay: 'long' }).format(
        seconds,
      );

/**
 * Warns before an idle session ends (WCAG 2.2.1). Idle means no pointer or
 * keyboard activity in any tab of this origin. The countdown is a
 * `role="timer"` inside the dialog description: read once when the dialog
 * opens, never every second. A polite live region adds one announcement as
 * the time left crosses 2 min, 1 min and 30 s.
 */
export function IGRPSessionTimeout({
  idleMinutes = 30,
  warnSeconds = 120,
  onContinue,
  onExpire,
  draftKey,
  getDraft,
}: IGRPSessionTimeoutProps) {
  const chrome = useIGRPChromeI18n().sessionTimeout;
  const locale = useIGRPLocale();
  /** Seconds left while the warning is open; `null` when closed. */
  const [remaining, setRemaining] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const lastActivity = useRef(0);
  const open = useRef(false);
  const expired = useRef(false);
  const continueRef = useRef<HTMLButtonElement>(null);
  const returnFocusTo = useRef<HTMLElement | null>(null);
  const endArgs = useRef<EndArgs>({ onExpire, draftKey, getDraft });
  useEffect(() => {
    endArgs.current = { onExpire, draftKey, getDraft };
  });

  const close = (activeAt: number) => {
    lastActivity.current = activeAt;
    open.current = false;
    setRemaining(null);
    setFailed(false);
  };

  const expire = () => {
    if (expired.current) return;
    expired.current = true;
    open.current = false;
    setRemaining(null);
    endSession(endArgs.current);
  };

  useEffect(() => {
    const idleMs = idleMinutes * 60_000;
    lastActivity.current = Date.now();
    let lastBroadcast = 0;

    const onActivity = () => {
      // While the warning is open only «Continuar sessão» keeps the session.
      if (open.current || expired.current) return;
      const now = Date.now();
      lastActivity.current = now;
      if (now - lastBroadcast >= BROADCAST_EVERY_MS) {
        lastBroadcast = now;
        broadcast(now);
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== ACTIVITY_KEY || expired.current) return;
      const at = Number(event.newValue);
      if (!Number.isFinite(at) || at <= lastActivity.current) return;
      lastActivity.current = at;
      open.current = false;
      setRemaining(null);
      setFailed(false);
    };
    const tick = () => {
      if (expired.current) return;
      const left = Math.ceil((lastActivity.current + idleMs - Date.now()) / 1000);
      if (left <= 0) {
        expired.current = true;
        open.current = false;
        setRemaining(null);
        endSession(endArgs.current);
      } else if (left <= warnSeconds) {
        open.current = true;
        setRemaining(left);
      }
    };

    const timer = setInterval(tick, 1000);
    for (const type of ACTIVITY_EVENTS)
      document.addEventListener(type, onActivity, { passive: true });
    window.addEventListener('storage', onStorage);
    return () => {
      clearInterval(timer);
      for (const type of ACTIVITY_EVENTS) document.removeEventListener(type, onActivity);
      window.removeEventListener('storage', onStorage);
    };
  }, [idleMinutes, warnSeconds]);

  const handleContinue = () => {
    setFailed(false);
    Promise.resolve()
      .then(onContinue)
      .then(
        () => {
          const now = Date.now();
          close(now);
          broadcast(now);
        },
        () => setFailed(true),
      );
  };

  // The last milestone crossed. One at or above the opening value is left to
  // the timer, read when the dialog opens. The value holds between
  // milestones, so the live region does not speak again.
  const milestone =
    remaining === null
      ? undefined
      : MILESTONES.filter((m) => m < warnSeconds && remaining <= m).at(-1);

  return (
    <AlertDialog
      open={remaining !== null}
      // Escape: the person is clearly here, so treat it as «Continuar sessão».
      onOpenChange={(next) => {
        if (!next) handleContinue();
      }}
    >
      <AlertDialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          returnFocusTo.current = document.activeElement as HTMLElement | null;
          continueRef.current?.focus();
        }}
        // There is no trigger to return to: go back to where the person was.
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusTo.current?.focus();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{chrome.title}</AlertDialogTitle>
          <AlertDialogDescription>
            {igrpFormatMessage(chrome.description, { minutes: idleMinutes })}{' '}
            <span role="timer" className="font-mono tabular-nums">
              {igrpFormatMessage(chrome.remaining, { time: formatTime(remaining ?? 0) })}
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        {/* Inside the dialog: Radix hides everything outside it from assistive tech. */}
        <div aria-live="polite" className="sr-only">
          {milestone === undefined
            ? ''
            : igrpFormatMessage(chrome.announce, { time: spokenTime(milestone, locale) })}
        </div>
        {failed && (
          <p role="alert" className="text-sm text-destructive">
            {chrome.continueFailed}
          </p>
        )}
        <AlertDialogFooter>
          <Button variant="outline" onClick={expire}>
            {chrome.end}
          </Button>
          <Button ref={continueRef} onClick={handleContinue}>
            {chrome.continue}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export type IGRPManagedSessionTimeoutProps = Pick<
  IGRPSessionTimeoutProps,
  'idleMinutes' | 'warnSeconds'
> & {
  /** Where expiry goes: a full logout. Default `/logout`. */
  logoutUrl?: string;
};

/**
 * `IGRPSessionTimeout` wired to the session, as `IGRPRootLayout` mounts it
 * for `config.sessionTimeout`. Continue refreshes the session with the
 * provider's `update()`; expiry is a full logout (`logoutUrl`, default `/logout`), which also ends
 * the identity provider's session, so a live SSO session cannot sign the person straight back in
 * (decided 24/11/2026). The return path is lost; a draft saved with `useIGRPSessionDraft` is not.
 * Renders nothing without a session and on the auth pages.
 */
export function IGRPManagedSessionTimeout({
  logoutUrl = '/logout',
  ...props
}: IGRPManagedSessionTimeoutProps) {
  const igrpSession = useIGRPSession();
  const router = useRouter();
  const pathname = usePathname();
  if (!igrpSession) return null;
  const {
    state: { status, data },
    actions: { update },
  } = igrpSession;
  // `update()` flips status to `loading`; with data still there it is the same session.
  const hasSession = status === 'authenticated' || (status === 'loading' && !!data);
  if (!hasSession || AUTH_UI_PATH.test(pathname)) return null;

  return (
    <IGRPSessionTimeout
      {...props}
      onContinue={async () => {
        const next = await update();
        if (!next || next.error) throw new Error('session-not-renewed'); // igrp-i18n-ignore
      }}
      onExpire={() => router.replace(logoutUrl)}
    />
  );
}
