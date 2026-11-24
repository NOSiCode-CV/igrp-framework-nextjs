// Next.js `notFound()`, `forbidden()` and `unauthorized()` throw with this digest.
const HTTP_FALLBACK = /^NEXT_HTTP_ERROR_FALLBACK;(\d{3})$/;

/**
 * HTTP status carried by an error boundary's `error.digest`, or `undefined`.
 *
 * Only Next.js HTTP fallback digests carry one today. `AppError` digests
 * (`<id>|<message>`) and Next's hashed server digests answer `undefined`,
 * so the boundary keeps its generic copy.
 */
export function statusFromDigest(digest: string | undefined): number | undefined {
  const match = digest ? HTTP_FALLBACK.exec(digest) : null;
  return match ? Number(match[1]) : undefined;
}
