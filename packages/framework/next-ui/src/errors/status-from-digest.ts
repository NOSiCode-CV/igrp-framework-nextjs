// Next.js `notFound()`, `forbidden()` and `unauthorized()` throw with this digest.
const HTTP_FALLBACK = /^NEXT_HTTP_ERROR_FALLBACK;(\d{3})$/;
// `@igrp/framework-next`'s `AppError` puts the status in the id: `<ts>-<rand>-<status>|<message>`.
// Twin of `STATUS_IN_ID` in its `app-error.ts`; next-ui cannot import that server package.
const APP_ERROR = /^[^-|]+-[^-|]+-([1-5]\d{2})\|/;

/**
 * HTTP status carried by an error boundary's `error.digest`, or `undefined`.
 *
 * Reads Next.js HTTP fallback digests and `AppError` digests that carry a
 * status. Older `AppError` digests (`<id>|<message>`) and Next's hashed server
 * digests answer `undefined`, so the boundary keeps its generic copy.
 */
export function statusFromDigest(digest: string | undefined): number | undefined {
  const match = digest ? (HTTP_FALLBACK.exec(digest) ?? APP_ERROR.exec(digest)) : null;
  return match ? Number(match[1]) : undefined;
}
