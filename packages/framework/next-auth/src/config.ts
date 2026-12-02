// ─────────────────────────────────────────────────────────────────────────────
// @igrp/framework-next-auth/config
//
// Edge-safety contract:
// The top of this file imports ONLY things that are safe in the Edge runtime
// (types, next-auth/jwt, pure local modules). The full `next-auth` package and
// `next/headers` are heavy Node-only dependencies — `next-auth` transitively
// requires `openid-client`, which uses `crypto` / `stream` / `events` and
// cannot execute in Edge. Pulling them into the top-level module graph drags
// them into any middleware bundle that imports `@igrp/framework-next-auth/config`,
// which is exactly what caused:
//
//   TypeError: Cannot read properties of undefined (reading 'custom')
//     at openid-client/lib/device_flow_handle.js (middleware.js)
//
// To keep the middleware bundle clean, every `next-auth` main package usage
// (handler construction, getServerSession) and every `next/headers` usage
// (cookies) lives inside a function body and uses `await import(...)`. Webpack
// then puts them in a lazy chunk the Edge bundle never reaches.
// ─────────────────────────────────────────────────────────────────────────────

import type { NextApiRequest } from 'next';
import { getToken } from 'next-auth/jwt';
import type { NextAuthOptions, Account } from 'next-auth';
import type { OAuthConfig } from 'next-auth/providers/oauth';

import { interopDefault } from './_interop';
import type { JWT } from './jwt';
import type { Session } from './session';
import {
  createAuthProviderFromEnv,
  getAuthProviderIdFromEnv,
  isAuthDisabled as isAuthDisabledFromEnv,
  isPreviewModeEnabled,
  isOidcManagedProviderId,
  registerIGRPAuthBypass,
  type AuthProviderId,
  type SessionAuthProviderId,
} from './providers';
import {
  applyRecoveredToken,
  configureOidcTokenRecoveryStore,
  forgetRecoveredToken,
  getRecoveredToken,
  isUsableRecoveredToken,
  refreshOidcAccessToken,
  resolveTokenResponseExpiry,
  revokeOidcSession,
  UNKNOWN_EXPIRY_FALLBACK_MS,
} from './oidc';
import type { IGRPTokenRecoveryStore } from './token-store';
import {
  createSessionTokenDecoder,
  createSessionTokenEncoder,
  DEFAULT_SESSION_MAX_AGE_S,
  deleteStoredSession,
  refreshUnderSessionLock,
  registerIGRPServerSession,
  type IGRPSessionStore,
} from './session-store';
import { escapeHtml, sanitizeRedirectUrl, stripAuthApiSuffix, stripBasePath } from './sanitize';
import {
  HOST_LOGOUT_COOKIE,
  buildAuthCookies,
  resolveSecureCookie,
  resolveSecureCookiesFlag,
  sessionCookieName,
} from './cookies';
import { isNextControlFlowError } from './runtime';
import { warnOnce } from './_global-state';

// ─── Config Error ─────────────────────────────────────────────────────────────

/**
 * Thrown when `withIGRPAuth` cannot build a valid provider from the environment
 * (e.g. unsupported `AUTH_PROVIDER` value, missing required env vars).
 *
 * Unlike a construction-time throw, this error is stored inside the auth instance
 * and re-thrown lazily so the module can load cleanly. Next.js App Router error
 * boundaries (`error.tsx` / `global-error.tsx`) will catch it during render and
 * display a proper error page instead of a raw runtime overlay.
 */
export class IGRPAuthConfigError extends Error {
  override readonly name = 'IGRPAuthConfigError' as const;
  readonly code: string;

  constructor(message: string, code = 'AUTH_CONFIG_INVALID') {
    super(message);
    this.code = code;
    Object.setPrototypeOf(this, IGRPAuthConfigError.prototype);
  }
}

/** Structural guard — works across package boundaries and serialisation. */
export function isIGRPAuthConfigError(error: unknown): error is IGRPAuthConfigError {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { name?: unknown }).name === 'IGRPAuthConfigError'
  );
}

// ─── Constants ───────────────────────────────────────────────────────────────

// How many milliseconds before the access-token's `exp` the JWT callback
// starts refreshing proactively. This is also the threshold used by
// getSession() to decide "session expired" on the server side.
//
// CONSTRAINT: the client-side session-poll interval — `sessionArgs.refetchInterval`,
// set by the app, NOT by any env var — interacts with this buffer.
//
// If poll_interval_s >= TOKEN_REFRESH_BUFFER_MS / 1000, the last client poll
// before the buffer window opens will find the token still "valid" (more than
// TOKEN_REFRESH_BUFFER_MS remaining), so no client-side refresh fires. The window
// then opens, server renders inside it trigger the JWT callback and refresh
// correctly — but those refreshes run in read-only RSC context and cannot update
// the session cookie. The cookie is only updated by the NEXT client poll (after
// expiry), which triggers refresh there too. With rotating refresh tokens this
// is handled by the recovery store; without rotation it works via repeated
// refreshes. But if that client-side refresh fails for any reason, the dead
// zone leaves callers with an expired token.
//
// This is why IGRPSessionWatcher exists: it schedules the refresh from
// `session.expiresAt` instead, so correctness no longer depends on tuning the
// fixed poll at all, and the poll is free to be a long backstop.
const TOKEN_REFRESH_BUFFER_MS = 60_000;

// How long BEFORE actual access-token expiry middleware starts redirecting to
// /login. Deliberately much smaller than TOKEN_REFRESH_BUFFER_MS: the jwt
// callback begins refreshing proactively at `expiresAt - TOKEN_REFRESH_BUFFER_MS`
// (60s out), so middleware must stay lenient past that point to give the client
// session poll / focus-refetch a chance to rotate the cookie before a navigation
// is bounced to /login. This is just a small grace to cover in-flight request
// duration (the access token shouldn't die mid-render).
const TOKEN_EXPIRY_GRACE_MS = 10_000;

// Total wall-clock budget for IdP revocation during sign-out. `events.signOut`
// blocks the /api/auth/signout response — and therefore the cookie clear —
// until it settles, and revocation is discovery + revoke in series, so bounding
// the individual fetches is not the same as bounding the user's wait.
const SIGNOUT_REVOCATION_BUDGET_MS = 5000;

// Default middleware matcher, exposed as `auth.config`.
//
// Do NOT `export const { config } = auth` from proxy.ts (middleware.ts before
// Next.js 16): Next reads the proxy `config` at BUILD time by parsing the file, so it must be an
// object literal of string literals. A re-export cannot be parsed and Next
// silently matches EVERY path instead. Copy these values into a literal; the
// template does.
//
// Matchers are basePath-RELATIVE: Next strips `basePath` before matching (the
// same reason `request.nextUrl.pathname` arrives without it), so an app whose
// basePath is `/apps/template` is matched normally. There is deliberately no
// `apps` exclusion: it skipped a top-level `/apps` route *inside* the app,
// which then got no auth check and no security headers.
//
// The reserved names are excluded as WHOLE SEGMENTS (`_next(?:/|$)`), not as
// string prefixes: a bare `(?!_next|…)` lookahead also skipped `/_nextfoo`.
//
// Consumers that additionally filter inside the middleware body (static
// prefixes, extension checks) are duplicating this list — harmless, but the
// matcher is the cheaper place to do it, since a non-matching request never
// wakes the middleware at all.
//
// Static assets are skipped by EXTENSION, not by "contains a dot": the usual
// `.*\..*` also skipped every page route with a dot in a dynamic segment
// (`/users/john.doe`, `/releases/v1.2`), which never woke the middleware. The
// list covers what `public/` and `next build` emit; an asset type outside it
// merely wakes the middleware and must then be let through by the consumer.
// The flip side: a ROUTE HANDLER outside `/api` whose path ends in one of
// these extensions (`/reports/q1.pdf`) never wakes the middleware, so it must
// check the session itself — or live under `/api`, which the third matcher
// always wakes. Security headers that must reach every path
// belong in `next.config` `headers()`, which no matcher limits.
const STATIC_ASSET_EXTENSIONS =
  'ico|png|jpe?g|gif|svg|webp|avif|bmp|css|js|mjs|map|json|txt|xml|webmanifest|woff2?|ttf|otf|eot|pdf|mp4|webm|mp3';
const DEFAULT_MATCHER = [
  '/',
  `/((?!_next(?:/|$)|favicon.ico$|.*\\.(?:${STATIC_ASSET_EXTENSIONS})$).*)`,
  '/api/:path*',
];

// ─── Types ────────────────────────────────────────────────────────────────────

type AnyProvider = OAuthConfig<Record<string, unknown>>;

/**
 * Signature of a NextAuth v4 App Router route handler. Typed with the Web
 * Fetch API shapes (`Request` / `Response`) so this module doesn't need to
 * statically import `next-auth` just to spell the return type.
 */
export type NextAuthHandler = (req: Request, ctx?: unknown) => Promise<Response>;

/**
 * User-supplied callback extensions that run AFTER IGRP defaults.
 * Each receives the already-processed value and may enrich or override fields.
 */
type IGRPAuthCallbackExtensions = {
  /**
   * Runs after the IGRP jwt callback has processed the token.
   * Return the token with any additional custom fields.
   */
  jwt?: (
    params: Parameters<NonNullable<NonNullable<NextAuthOptions['callbacks']>['jwt']>>[0],
    igrpToken: JWT,
  ) => Promise<JWT>;

  /**
   * Runs after the IGRP session callback has processed the session.
   * Return the session with any additional custom fields.
   */
  session?: (
    params: Parameters<NonNullable<NonNullable<NextAuthOptions['callbacks']>['session']>>[0],
    igrpSession: Session,
  ) => Promise<Session>;

  /**
   * Fully replaces the IGRP redirect callback when provided.
   *
   * Beware of the `baseUrl` you receive: next-auth v4 passes `url.origin` —
   * protocol + host ONLY. The `NEXTAUTH_URL` path (your basePath and
   * `/api/auth`) is already stripped, so a custom callback that returns
   * `${baseUrl}${url}` lands OUTSIDE the app under a basePath deployment
   * (`https://host/dashboard` instead of `https://host/apps/core/dashboard`)
   * and 404s at the ingress. Re-add the basePath yourself (from
   * `NEXT_PUBLIC_BASE_PATH`), and keep the open-redirect guards the default
   * callback applies (`sanitizeRedirectUrl`, same-origin check, auth-chrome
   * loop guard). Prefer omitting this and using the default.
   */
  redirect?: NonNullable<NextAuthOptions['callbacks']>['redirect'];
};

type IGRPAuthMiddlewareOptions = {
  /**
   * Login page path used by getLoginRedirectUrl().
   * Defaults to "/login".
   */
  loginUrl?: string;
  /**
   * Custom matcher pattern for Next.js middleware config.
   * Overrides the IGRP default.
   */
  matcher?: string[];
};

export type IGRPAuthOptions = {
  /**
   * Provider selection:
   * - Omit or pass "igrp-auth" / "none" to use IGRP pre-defined providers (reads env vars automatically).
   * - Pass a fully-constructed next-auth Provider object for a custom provider.
   */
  provider?: AuthProviderId | AnyProvider;

  /**
   * Environment source. Defaults to process.env.
   * Override if you need to pass a custom env map (e.g. validated env object).
   *
   * LIMIT: this map governs everything **this package** reads, but it cannot
   * reach inside `next-auth` itself. `next-auth`'s `detectOrigin()` reads
   * `process.env.NEXTAUTH_URL` / `VERCEL` / `AUTH_TRUST_HOST` directly, and
   * that origin is what it uses for its own `callbackUrl` and for the
   * `baseUrl` handed to `callbacks.redirect`. So a caller that passes `env`
   * WITHOUT also setting the corresponding `process.env` values gets a split
   * brain: our cookie naming, redirects and secret follow the map, while
   * next-auth's internals fall back to `http://localhost:3000`.
   *
   * In practice: use `env` to narrow or validate what is already in
   * `process.env`, not to replace it.
   */
  env?: Record<string, string | undefined>;

  /** NextAuth secret. Defaults to process.env.NEXTAUTH_SECRET. */
  secret?: string;

  /** NextAuth pages config (e.g. custom signIn page). */
  pages?: NextAuthOptions['pages'];

  /**
   * NextAuth session config. `maxAge` defaults to 28800 s (8 h), AM's absolute
   * session ceiling, instead of NextAuth's 30 days.
   */
  session?: NextAuthOptions['session'];

  /** Callback extensions that compose on top of IGRP defaults. */
  callbacks?: IGRPAuthCallbackExtensions;

  /** Middleware primitives configuration. */
  middleware?: IGRPAuthMiddlewareOptions;

  /**
   * Called by getSession() when the session token is expired or refresh failed.
   * Use this to redirect to /logout (or any other action) without the package
   * importing next/navigation directly.
   *
   * @example
   * import { redirect } from "next/navigation";
   * withIGRPAuth({ onSessionExpired: () => redirect("/logout") });
   */
  onSessionExpired?: () => void | never;

  /**
   * How auth cookies are named when the app runs under a `basePath`.
   *
   * - `"basePath"` (default) — every NextAuth cookie name is suffixed with a
   *   slug derived from `NEXT_PUBLIC_BASE_PATH`, so two IGRP apps on the same
   *   host under `/apps/a` and `/apps/b` stop overwriting each other's session.
   *   An app at the host root gets a bare `~` suffix
   *   (`next-auth.session-token~`): the stock name is a prefix of every
   *   scoped one, and NextAuth reads session cookies by prefix.
   * - `"none"` — keep NextAuth's stock names. Only safe when no other IGRP app
   *   shares the host: a stock-named app reads, and on a decode error deletes,
   *   every co-hosted app's session cookie.
   *
   * NOTE: switching an existing deployment from `"none"` to `"basePath"` (or
   * changing the basePath) renames the cookie, which signs every current
   * session out exactly once.
   */
  cookieIsolation?: 'basePath' | 'none';

  /**
   * Overrides whether auth cookies are marked `Secure` (and carry the
   * `__Secure-` / `__Host-` prefixes).
   *
   * Defaults to the same signal `next-auth` uses — see
   * `resolveSecureCookiesFlag`. Set it explicitly only for a deployment that
   * terminates plain http behind a trusted proxy, where the default's
   * https assumption is wrong.
   */
  secureCookies?: boolean;

  /**
   * NextAuth's own debug logging. OFF by default in every environment: its
   * debug output includes OAuth token responses and profiles, so tying it to
   * `NODE_ENV=development` put bearer tokens in every dev console. Falls back
   * to `IGRP_AUTH_DEBUG=true` from the env when not set here.
   */
  debug?: boolean;

  /**
   * Shared store for rotated refresh-token recovery. Defaults to an in-memory,
   * per-process store — correct for single-instance or sticky-routed
   * deployments. Multi-replica deployments without sticky sessions should
   * supply an `IGRPTokenRecoveryStore` implementation backed by infrastructure
   * shared across replicas. Implementations must never let `get`/`set` block
   * auth — callers treat thrown errors as cache misses.
   *
   * @example
   * withIGRPAuth({ tokenRecoveryStore: mySharedStore });
   */
  tokenRecoveryStore?: IGRPTokenRecoveryStore;

  /**
   * Server-side store for the session's tokens. With one, the session cookie
   * holds only a random session id plus the expiry/error claims middleware
   * reads (a few hundred bytes) instead of the access, refresh and id tokens
   * (3–4 KB, more with many permissions) — what keeps co-hosted apps under
   * the 8 KB request-header ceiling of nginx and friends.
   *
   * Prefer registering it process-wide with `configureIGRPSessionStore` from
   * `@igrp/framework-next-auth/session-store`, called in `instrumentation.ts`:
   * this instance is usually imported by middleware, and a store passed here
   * drags its client library into the Edge bundle. This option wins over the
   * registered store when both are set. Unset and unregistered, cookies are
   * written exactly as before.
   */
  sessionStore?: IGRPSessionStore;
};

export type IGRPAuthInstance = {
  /**
   * Non-null when the auth provider could not be configured (unsupported
   * `AUTH_PROVIDER` value, missing required env vars, etc.).
   *
   * When set:
   * - `GET` / `POST` return a 500 HTML diagnostic page.
   * - `serverSession` / `getSession` throw this error so App Router error
   *   boundaries can catch and render a proper error page.
   */
  configError: IGRPAuthConfigError | null;

  /** NextAuth options object — pass to NextAuth() if you need to customise further. */
  authOptions: NextAuthOptions;

  /**
   * Route handler for /api/auth/[...nextauth].
   * Re-export as GET and POST from your route file.
   *
   * @example
   * export const { GET, POST } = auth;
   */
  GET: NextAuthHandler;
  POST: NextAuthHandler;

  /**
   * The default middleware matcher, for reference.
   *
   * Do not re-export it (`export const { config } = auth`): Next parses the
   * middleware `config` at build time and needs an object literal of string
   * literals — a re-export is silently ignored and the middleware then runs on
   * every path. Copy the values into a literal `export const config = { matcher: [...] }`.
   */
  config: { matcher: string[] };

  // ── Middleware primitives ──────────────────────────────────────────────────
  // The template owns the middleware function body and uses these helpers
  // to make all auth decisions. This keeps the middleware transparent and
  // extensible — callers can add logging, rate-limiting, custom headers, etc.

  /**
   * Returns true when auth is disabled via AUTH_PROVIDER=none.
   * Use as the first check in your middleware.
   */
  isAuthDisabled: () => boolean;

  /**
   * Returns true when IGRP_PREVIEW_MODE=true.
   * Preview mode bypasses auth entirely for local/demo usage.
   */
  isPreviewMode: () => boolean;

  /**
   * Extracts and decodes the JWT from an incoming Edge request.
   * Returns null when no valid session cookie is present.
   *
   * With a session store, the store is not reachable from Edge: the token
   * carries the expiry and error claims (all `isTokenExpiredOrFailed` needs)
   * but NOT `accessToken` / `refreshToken` / `idToken`. Read those server-side
   * with `getAccessToken()`.
   * Accepts `unknown` to avoid NextRequest version mismatches across packages.
   *
   * @example
   * const token = await auth.getTokenFromRequest(request);
   */
  getTokenFromRequest: (request: unknown) => Promise<JWT | null>;

  /**
   * Returns true when the token is expired or has a refresh error flag.
   * Use to decide whether to redirect to login.
   *
   * @example
   * if (!token || auth.isTokenExpiredOrFailed(token)) return loginRedirect();
   */
  isTokenExpiredOrFailed: (token: JWT) => boolean;

  /**
   * Returns true when another co-hosted app ended the browser's session: the
   * host logout cookie (`igrp.logout-at`, unix seconds) is at or after this
   * token's `authTime`. A token without `authTime` is treated as older than
   * any signal; a missing or malformed cookie means no signal (false).
   * Accepts `unknown` for the request, like `getTokenFromRequest`.
   *
   * @example
   * if (token && auth.isEndedByHostLogout(token, request)) return loginRedirect();
   */
  isEndedByHostLogout: (token: JWT, request: unknown) => boolean;

  /**
   * Resolves an app-relative path against the app's **browser-reachable**
   * origin, including its basePath.
   *
   * This is the single origin resolver for anything that becomes a `Location`
   * header. Middleware that builds its own redirects (`/login`, `/`, …) should
   * go through this rather than `new URL(path, request.url)`: behind a
   * TLS-terminating proxy `request.url` is the *internal* origin
   * (`http://pod:3000/…`), so redirecting to it sends the browser somewhere it
   * cannot reach. Prefers `NEXTAUTH_URL` (minus its `/api/auth` suffix) and
   * falls back to the request origin. `NEXTAUTH_URL_INTERNAL` is never used —
   * it names a server-to-server origin by definition.
   *
   * Accepts `{ url: string }` so it works with any NextRequest version.
   *
   * @example
   * return NextResponse.redirect(auth.resolveAppUrl('/', request));
   */
  resolveAppUrl: (path: string, request: { url: string }) => URL;

  /**
   * `resolveAppUrl` applied to the configured `middleware.loginUrl`
   * (default `/login`). Equivalent to `auth.resolveAppUrl('/login', request)`.
   *
   * @example
   * return NextResponse.redirect(auth.getLoginRedirectUrl(request));
   */
  getLoginRedirectUrl: (request: { url: string }) => URL;

  // ── Server helpers (Node runtime only) ───────────────────────────────────

  /**
   * Gets the raw JWT from the cookie jar (server-side, Node runtime).
   * Useful for API routes that need the raw token.
   */
  getAccessToken: () => Promise<JWT | null>;

  /**
   * Gets the NextAuth session (server-side, Node runtime).
   */
  serverSession: () => Promise<Session | null>;

  /**
   * Gets the session for layout use. Calls onSessionExpired() when the token
   * is expired or refresh has failed.
   * Safe to call from server components and server actions.
   */
  getSession: () => Promise<Session | null>;
};

// ─── Internal helpers ─────────────────────────────────────────────────────────

function resolveProvider(
  provider: IGRPAuthOptions['provider'],
  env: Record<string, string | undefined>,
): AnyProvider | null {
  if (provider == null || typeof provider === 'string') {
    return createAuthProviderFromEnv(
      env,
      provider as AuthProviderId | undefined,
    ) as AnyProvider | null;
  }
  return provider;
}

/** `"true"` / `'true'` / `TRUE` → true; anything else (or unset) → false. */
function envFlag(value: string | undefined): boolean {
  return (
    value
      ?.trim()
      .replace(/^["']|["']$/g, '')
      .toLowerCase() === 'true'
  );
}

/**
 * Runs a caller-supplied `callbacks.*` extension so that a bug in it cannot end
 * the session. next-auth catches a throw from `callbacks.jwt` / `callbacks.session`,
 * logs `JWT_SESSION_ERROR` / `SESSION_ERROR` and — for the jwt callback — CLEARS
 * the session cookie, so a throwing extension signed the user out. The IGRP
 * value is returned instead and the failure is logged loudly, naming the
 * extension. Next control-flow signals (`redirect()`, `notFound()`) are not
 * failures and pass through untouched.
 */
async function runCallbackExtension<T>(
  name: 'jwt' | 'session',
  igrpValue: T,
  extension: () => Promise<T>,
): Promise<T> {
  try {
    return await extension();
  } catch (error) {
    if (isNextControlFlowError(error)) throw error;
    console.error(
      `[withIGRPAuth] callbacks.${name} extension threw — using the IGRP ${name} value without ` +
        'it so the session survives. Fix the extension; next-auth would otherwise clear the session cookie:',
      error,
    );
    return igrpValue;
  }
}

/**
 * The auth chrome itself (`/login`, `/logout`) is never a valid post-auth
 * destination — redirecting there after a successful sign-in bounces the user
 * straight back through the flow they just completed.
 */
const AUTH_CHROME_PATH = /^\/(login|logout)(\/|$|\?)/;

/**
 * `env` is the documented environment source for the whole factory, but
 * `NODE_ENV` is not something a caller normally puts in a validated env map —
 * fall back to the real process env rather than silently treating a custom map
 * as "production".
 */
function resolveNodeEnv(env: Record<string, string | undefined>): string | undefined {
  return env.NODE_ENV ?? process.env.NODE_ENV;
}

function isAuthChromePath(pathOrUrl: string): boolean {
  return AUTH_CHROME_PATH.test(pathOrUrl.split('?')[0] || '');
}

/**
 * Warns once when the IdP issues access tokens whose whole lifetime is inside
 * the proactive-refresh buffer.
 *
 * At that point `expiresAt - TOKEN_REFRESH_BUFFER_MS` is already in the past
 * for a token that was JUST issued, so: the jwt callback refreshes on every
 * single session read (one IdP round-trip per read), and `getSession` — which
 * uses the same buffer to decide "expired" — calls `onSessionExpired()` on a
 * freshly refreshed session, i.e. redirects to /logout forever. The poll-interval
 * constraint below was checked; this one, which is the more destructive half,
 * was not.
 *
 * Unlike the poll-interval check this also warns in production: the condition is
 * a property of the IdP's client configuration, which is exactly what differs
 * between a working dev realm and a broken deployed one.
 */
function warnOnShortTokenLifetime(expiresAt: number): void {
  const lifetimeMs = expiresAt - Date.now();
  if (lifetimeMs > TOKEN_REFRESH_BUFFER_MS) return;

  warnOnce('config.shortTokenLifetime', () =>
    console.warn(
      `[withIGRPAuth] the IdP issued an access token that lives ~${Math.max(0, Math.round(lifetimeMs / 1000))}s, ` +
        `which is inside the ${TOKEN_REFRESH_BUFFER_MS / 1000}s proactive-refresh buffer. Every session read will ` +
        'refresh, and every server render will treat the fresh session as expired and run onSessionExpired ' +
        "(typically a redirect to /logout). Raise the IdP client's access-token lifetime above " +
        `${TOKEN_REFRESH_BUFFER_MS / 1000}s.`,
    ),
  );
}

/**
 * Warns once, in development only, when `IGRP_SESSION_REFETCH_INTERVAL` is set.
 *
 * NOTHING READS THIS VARIABLE. The client poll cadence is whatever the app puts
 * in `sessionArgs.refetchInterval` (in `demo-v1`, a fixed 600s backstop in
 * `src/lib/config/get-session-args.ts`), and the real silent refresh is
 * scheduled adaptively by `IGRPSessionWatcher` from `session.expiresAt`.
 *
 * This check previously compared the env value against TOKEN_REFRESH_BUFFER_MS
 * and warned when it was too large. That could never work: it inspected a
 * variable with no effect on the interval it was guarding, so it passed on the
 * documented `45` while the value that actually reached `SessionProvider` was
 * `600` — ten times past the ceiling it existed to enforce. A guard that reads
 * one value and protects another is not a guard.
 *
 * It now warns about the only thing it can actually observe and be right about:
 * the variable is set, and setting it does nothing. That makes the check
 * *capable of firing correctly*, which the previous version was not.
 */
/**
 * Warns once when NEXTAUTH_URL's path is not `${NEXT_PUBLIC_BASE_PATH}/api/auth`.
 *
 * NextAuth builds the OAuth `redirect_uri` from that path, so both common
 * mistakes pass every other check: without the basePath the IdP sends the user
 * back outside the app (404); without `/api/auth` the callback lands on a page
 * route, the middleware bounces it to /login, and the `callbackUrl` nests on
 * every round. `resolveAppBasePath` can't see either (it strips `/api/auth` and
 * falls back to NEXT_PUBLIC_BASE_PATH), so check the raw path here.
 */
function warnOnNextAuthUrlPath(env: Record<string, string | undefined>): void {
  const raw = env.NEXTAUTH_URL?.trim();
  if (!raw) return;
  let path: string;
  try {
    path = new URL(raw).pathname.replace(/\/+$/, '');
  } catch {
    return; // A malformed URL is NextAuth's own error to report.
  }
  // NextAuth v4 treats an origin-only NEXTAUTH_URL as `/api/auth`.
  const effective = path || '/api/auth';
  const basePath = (env.NEXT_PUBLIC_BASE_PATH ?? process.env.NEXT_PUBLIC_BASE_PATH ?? '')
    .trim()
    .replace(/\/+$/, '');
  const expected = `${basePath && !basePath.startsWith('/') ? `/${basePath}` : basePath}/api/auth`;
  if (effective === expected) return;
  warnOnce('config.nextAuthUrlPath', () =>
    console.warn(
      `[withIGRPAuth] NEXTAUTH_URL path is "${effective}" but must be "${expected}" ` +
        `(NEXT_PUBLIC_BASE_PATH + /api/auth). NextAuth will send redirect_uri ` +
        `"${effective}/callback/<provider>", so the login fails or loops with a nested callbackUrl.`,
    ),
  );
}

function warnOnRefetchIntervalMisconfiguration(env: Record<string, string | undefined>): void {
  const raw = env.IGRP_SESSION_REFETCH_INTERVAL?.trim();
  if (!raw) return;

  warnOnce('config.refetchInterval', () =>
    console.warn(
      `[withIGRPAuth] IGRP_SESSION_REFETCH_INTERVAL is set (${raw}) but nothing reads it — ` +
        'it has no effect on the client session-poll cadence. That is set by the app via ' +
        '`sessionArgs.refetchInterval`, and silent token refresh is scheduled adaptively by ' +
        'IGRPSessionWatcher from `session.expiresAt`, so it needs no tuning. Remove the ' +
        'variable from your .env.',
    ),
  );
}

/**
 * Best-effort extraction of cookie names from an incoming request of unknown
 * shape (NextRequest in Edge). Used only to pick the session-cookie prefix;
 * any failure falls back to an empty list so `getToken` keeps its default.
 */
function extractCookieNames(request: unknown): string[] {
  const cookies = (request as { cookies?: unknown } | null | undefined)?.cookies;
  const getAll = (cookies as { getAll?: () => Array<{ name?: string }> } | undefined)?.getAll;
  if (typeof getAll !== 'function') return [];
  try {
    return getAll
      .call(cookies)
      .map((c) => c?.name ?? '')
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Best-effort read of one cookie value from a request of unknown shape
 * (NextRequest in Edge). Any failure means "no value".
 */
function extractCookieValue(request: unknown, name: string): string | undefined {
  try {
    const cookies = (
      request as { cookies?: { get?: (n: string) => { value?: string } | undefined } }
    )?.cookies;
    return cookies?.get?.(name)?.value;
  } catch {
    return undefined;
  }
}

/**
 * The ONE place this module loads the `next-auth` main package.
 *
 * `await import()` keeps it out of the Edge module graph at RUNTIME, but not at
 * build time: webpack still compiles the lazy chunk for the middleware bundle,
 * and Next's Edge check then rejects what it finds there —
 * `next-auth/utils/logger.js` pulls in `@babel/runtime/regenerator`, whose
 * `Function(...)` fallback fails `next build` with "Dynamic Code Evaluation …
 * not allowed in Edge Runtime".
 *
 * Next inlines `process.env.NEXT_RUNTIME` per compilation (`'edge'` for
 * middleware) and webpack skips a constant-false `if` branch entirely, so the
 * import must sit INSIDE the branch: an early `return`/`throw` before it does
 * not remove it from the Edge build. Nothing in the Edge runtime calls this —
 * the handlers and server-session helpers are Node-only.
 */
function loadNextAuth(): Promise<typeof import('next-auth')> {
  if (process.env.NEXT_RUNTIME !== 'edge') {
    return import('next-auth');
  }
  return Promise.reject(
    new Error(
      '[withIGRPAuth] next-auth cannot run in the Edge runtime. The route handler and ' +
        'serverSession()/getSession() are Node-only; middleware must use the Edge-safe ' +
        'primitives (getTokenFromRequest, isTokenExpiredOrFailed, …).',
    ),
  );
}

/**
 * Lazily loads `next-auth` and returns a constructed handler.
 * Dynamic import so webpack doesn't pull `next-auth` (and transitively
 * `openid-client`) into any Edge bundle that imports `withIGRPAuth`.
 */
async function createNextAuthHandler(
  authOptions: NextAuthOptions,
  debug: boolean,
): Promise<NextAuthHandler> {
  const NextAuthModule = await loadNextAuth();
  const NextAuth = interopDefault(NextAuthModule as unknown as typeof NextAuthModule.default);
  return NextAuth({ ...authOptions, debug }) as unknown as NextAuthHandler;
}

/**
 * Best available expiry for a freshly issued access token, most to least
 * authoritative:
 *   1. `account.expires_at` — what next-auth derived from the token response.
 *   2. `account.expires_in` — present when next-auth could not normalise it.
 *   3. the access token's OWN `exp` claim, when it is a JWT.
 *   4. {@link UNKNOWN_EXPIRY_FALLBACK_MS}.
 *
 * Step 3 matters because an IdP that omits `expires_in` still stamps `exp` into
 * the token it just issued — so "we don't know" is much rarer than a bare
 * `expires_at` check suggests.
 */
function resolveInitialExpiry(
  account: {
    expires_at?: number;
    expires_in?: number;
    access_token?: string;
  },
  isManagedProvider: boolean,
): number | undefined {
  if (typeof account.expires_at === 'number' && Number.isFinite(account.expires_at)) {
    return account.expires_at * 1000;
  }
  // Steps 2-4 are the refresh path's resolution, shared so the two cannot drift.
  let unknown = false;
  const expiresAt = resolveTokenResponseExpiry(account.expires_in, account.access_token, {
    onFallback: () => {
      unknown = true;
    },
  });
  if (!unknown) return expiresAt;
  // A provider this package does not manage has no refresh path to "correct"
  // an invented expiry: the guess would simply become the moment the session
  // dies. A GitHub token, for instance, does not expire and reports no
  // `expires_in`, so the 5-minute fallback used to redirect the user to /logout
  // five minutes after sign-in. Leaving `expiresAt` undefined is what the
  // expiry gates read as "this provider has no token expiry", handing the
  // session's lifetime to the NextAuth cookie — standard NextAuth behaviour.
  if (!isManagedProvider) return undefined;

  console.warn(
    '[next-auth] jwt: the IdP returned no expires_at/expires_in and the access token carries no ' +
      `exp claim — assuming ${UNKNOWN_EXPIRY_FALLBACK_MS / 1000}s. The first refresh will correct it.`,
  );
  return expiresAt;
}

/**
 * Resolves to `fallback` if `promise` has not settled within `ms`. The promise
 * itself is not cancelled — it is left to finish (or fail) in the background;
 * this only bounds how long the caller waits on it.
 */
async function withDeadline<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
  });
  try {
    return await Promise.race([promise, deadline]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Stub handler used when AUTH_PROVIDER=none — avoids constructing NextAuth with empty providers. */
const disabledAuthHandler: NextAuthHandler = async () =>
  new Response('Authentication is disabled (AUTH_PROVIDER=none)', { status: 404 });

/**
 * Stub handler used when auth configuration is invalid — returns a 500 with a
 * diagnostic HTML page.
 *
 * The page is served unauthenticated to anyone who hits `/api/auth/*`. The
 * message names the missing environment variables, which describes the
 * deployment's configuration to a stranger, so in production only the error
 * CODE is shown and the full message goes to the server log instead. In
 * development the message stays on the page, where it is the whole point.
 */
function makeConfigErrorHandler(err: IGRPAuthConfigError, production: boolean): NextAuthHandler {
  if (production) {
    console.error(`[withIGRPAuth] auth configuration error (${err.code}): ${err.message}`);
  }
  const detail = production
    ? 'Authentication is not configured correctly on this deployment. The server log has the details.'
    : err.message;
  const html = [
    '<!DOCTYPE html><html lang="en"><head>',
    '<meta charset="utf-8">',
    '<title>Auth Configuration Error</title>',
    '<style>',
    'body{font-family:system-ui,sans-serif;max-width:600px;margin:4rem auto;padding:0 1rem;color:#111}',
    'h1{color:#b91c1c;margin-bottom:.5rem}',
    'code{background:#f3f4f6;padding:.1em .4em;border-radius:.25em;font-size:.9em}',
    'p{line-height:1.6}',
    '</style>',
    '</head><body>',
    '<h1>Authentication Configuration Error</h1>',
    `<p><strong>Code:</strong> <code>${escapeHtml(err.code)}</code></p>`,
    `<p>${escapeHtml(detail)}</p>`,
    '<p>Check your <code>AUTH_PROVIDER</code> environment variable and ensure all required env vars are set.</p>',
    '</body></html>',
  ].join('');
  return async () =>
    new Response(html, { status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

// ─── Factory ──────────────────────────────────────────────────────────────────

/**
 * Creates a fully configured IGRP auth instance.
 *
 * The instance exposes:
 * - `GET` / `POST`  — route handler for /api/auth/[...nextauth]
 * - `config`        — matcher for proxy.ts (middleware.ts before Next.js 16)
 * - Middleware primitives (`isAuthDisabled`, `isPreviewMode`, `getTokenFromRequest`,
 *   `isTokenExpiredOrFailed`, `getLoginRedirectUrl`) — your proxy.ts uses these
 *   to stay transparent and extensible
 * - Server helpers (`getAccessToken`, `serverSession`, `getSession`)
 *
 * @example — IGRP pre-defined provider (reads env vars automatically)
 * ```ts
 * // src/lib/auth.ts
 * import { withIGRPAuth } from "@igrp/framework-next-auth/config";
 * import { redirect } from "next/navigation";
 *
 * export const auth = withIGRPAuth({
 *   onSessionExpired: () => redirect("/logout"),
 * });
 * ```
 *
 * @example — Custom provider from zero
 * ```ts
 * import GitHubProvider from "next-auth/providers/github";
 *
 * export const auth = withIGRPAuth({
 *   provider: GitHubProvider({
 *     clientId: process.env.GITHUB_ID!,
 *     clientSecret: process.env.GITHUB_SECRET!,
 *   }),
 *   onSessionExpired: () => redirect("/logout"),
 * });
 * ```
 */
export function withIGRPAuth(options: IGRPAuthOptions = {}): IGRPAuthInstance {
  const {
    provider,
    env = process.env,
    pages,
    session: sessionOption,
    callbacks: callbackExtensions = {},
    middleware: middlewareOptions = {},
    onSessionExpired,
    tokenRecoveryStore,
    sessionStore,
    cookieIsolation = 'basePath',
    secureCookies: secureCookiesOption,
    debug = envFlag(env.IGRP_AUTH_DEBUG ?? process.env.IGRP_AUTH_DEBUG),
  } = options;
  const sessionConfig = { maxAge: DEFAULT_SESSION_MAX_AGE_S, ...sessionOption };

  // Resolved once, from the caller's `env` first: a caller that passes a
  // validated env map should not silently get half its config from
  // `process.env`. The process fallback stays so the common case
  // (`env` omitted, or a partial map) is unchanged.
  const secret = options.secret ?? env.NEXTAUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

  if (tokenRecoveryStore) {
    configureOidcTokenRecoveryStore(tokenRecoveryStore);
  }

  const { loginUrl = '/login', matcher = DEFAULT_MATCHER } = middlewareOptions;

  // ── Provider resolution (non-throwing) ────────────────────────────────────
  // Errors here (unsupported AUTH_PROVIDER, missing env vars) used to throw
  // synchronously at module-evaluation time (withIGRPAuth is called at the top
  // level of src/lib/auth.ts). That crashed the module before React loaded, so
  // Next.js showed a raw runtime error overlay with no meaningful UI.
  //
  // We now capture the error and surface it lazily:
  // - GET / POST  →  500 HTML diagnostic page
  // - serverSession / getSession  →  throw so the nearest error.tsx boundary
  //   renders a proper "configuration error" page inside the app chrome.

  let resolvedProvider: AnyProvider | null = null;
  let configError: IGRPAuthConfigError | null = null;

  try {
    resolvedProvider = resolveProvider(provider, env);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const code = (err as { code?: unknown } | null)?.code;
    configError = new IGRPAuthConfigError(
      msg,
      typeof code === 'string' ? code : 'AUTH_CONFIG_INVALID',
    );
  }

  const authIsDisabled = !configError && resolvedProvider === null;

  // ── Secret ────────────────────────────────────────────────────────────────
  // A missing secret is not a soft failure: `getToken` does not throw on one,
  // it fails to decrypt and returns null, so middleware sees "no session" on
  // every request and loops to /login while the route handler separately 500s
  // from NextAuth's own MissingSecret. That reads as "auth is flaky" in a log.
  // Surface it through the same lazy mechanism as a bad provider.
  //
  // Production only, mirroring NextAuth v4 (which derives a throwaway secret in
  // development): dev without a secret is already degraded, but failing the
  // whole app there would break a first-run `pnpm dev` before the user has
  // written their .env.
  if (!configError && !authIsDisabled && !secret) {
    if (resolveNodeEnv(env) === 'production') {
      configError = new IGRPAuthConfigError(
        'NEXTAUTH_SECRET is not set. Without it the session cookie cannot be decrypted: ' +
          'getToken() returns null for every request, so middleware redirects to /login in a loop.',
        'AUTH_SECRET_MISSING',
      );
    } else {
      warnOnce('config.missingSecret', () =>
        console.warn(
          '[withIGRPAuth] NEXTAUTH_SECRET is not set. Session cookies cannot be read by ' +
            'getToken()/middleware, which looks like a /login redirect loop. Required in production.',
        ),
      );
    }
  }

  if (resolveNodeEnv(env) !== 'production') {
    warnOnRefetchIntervalMisconfiguration(env);
  }

  if (!authIsDisabled) warnOnNextAuthUrlPath(env);

  let warnedBasePathMismatch = false;

  /**
   * The app's basePath (`/apps/core`, or `''`) as the BROWSER sees it.
   *
   * Source of truth is the path of NEXTAUTH_URL minus `/api/auth`, because
   * that is what NextAuth itself routes on. NEXT_PUBLIC_BASE_PATH is the
   * fallback for a NEXTAUTH_URL that carries no path. When both are set and
   * disagree, NEXTAUTH_URL wins and we warn once — a mismatch is the
   * misconfiguration behind the login loop, and silent is the worst outcome.
   */
  function resolveAppBasePath(): string {
    const normalize = (p: string) => {
      const t = p.trim().replace(/\/+$/, '');
      return t && !t.startsWith('/') ? `/${t}` : t;
    };
    let fromNextAuthUrl = '';
    try {
      fromNextAuthUrl = normalize(new URL(stripAuthApiSuffix(env.NEXTAUTH_URL ?? '')).pathname);
    } catch {
      // NEXTAUTH_URL unset or malformed — fall through to NEXT_PUBLIC_BASE_PATH.
    }
    const fromEnv = normalize(env.NEXT_PUBLIC_BASE_PATH ?? process.env.NEXT_PUBLIC_BASE_PATH ?? '');
    if (fromNextAuthUrl && fromEnv && fromNextAuthUrl !== fromEnv && !warnedBasePathMismatch) {
      warnedBasePathMismatch = true;
      console.warn(
        `[withIGRPAuth] NEXTAUTH_URL implies basePath "${fromNextAuthUrl}" but NEXT_PUBLIC_BASE_PATH ` +
          `is "${fromEnv}". Using "${fromNextAuthUrl}" for login, post-login and logout redirects — ` +
          'make them agree (NEXT_PUBLIC_BASE_PATH still scopes the auth cookie names).',
      );
    }
    return fromNextAuthUrl || fromEnv;
  }

  /**
   * Browser-reachable app base URL (origin + basePath, no `/api/auth`).
   *
   * next-auth v4 passes the redirect callback `baseUrl = url.origin`, i.e.
   * protocol + host with NO path (see `createCallbackUrl`; pinned by
   * `next-auth-callback-contract.test.ts`). So the origin is taken from
   * `baseUrl` (what the browser actually used) and the basePath is re-derived
   * from NEXTAUTH_URL / NEXT_PUBLIC_BASE_PATH. A `baseUrl` that already carries
   * a path (a custom caller) is trusted as is. NEXTAUTH_URL_INTERNAL is
   * deliberately NOT consulted — it names a server-to-server origin.
   */
  function resolveAppBaseUrl(baseUrl?: string): string {
    let origin = '';
    let path = '';
    try {
      const parsed = new URL(stripAuthApiSuffix(baseUrl ?? ''));
      origin = parsed.origin;
      path = parsed.pathname.replace(/\/+$/, '');
    } catch {
      // Empty/unparseable baseUrl — next-auth never sends one; be defensive.
    }
    if (!origin) return stripAuthApiSuffix(env.NEXTAUTH_URL ?? '');
    return `${origin}${path || resolveAppBasePath()}`;
  }

  /**
   * The provider id stamped onto the JWT at sign-in.
   *
   * Reads the RESOLVED provider, not the environment. `withIGRPAuth` documents
   * `provider: GitHubProvider({...})` as a supported way to bring your own
   * provider, but the env var is untouched in that case — so every custom-provider
   * session used to be stamped `"none"`, and every OIDC helper then treated it as
   * the auth-disabled bypass: discovery resolved to `''`, `fetch('')` threw, and
   * the first refresh force-logged the user out of a healthy session.
   *
   * The documented STRING form (`provider: 'none'`) is honoured the same way.
   * `resolveProvider` already lets it override `AUTH_PROVIDER` for the handler;
   * reading the env here instead stamped the env's id on the token, so the
   * handler and the token lifecycle disagreed about which provider was in play.
   */
  function resolveTokenProviderId(): SessionAuthProviderId {
    if (provider != null && typeof provider === 'object') return provider.id;
    if (typeof provider === 'string') return provider;
    return getAuthProviderIdFromEnv(env);
  }

  /**
   * Whether the OIDC token lifecycle applies to the session this token belongs
   * to.
   *
   * A token minted before `authProviderId` was stamped carries no id at all.
   * Reading that as "unmanaged" would silently strand every live session at the
   * moment of upgrade — no refresh, ever — so it falls back to the environment,
   * exactly as `oidc.getProviderIdFromTokenOrEnv` does. A throwing environment
   * means `configError` is already set and the handlers are replaced; answering
   * "managed" there keeps the pre-existing code path.
   */
  function isManagedSessionToken(token: JWT): boolean {
    if (token.authProviderId !== undefined) {
      return isOidcManagedProviderId(token.authProviderId);
    }
    try {
      return isOidcManagedProviderId(resolveTokenProviderId());
    } catch {
      return true;
    }
  }

  /** Post-auth landing URL: app base + NEXT_PUBLIC_IGRP_APP_HOME_SLUG. */
  function buildHomeUrl(appBaseUrl: string): string {
    const rawSlug = env.NEXT_PUBLIC_IGRP_APP_HOME_SLUG?.trim() || '/';
    const withLeadingSlash = rawSlug.startsWith('/') ? rawSlug : `/${rawSlug}`;
    const safeSlug = sanitizeRedirectUrl(withLeadingSlash, appBaseUrl, '/');
    return `${appBaseUrl}${safeSlug === '/' ? '/' : safeSlug}`;
  }

  // ── Cookie naming ──────────────────────────────────────────────────────────
  // `useSecureCookies` is left to NextAuth (see the note on authOptions below),
  // and it derives the flag from NEXTAUTH_URL's scheme — so mirror exactly that
  // signal here, or the names we write and the names `getToken` reads would
  // disagree.
  const basePath = env.NEXT_PUBLIC_BASE_PATH ?? process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  const secureCookies = secureCookiesOption ?? resolveSecureCookiesFlag(env);
  const authCookies =
    cookieIsolation === 'basePath' ? buildAuthCookies(basePath, secureCookies) : undefined;
  // What `getToken` must look for. Only meaningful when we overrode the names;
  // otherwise `getToken` keeps its own derivation.
  const resolvedSessionCookieName = authCookies ? authCookies.sessionToken.name : undefined;

  // ── Session store codec ────────────────────────────────────────────────────
  // Installed unconditionally: with no store (passed or registered) both are
  // NextAuth's own encode/decode, and the store is looked up per call so one
  // registered from instrumentation.ts after this module loaded still applies.
  // Node reads REQUIRE the stored tokens; middleware (Edge, no store) gets the
  // cookie's own claims, which carry the expiry and error flags it decides on.
  const encodeSessionToken = createSessionTokenEncoder({ store: sessionStore });
  const decodeSessionToken = createSessionTokenDecoder({ store: sessionStore });
  const decodeSessionTokenAtEdge = createSessionTokenDecoder({
    store: sessionStore,
    hydrate: 'optional',
  });

  // ── authOptions ────────────────────────────────────────────────────────────
  // Built synchronously. The options *object* has no Node-only deps; it only
  // becomes Node-only when passed to NextAuth() below, which we defer.

  const authOptions: NextAuthOptions = {
    // Do NOT set useSecureCookies explicitly. NextAuth defaults to
    // `NEXTAUTH_URL.startsWith('https://')`, which is exactly the same
    // signal that `getToken` (next-auth/jwt) uses to derive the cookie name.
    // Overriding it with `NODE_ENV === 'production'` diverges from that:
    // a production build on HTTP (e.g. `next start` on localhost) would have
    // NextAuth write `__Secure-next-auth.session-token` while the middleware's
    // `getToken` reads `next-auth.session-token` → the cookie is never found
    // → infinite redirect to /login. Let both sides default from NEXTAUTH_URL
    // so they are always consistent.
    providers: resolvedProvider ? [resolvedProvider] : [],
    secret,
    // Scoped cookie names — see ./cookies. A root-path app is scoped too (a
    // bare `~` suffix); absent only under `cookieIsolation: 'none'`.
    //
    // `useSecureCookies` is pinned to the SAME value used to build those names.
    // The long-standing note below says not to set it explicitly, because doing
    // so with a *different* signal (NODE_ENV) desynchronised the writer from
    // `getToken`. Once we override the names we are already committed to a
    // scheme decision, so stating it makes both sides agree by construction
    // rather than by both happening to derive it the same way. Only set
    // alongside `cookies`, so `cookieIsolation: 'none'` behaves as before.
    ...(authCookies ? { cookies: authCookies, useSecureCookies: secureCookies } : {}),
    ...(pages ? { pages } : {}),
    session: sessionConfig,
    jwt: { encode: encodeSessionToken, decode: decodeSessionToken },

    callbacks: {
      async jwt(params) {
        const { token, account } = params;
        let igrpToken = token as JWT;

        // Initial sign-in: map account fields onto the JWT
        if (account) {
          const accountTyped = account as Account & { expires_at?: number; expires_in?: number };
          const providerId = resolveTokenProviderId();
          const expiresAt = resolveInitialExpiry(accountTyped, isOidcManagedProviderId(providerId));
          if (expiresAt !== undefined) warnOnShortTokenLifetime(expiresAt);
          igrpToken = {
            ...igrpToken,
            authProviderId: providerId,
            accessToken: accountTyped.access_token,
            idToken: accountTyped.id_token,
            expiresAt,
            refreshToken: accountTyped.refresh_token,
            // Sign-in time (unix seconds); compared with the host logout cookie.
            authTime: Math.floor(Date.now() / 1000),
          };
        }

        // Locale claim. Runs before the managed-token early return so a custom
        // provider's `profile()` mapper gets the same treatment. Raw string,
        // no validation: `@igrp/framework-next/i18n` normalises on read.
        if (account) {
          const userLocale = (params.user as { locale?: unknown } | undefined)?.locale;
          const profileLocale = (params.profile as { locale?: unknown } | undefined)?.locale;
          const claim = typeof userLocale === 'string' ? userLocale : profileLocale;
          if (typeof claim === 'string') igrpToken = { ...igrpToken, locale: claim };
        }
        if (params.trigger === 'update') {
          const requested = (params.session as { locale?: unknown } | undefined)?.locale;
          if (typeof requested === 'string') igrpToken = { ...igrpToken, locale: requested };
        }

        // A provider this package does not manage owns its own token lifecycle:
        // there is no discovery document, no token endpoint and no credentials
        // to refresh with. Everything below — the expiry buffer, the recovery
        // store, refresh — is OIDC machinery that cannot apply,
        // and running it anyway is what used to end custom-provider sessions on
        // a schedule (first by forcing a logout, then by inventing an expiry).
        // Hand the token straight to the caller's extension instead.
        const withJwtExtension = (value: JWT): Promise<JWT> | JWT =>
          callbackExtensions.jwt
            ? runCallbackExtension('jwt', value, () => callbackExtensions.jwt!(params, value))
            : value;

        if (!isManagedSessionToken(igrpToken)) {
          return withJwtExtension(igrpToken);
        }

        // Token still valid — return as-is (with 60s proactive refresh buffer).
        // Clear any stale `error` / `forceLogout` carried over from an earlier
        // failed attempt: if `expiresAt` is comfortably in the future we are
        // NOT going to refresh on this call, so a leftover error flag would
        // stick to the cookie forever and trip the client-side session
        // watcher into looping the user to /logout even though the access
        // token is fine. This can happen when a successful refresh runs
        // inside a server component (where cookies() is read-only and the
        // rotated token can't be persisted) and the next route-handler poll
        // sees a stale-but-still-valid token.
        if (igrpToken.expiresAt && Date.now() < igrpToken.expiresAt - TOKEN_REFRESH_BUFFER_MS) {
          if (igrpToken.error || igrpToken.forceLogout) {
            igrpToken = { ...igrpToken, error: undefined, forceLogout: false };
          }
          return withJwtExtension(igrpToken);
        }

        // Access token expired (or within its refresh buffer).
        //
        // First, try to recover a rotated token from a recent refresh that
        // could not persist its cookie (e.g. a refresh that ran inside an RSC
        // render). This MUST run before the refresh: after rotation the
        // cookie's refresh token is spent, and presenting it again reads as
        // reuse and revokes the session.
        const recovered = await getRecoveredToken(igrpToken.refreshToken);
        if (isUsableRecoveredToken(recovered)) {
          // Take only the auth material: the stored token was built by whichever
          // caller performed the rotation, so adopting it wholesale would import
          // that caller's custom claims into this session.
          igrpToken = applyRecoveredToken(igrpToken, recovered);
        }

        // Recovery may hand back an entry whose ACCESS token is already spent —
        // the entry lives for RECOVERY_TTL_MS, which can outlast it. Adopting it
        // is still right (it carries the rotated, still-valid refresh token),
        // but the session is not healthy yet, so re-check rather than returning
        // a token that is expired on arrival. Re-reading `expiresAt` here is
        // also what makes a garbage store entry recoverable instead of sticky.
        const stillNeedsRefresh =
          !igrpToken.expiresAt || Date.now() >= igrpToken.expiresAt - TOKEN_REFRESH_BUFFER_MS;

        if (stillNeedsRefresh) {
          // The refresh runs under the session store's refresh lock (when there
          // is one), so only one replica spends this refresh token; a replica
          // that loses the race adopts the winner's result from the store.
          //
          // There is deliberately NO introspection of the refresh token first.
          // The refresh itself reports a revoked or expired token
          // (`invalid_grant`), so introspection added an IdP round-trip to
          // every refresh and nothing else — and it was a second way to present
          // a rotated-out refresh token, which the IdP treats exactly like a
          // replayed refresh (`token_type_hint=refresh_token` → reuse detection
          // → the session is revoked).
          igrpToken = await refreshUnderSessionLock(
            igrpToken,
            { store: sessionStore, secret, maxAge: sessionConfig?.maxAge },
            async (tokenToRefresh) => {
              try {
                const refreshed = await refreshOidcAccessToken(tokenToRefresh, env);
                if (refreshed.error) {
                  // refreshOidcAccessToken returns an error-flagged JWT on failure
                  // rather than throwing. Surface it here so the cause is visible.
                  console.error(
                    '[next-auth] jwt: token refresh returned error flag — user will be logged out. ' +
                      'Check: (1) IdP token endpoint is reachable, (2) refresh token has not expired or ' +
                      'been revoked, (3) client credentials are correct, (4) token rotation — with ' +
                      'several replicas and no session store (IGRP_SESSION_STORE_URL), a concurrent ' +
                      'refresh on another pod may have consumed this refresh token.',
                    { error: refreshed.error },
                  );
                } else if (typeof refreshed.expiresAt === 'number') {
                  // Also check REFRESHED tokens, not just the one minted at
                  // sign-in: an IdP client whose access-token lifetime is
                  // shortened after deployment would otherwise never trip the
                  // warning, and that is precisely when the refresh storm starts.
                  warnOnShortTokenLifetime(refreshed.expiresAt);
                }
                return refreshed;
              } catch (error) {
                console.error(
                  '[next-auth] jwt: refreshOidcAccessToken threw unexpectedly — user will be logged out.',
                  error,
                );
                return { ...tokenToRefresh, error: 'RefreshAccessTokenError', forceLogout: true };
              }
            },
          );
        }

        return withJwtExtension(igrpToken);
      },

      // SECURITY: copies accessToken onto the client session by design (the browser AM client needs it); never log/serialize the session client-side. idToken stays in the JWT: only server-side logout reads it. See the Session type JSDoc in session.ts.
      async session(params) {
        const { session, token } = params;
        const tokenTyped = token as JWT;
        let igrpSession = session as Session;

        if (tokenTyped) {
          igrpSession = {
            ...igrpSession,
            accessToken: tokenTyped.accessToken,
            authProviderId: tokenTyped.authProviderId,
            error: tokenTyped.error,
            expiresAt: tokenTyped.expiresAt,
            forceLogout: tokenTyped.forceLogout,
          };

          // `Session['user'].id` is part of this package's public type (and of
          // the `next-auth` module augmentation in ./types), but this callback
          // fully replaces NextAuth's default session callback — which is what
          // would otherwise be the only thing touching `session.user`. Without
          // this, `user.id` was declared and permanently `undefined`. NextAuth
          // puts the provider's subject in `token.sub`; `token.user.id` wins
          // when a `callbacks.jwt` extension has set a more specific value.
          const tokenUserId = tokenTyped.user?.id ?? tokenTyped.sub;
          const tokenLocale = tokenTyped.locale;
          if (tokenUserId || tokenLocale) {
            igrpSession = {
              ...igrpSession,
              user: {
                ...igrpSession.user,
                ...(tokenUserId ? { id: tokenUserId } : {}),
                // Only when present: apps without i18n keep an identical
                // session shape (no `locale: undefined` key).
                ...(tokenLocale ? { locale: tokenLocale } : {}),
              },
            };
          }
        }

        if (callbackExtensions.session) {
          return runCallbackExtension('session', igrpSession, () =>
            callbackExtensions.session!(params, igrpSession),
          );
        }
        return igrpSession;
      },

      async redirect(params) {
        if (callbackExtensions.redirect) {
          return callbackExtensions.redirect(params);
        }

        const { url, baseUrl } = params;

        // Resolve every destination against the *app* base URL, never
        // NEXTAUTH_URL_INTERNAL: that variable names a server-reachable origin
        // (container DNS / cluster service) and must never become a `Location`
        // header — in the only deployments that set it, it is by definition not
        // reachable from the browser. NextAuth's `baseUrl` is only the ORIGIN
        // the browser used; the basePath is re-derived in `resolveAppBaseUrl`.
        const appBaseUrl = resolveAppBaseUrl(baseUrl);
        const home = buildHomeUrl(appBaseUrl);
        let appBasePathname = '';
        try {
          appBasePathname = new URL(appBaseUrl).pathname.replace(/\/+$/, '');
        } catch {
          // unparseable base — treat as root
        }

        // No useful callbackUrl — land on home. NextAuth passes `url === baseUrl`
        // (the bare origin) when no callbackUrl was supplied; also accept the
        // app base itself.
        if (
          !url ||
          url === baseUrl ||
          url === `${baseUrl}/` ||
          url === appBaseUrl ||
          url === `${appBaseUrl}/`
        ) {
          return home;
        }

        // Relative same-origin path (e.g. "/some/page") — validate through the
        // shared sanitizer (rejects "//", "/\", %5C, and "/../" traversal).
        // Callers disagree on whether a relative callbackUrl already carries the
        // basePath (middleware's nextUrl.pathname does not; a client reading
        // location.pathname does), so strip it once — on a segment boundary —
        // and re-prefix exactly once. Auth-chrome is judged on the stripped path.
        if (url.startsWith('/') && !url.startsWith('//')) {
          const safe = sanitizeRedirectUrl(url, appBaseUrl, '');
          if (!safe || !safe.startsWith('/')) return home;
          const relative = stripBasePath(safe, appBasePathname) ?? safe;
          if (isAuthChromePath(relative)) return home;
          return `${appBaseUrl}${relative}`;
        }

        // Absolute URL — only honor when it is on the app origin AND under the
        // app's basePath. A same-origin URL outside the basePath belongs to a
        // sibling app or an ingress route this app does not own; following it
        // after login would land the user in someone else's page (or a 404).
        try {
          const parsed = new URL(url);
          const base = new URL(appBaseUrl);
          if (parsed.origin === base.origin) {
            const relative = stripBasePath(parsed.pathname, appBasePathname);
            if (relative === null) return home;
            return isAuthChromePath(relative) ? home : url;
          }
        } catch {
          // fall through to home
        }
        return home;
      },
    },

    events: {
      async signOut(message) {
        // Skip revocation when auth is disabled or in preview mode — no real token exists.
        if (authIsDisabled || configError || isPreviewModeEnabled(env)) return;

        // JWT sessions carry { token }; DB sessions carry { session }.
        // This package uses JWT sessions only, but guard defensively.
        const token = ('token' in message ? message.token : null) as JWT | null;
        if (!token) return;

        // F1a — await revocation so the /api/auth/signout response is delayed
        // until the IdP has confirmed (or refused) the revoke. This closes the
        // race where the client called `window.location.replace(endSessionUrl)`
        // before the revoke `fetch()` had finished — browser navigation aborts
        // in-flight requests.
        //
        // Bounded as a WHOLE rather than per hop: revocation does discovery
        // (one timeout) and then the revoke call (another), serially, so the
        // per-fetch ceiling alone allows roughly double the wait on a cold
        // discovery cache — all of it delaying the session-cookie clear.
        //
        // Revocation must still never **throw** — local sign-out always
        // succeeds, even if the IdP is unreachable. Errors surface as logs.
        //
        // The budget covers EVERY remote hop this event makes, not just the
        // revoke: the recovery-store cleanup below can also be a network call
        // when a shared store is configured, and an unbounded await there would
        // hold the cookie clear open for exactly as long as that store is down.
        const signOutDeadline = Date.now() + SIGNOUT_REVOCATION_BUDGET_MS;
        const remainingBudget = () => Math.max(0, signOutDeadline - Date.now());

        // Revoke the LIVE refresh token. After a rotation that ran where the
        // cookie could not be persisted (an RSC render), the cookie still holds
        // the consumed token and the rotated one sits in the recovery store.
        // Revoking the cookie's copy is a no-op at the IdP, and the cleanup
        // below then dropped the store entry — the only valid refresh token
        // simply vanished, unrevoked, until its own expiry. Peek the store
        // first, exactly as the jwt callback does, and revoke what it holds.
        // Same shape-only adoption as the jwt callback: an expired recovered
        // access token is fine, its refresh token is what revocation needs.
        const recovered = await withDeadline(
          getRecoveredToken(token.refreshToken),
          remainingBudget(),
          null,
        );
        const liveToken = isUsableRecoveredToken(recovered)
          ? applyRecoveredToken(token, recovered)
          : token;

        try {
          const result = await withDeadline(revokeOidcSession(liveToken, env), remainingBudget(), {
            ok: false as const,
            reason: 'timeout' as const,
          });
          if (!result.ok) {
            console.warn('[next-auth.events.signOut] token revocation skipped/failed', result);
          }
        } catch (err) {
          // Belt-and-braces — `revokeOidcSession` is supposed to catch its own
          // network errors and tag them, but defend against future changes.
          console.error('[next-auth.events.signOut] token revocation threw:', err);
        }

        // Drop this session's rotation-recovery entry. The entry exists to
        // bridge an RSC rotation to the next persisting read; once the user has
        // signed out there is no next read, and leaving it would keep a token
        // bundle for a dead session in the store for the rest of its TTL.
        //
        // Entries are keyed by the CONSUMED refresh token, so this clears the
        // case that matters — a rotation whose cookie was never persisted, i.e.
        // the cookie still holds the consumed token. A rotation that DID persist
        // leaves an entry keyed by a token this session no longer knows; that
        // one still expires by TTL. Bounded by the shared sign-out budget above.
        await withDeadline(forgetRecoveredToken(token.refreshToken), remainingBudget(), undefined);

        // Drop the stored session, so its id stops resolving even if a copy of
        // the cookie survives the clear (another tab, a stolen copy). Same
        // shared budget: a slow store must not hold the cookie clear open.
        await withDeadline(
          deleteStoredSession(token, { store: sessionStore }),
          remainingBudget(),
          undefined,
        );
      },
    },
  };

  // ── Route handler (lazy) ──────────────────────────────────────────────────
  // `NextAuth()` is only called on the first request that hits GET/POST, which
  // only happens in Node runtime (the /api/auth/[...nextauth] route). This
  // keeps `next-auth` + `openid-client` out of the Edge middleware bundle.

  // The PROMISE is memoized, not the result, so concurrent first requests share
  // one construction (the same reason `readSessionOnce` below is a promise).
  // A failed construction is forgotten so the next request retries it rather
  // than serving the rejection forever.
  let handlerOnce: Promise<NextAuthHandler> | undefined;
  function ensureHandler(): Promise<NextAuthHandler> {
    handlerOnce ??= createNextAuthHandler(authOptions, debug).catch((error: unknown) => {
      handlerOnce = undefined;
      throw error;
    });
    return handlerOnce;
  }

  const handlerGET: NextAuthHandler = async (req, ctx) => {
    const h = await ensureHandler();
    return h(req, ctx);
  };
  const handlerPOST: NextAuthHandler = async (req, ctx) => {
    const h = await ensureHandler();
    return h(req, ctx);
  };

  // ── Middleware primitives (Edge-safe) ─────────────────────────────────────

  // Answers from the RESOLVED provider, like the handlers do, so the two can
  // never disagree. Reading only the env here meant `provider: 'none'` served
  // 404 handlers while the middleware bounced every request to /login, and the
  // reverse — `provider: 'igrp-auth'` with `AUTH_PROVIDER=none` — let the
  // middleware fail OPEN while the handlers ran real auth. With no `provider`
  // option the answer is the env's, as before.
  function isAuthDisabled(): boolean {
    if (authIsDisabled) return true;
    if (provider != null) return false;
    return isAuthDisabledFromEnv(env);
  }

  function isPreviewMode(): boolean {
    return isPreviewModeEnabled(env);
  }

  async function getTokenFromRequest(request: unknown): Promise<JWT | null> {
    const secureCookie = resolveSecureCookie(
      extractCookieNames(request),
      resolvedSessionCookieName ? basePath : undefined,
    );
    return (await getToken({
      req: request as Parameters<typeof getToken>[0]['req'],
      secret,
      decode: decodeSessionTokenAtEdge,
      ...(secureCookie !== undefined ? { secureCookie } : {}),
      // When we renamed the cookies, `getToken`'s own derivation would look for
      // the stock name and find nothing.
      ...(resolvedSessionCookieName
        ? { cookieName: sessionCookieName(basePath, secureCookie ?? secureCookies) }
        : {}),
    })) as JWT | null;
  }

  // Also judges a Session (same `expiresAt` / `error` claims) in getSession.
  function isTokenExpiredOrFailed(token: Pick<JWT, 'expiresAt' | 'error'>): boolean {
    const expiresAt = typeof token.expiresAt === 'number' ? token.expiresAt : undefined;
    const isExpired = expiresAt !== undefined && expiresAt <= Date.now() + TOKEN_EXPIRY_GRACE_MS;
    // `token.error` is only ever set to 'RefreshAccessTokenError' (the refresh
    // path flattens the IdP's OAuth error body into this single flag), so that
    // is the only failure value to check here.
    return isExpired || token.error === 'RefreshAccessTokenError';
  }

  function isEndedByHostLogout(token: JWT, request: unknown): boolean {
    const raw = extractCookieValue(request, HOST_LOGOUT_COOKIE);
    const logoutAt = raw === undefined || raw.trim() === '' ? NaN : Number(raw);
    if (!Number.isFinite(logoutAt)) return false;
    return typeof token.authTime !== 'number' || token.authTime <= logoutAt;
  }

  function resolveAppUrl(path: string, request: { url: string }): URL {
    // Same basePath rule as the post-login/logout redirects, or login and
    // logout land in different apps when the two env vars disagree.
    const basePath = resolveAppBasePath();
    const relative = path.startsWith('/') ? path : `/${path}`;

    // NEXTAUTH_URL_INTERNAL is a server-to-server origin and must never end up
    // in a `Location` header — this URL is handed straight to
    // NextResponse.redirect(). Use the public NEXTAUTH_URL (minus its
    // `/api/auth` suffix), falling back to the request's own origin.
    const configuredBase = stripAuthApiSuffix(env.NEXTAUTH_URL ?? '');
    if (configuredBase) {
      try {
        return new URL(`${basePath}${relative}`, new URL(configuredBase).origin);
      } catch {
        // Malformed NEXTAUTH_URL — fall through to the request origin.
      }
    }

    return new URL(`${basePath}${relative}`, request.url);
  }

  function getLoginRedirectUrl(request: { url: string }): URL {
    return resolveAppUrl(loginUrl, request);
  }

  // ── Server helpers (Node runtime only — dynamic imports) ──────────────────

  async function getAccessToken(): Promise<JWT | null> {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const all = cookieStore.getAll();
    const secureCookie = resolveSecureCookie(
      all.map((c) => c.name),
      resolvedSessionCookieName ? basePath : undefined,
    );
    const token = await getToken({
      req: {
        cookies: Object.fromEntries(all.map((c) => [c.name, c.value])),
      } as NextApiRequest,
      secret,
      decode: decodeSessionToken,
      ...(secureCookie !== undefined ? { secureCookie } : {}),
      ...(resolvedSessionCookieName
        ? { cookieName: sessionCookieName(basePath, secureCookie ?? secureCookies) }
        : {}),
    });
    return token as JWT | null;
  }

  // One `getServerSession` per request. A layout tree reads the session from
  // several places that render in parallel (the root layout for the client
  // SessionProvider, the authenticated layout via `getSession`), and each read
  // decrypts the cookie and runs the `jwt` + `session` callbacks again.
  // React.cache scopes the memo to the current RSC render; outside one (Route
  // Handlers, Server Actions) it is a passthrough, so nothing is ever shared
  // across requests. `react` is loaded lazily next to `next-auth` so the
  // Edge-reachable static graph of this module is unchanged. The init promise
  // is memoized so concurrent first calls share one wrapper.
  let readSessionOnce: Promise<() => Promise<Session | null>> | undefined;

  async function serverSession(): Promise<Session | null> {
    if (configError) throw configError;
    if (authIsDisabled) return null;
    readSessionOnce ??= Promise.all([loadNextAuth(), import('react')]).then(
      ([{ getServerSession }, { cache }]) =>
        cache(async () => (await getServerSession(authOptions)) as Session | null),
    );
    return (await readSessionOnce)();
  }

  async function getSession(): Promise<Session | null> {
    if (configError) throw configError;

    let session: Session | null;
    try {
      session = await serverSession();
    } catch (error) {
      // `getServerSession` reads cookies/headers, so during a prerender it
      // throws Next's static-render bailout. That is control flow, not a
      // failure: swallowing it reports "no session", the route never gets
      // marked dynamic, and the page renders (and can be cached) as logged
      // out. The same applies to a redirect()/notFound() raised from a
      // caller-supplied callback. Only genuine read failures — cookie decode,
      // a changed NEXTAUTH_SECRET — become "no session".
      if (isNextControlFlowError(error)) throw error;
      if (isIGRPAuthConfigError(error)) throw error;
      return null;
    }

    if (!session) return null;

    // Same rule as middleware: real expiry minus a small grace, NOT the 60 s
    // refresh buffer. A refresh that hit a discovery failure returns the token
    // unchanged, so a still-valid token inside the buffer must not log out.
    // Expired access token or a failed refresh: hand control to onSessionExpired
    // (typically `redirect('/logout')`). This MUST run outside the try/catch
    // above — `redirect()` signals via a thrown NEXT_REDIRECT error, and
    // swallowing it would silently cancel the redirect, leaving a dead session
    // mounted until the next access-token-bearing request 401s into the error
    // boundary.
    if (isTokenExpiredOrFailed(session)) {
      onSessionExpired?.();
      return null;
    }

    return session;
  }

  // Lets `@igrp/framework-next`'s permission checks read the token this
  // instance just refreshed instead of the stale cookie. Last instance wins:
  // one per app process. Not registered when there is nothing real to read.
  if (!configError && !authIsDisabled) registerIGRPServerSession(serverSession);
  // `isIgrpAuthBypass()` (server actions, permissions, the template) then
  // answers like the middleware, which asks this instance.
  registerIGRPAuthBypass(() => isPreviewMode() || isAuthDisabled());

  // ── Return ─────────────────────────────────────────────────────────────────

  const configErrorHandler = configError
    ? makeConfigErrorHandler(configError, resolveNodeEnv(env) === 'production')
    : null;

  return {
    configError,
    authOptions,
    // Priority: config error > auth disabled (none) > normal handler
    GET: configErrorHandler ?? (authIsDisabled ? disabledAuthHandler : handlerGET),
    POST: configErrorHandler ?? (authIsDisabled ? disabledAuthHandler : handlerPOST),
    config: { matcher },
    isAuthDisabled,
    isPreviewMode,
    getTokenFromRequest,
    isTokenExpiredOrFailed,
    isEndedByHostLogout,
    resolveAppUrl,
    getLoginRedirectUrl,
    getAccessToken,
    serverSession,
    getSession,
  };
}
