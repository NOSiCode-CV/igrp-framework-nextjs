// ─────────────────────────────────────────────────────────────────────────────
// AppError — server-component error that passes a user-friendly message to
// the client through React's `digest` field, bypassing Next.js production
// sanitization of `error.message`.
//
// When to use which error type:
//   • `IgrpError` subclasses (from `@igrp/framework-next/errors`) — framework
//     internals and any failure that has a stable machine code registered in
//     the app's `COPY_BY_CODE` map. Preferred for classifiable, repeatable
//     failures.
//   • `AppError` (this file) — ad-hoc server errors where the message is
//     constructed at throw time and there is no pre-registered code. The
//     public message survives production sanitization via `digest`.
//
// Usage (server component / server action):
//   import { AppError } from '@igrp/framework-next/app-error';
//   throw new AppError({
//     internalMessage: 'fetchUserProfile failed: status 503',
//     publicMessage: 'Não foi possível carregar o seu perfil.',
//   });
//
// Usage (error boundary resolver):
//   import { parsePublicDigest } from '@igrp/framework-next/app-error';
//   const { message } = parsePublicDigest(error.digest);
// ─────────────────────────────────────────────────────────────────────────────

import { logger } from './logger.js';

/**
 * Delimiter used in digest to pass user-friendly messages through production
 * sanitization. React leaves `digest` untouched; `error.message` is
 * sanitized in production builds.
 */
export const PUBLIC_ERROR_DELIMITER = '|';

/**
 * Correlation id shape: `<base36 timestamp>-<base36 random>`.
 *
 * Previously `${number}-${string}`, which `Date.now().toString(36)` does not
 * produce — base 36 is mostly letters — so the declared type was only true by
 * virtue of the `as` cast that silenced it.
 */
export type PublicErrorId = `${string}-${string}`;
export type PublicErrorMessage = `${PublicErrorId}${typeof PUBLIC_ERROR_DELIMITER}${string}`;

// The HTTP status rides in the id as a third segment (`<ts>-<rand>-<status>`):
// readers that split on the first `|` keep working, and the reference shown to
// users matches the logged `publicErrorId`. Neither base-36 part contains `-`.
const STATUS_IN_ID = /^[^-|]+-[^-|]+-([1-5]\d{2})$/;

function generateErrorId(status?: number): PublicErrorId {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 8);
  return status === undefined ? `${timestamp}-${random}` : `${timestamp}-${random}-${status}`;
}

/** An integer HTTP error status (400–599), else `undefined`. */
function httpErrorStatus(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value >= 400 && value <= 599
    ? value
    : undefined;
}

/**
 * A machine-stable error code: upper-case letters, digits and `_`, e.g.
 * `IGRP_APP_HOME_SLUG_INVALID`. Only a code of this shape may ride in a digest,
 * because the digest is visible to the client.
 */
const PUBLIC_CODE_PATTERN = /^[A-Z][A-Z0-9_]*$/;

/**
 * Builds the digest an `IgrpError` carries: `<id>|<code>`, the same shape as an
 * `AppError` digest with the code in the public slot. Returns `undefined` for a
 * code that is not machine-stable, so free text never reaches the client.
 */
export function encodePublicCodeDigest(code: string): PublicErrorMessage | undefined {
  return PUBLIC_CODE_PATTERN.test(code)
    ? `${generateErrorId()}${PUBLIC_ERROR_DELIMITER}${code}`
    : undefined;
}

/**
 * Parses `error.digest` to extract the correlation id and the public part.
 *
 * The public part is a `code` when it has the shape of a machine-stable code
 * (an `IgrpError`), else a `message` (an `AppError`). `status` is the HTTP
 * status, when the `AppError` carried one. Returns all `null` for
 * any digest that does not contain `PUBLIC_ERROR_DELIMITER` (Next's own
 * digests and its hashes).
 */
export function parsePublicDigest(digest: string | undefined): {
  errorId: string | null;
  message: string | null;
  code: string | null;
  status: number | null;
} {
  if (!digest?.includes(PUBLIC_ERROR_DELIMITER)) {
    return { errorId: null, message: null, code: null, status: null };
  }
  const idx = digest.indexOf(PUBLIC_ERROR_DELIMITER);
  const errorId = digest.slice(0, idx).trim() || null;
  const publicPart = digest.slice(idx + 1).trim() || null;
  const code = publicPart && PUBLIC_CODE_PATTERN.test(publicPart) ? publicPart : null;
  const match = errorId ? STATUS_IN_ID.exec(errorId) : null;
  return {
    errorId,
    message: code ? null : publicPart,
    code,
    status: match ? Number(match[1]) : null,
  };
}

/**
 * Extracts a displayable message from a boundary-caught error.
 *
 * Priority order:
 *   1. If `error.digest` was set by `AppError`, returns the encoded message.
 *   2. In development, returns `error.message` verbatim (not sanitized).
 *   3. Falls back to `fallback` (pt-PT by default; pass the translated generic copy).
 */
export function getDisplayableErrorMessage(
  error: Error & { digest?: string },
  fallback = 'Ocorreu um erro. Por favor, tente novamente.',
): {
  message: string;
  errorId: string | null;
} {
  const { errorId, message } = parsePublicDigest(error.digest);
  if (message) {
    return { message, errorId };
  }
  const rawMessage = error.message;
  const isSanitized =
    rawMessage.includes('omitted in production') ||
    rawMessage.includes('specific message is omitted');
  if (process.env.NODE_ENV !== 'production' && !isSanitized && rawMessage) {
    return { message: rawMessage, errorId: error.digest ?? null };
  }
  return { message: fallback, errorId: error.digest ?? null };
}

/**
 * Error class for server components / server actions that need to surface a
 * specific user-facing message in production.
 *
 * Next.js redacts `error.message` across the server→client boundary in
 * production, but leaves `error.digest` untouched. `AppError` encodes the
 * public message into `digest` so `parsePublicDigest` / `resolveErrorCopy`
 * can recover it inside an `error.tsx` boundary.
 *
 * The internal message (and the original error, if provided) are logged
 * server-side via `logger.error` at construction time.
 */
export class AppError extends Error {
  public readonly publicErrorId: PublicErrorId;
  public readonly publicMessage: string;
  /** HTTP status of the failure, when known; encoded into `digest`. */
  public readonly status: number | undefined;
  public digest: string;

  constructor({
    error,
    internalMessage,
    publicMessage,
    status,
  }: {
    /**
     * Original cause — logged server-side, never sent to the client. When it
     * carries an HTTP error `status` (e.g. the Access Management client's
     * `ApiClientError`), that status is used unless `status` is given.
     */
    error?: unknown;
    /** HTTP status (400–599) of the failure, e.g. 404 or 503. Others are ignored. */
    status?: number;
    /** Developer-facing message — logged server-side only. */
    internalMessage?: string;
    /** User-facing message — encoded into `digest` and recovered client-side. */
    publicMessage?: string;
  }) {
    const httpStatus =
      httpErrorStatus(status) ??
      httpErrorStatus(
        typeof error === 'object' && error !== null
          ? (error as { status?: unknown }).status
          : undefined,
      );
    const publicErrorId = generateErrorId(httpStatus);
    // No message travels without one: the boundary then shows its own translated generic copy.
    const publicMessageOrDefault = publicMessage ?? '';

    const digestValue: PublicErrorMessage = `${publicErrorId}${PUBLIC_ERROR_DELIMITER}${publicMessageOrDefault}`;

    super(digestValue);
    this.name = 'AppError';
    this.digest = digestValue;
    this.publicErrorId = publicErrorId;
    this.publicMessage = publicMessageOrDefault;
    this.status = httpStatus;

    if (internalMessage || error) {
      logger.error(internalMessage ?? 'AppError', error, {
        publicErrorId,
        publicMessage: publicMessageOrDefault,
        status: httpStatus,
      });
    }
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
