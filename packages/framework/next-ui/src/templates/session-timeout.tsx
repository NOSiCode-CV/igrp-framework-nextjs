'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  igrpFormatMessage,
} from '@igrp/igrp-framework-react-design-system';

import { useIGRPChromeI18n } from '../i18n/context.js';

/** localStorage key other tabs of the same origin watch for activity. */
const ACTIVITY_KEY = 'igrp:session-activity'; // igrp-i18n-ignore
const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'] as const;
/** At most one cross-tab broadcast per this window; pointermove fires constantly. */
const BROADCAST_EVERY_MS = 5_000;

export interface IGRPSessionTimeoutProps {
  /** Minutes without pointer or keyboard activity before the session ends. Defaults to 30. */
  idleMinutes?: number;
  /** Seconds before the end at which the warning opens. Defaults to 120. */
  warnSeconds?: number;
  /** «Continuar sessão», e.g. a token refresh. A rejection shows an error in the dialog. */
  onContinue: () => void | Promise<void>;
  /** «Terminar sessão», or no answer before the countdown ends. Called once. */
  onExpire: () => void;
}

function broadcast(at: number) {
  try {
    localStorage.setItem(ACTIVITY_KEY, String(at));
  } catch {
    // Storage blocked: this tab still works, other tabs just don't hear about it.
  }
}

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * Warns before an idle session ends (WCAG 2.2.1). Idle means no pointer or
 * keyboard activity in any tab of this origin. The countdown is a
 * `role="timer"` inside the dialog description: read once when the dialog
 * opens, never every second.
 */
export function IGRPSessionTimeout({
  idleMinutes = 30,
  warnSeconds = 120,
  onContinue,
  onExpire,
}: IGRPSessionTimeoutProps) {
  const chrome = useIGRPChromeI18n().sessionTimeout;
  /** Seconds left while the warning is open; `null` when closed. */
  const [remaining, setRemaining] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const lastActivity = useRef(0);
  const open = useRef(false);
  const expired = useRef(false);
  const continueRef = useRef<HTMLButtonElement>(null);
  const returnFocusTo = useRef<HTMLElement | null>(null);
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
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
    onExpireRef.current();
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
        onExpireRef.current();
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
