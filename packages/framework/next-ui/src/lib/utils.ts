export function getLocationOriginURL() {
  return typeof window !== 'undefined' ? window.location.origin : '';
}

/**
 * The app's configured `basePath`, baked into the client bundle by Next.js at
 * build time. Read through these helpers rather than inline, so there is one
 * place to change if the variable is ever renamed.
 */
function basePath(): string {
  return process.env.NEXT_PUBLIC_BASE_PATH ?? '';
}

/**
 * Prefixes `basePath` onto an app-absolute asset path.
 *
 * Only for URLs handed to `next/image`, raw `<img>` and raw `<a>`: `next/link` and
 * `router.push()` apply `basePath` themselves, so passing an already-prefixed
 * path to those double-prefixes it.
 *
 * Left untouched: protocol-relative and absolute URLs (`//host/x`,
 * `https://host/x`), anything not starting with `/`, and paths already carrying
 * the prefix — so it is safe to apply twice.
 */
export function withBasePath(src: string): string {
  const base = basePath();
  if (!base || !src.startsWith('/') || src.startsWith('//') || src.startsWith(`${base}/`)) {
    return src;
  }
  return `${base}${src}`;
}

/**
 * Builds the URL to open after an entity switch from a serialisable template.
 * `{entity}` becomes the URI-encoded entity id; `{path}` the current pathname,
 * as is in the path part and URI-encoded after a `?`. Other `{...}` text is left alone.
 *
 * Examples: `/{entity}{path}` for entity-prefixed routes, or
 * `/entidade?id={entity}&next={path}` for a route handler that switches the
 * entity and redirects. Falling back to «Início» when the page does not exist
 * in the new entity needs server knowledge, so it is the app's job (that
 * route handler, or a `not-found` in the entity's segment).
 */
export function igrpBuildEntityHref(template: string, entityId: string, pathname: string): string {
  // A function replacer: a string one would interpret `$&`, `$'`… in the values. In the query string
  // the path is encoded, or a «&» or «#» in it would break the URL; in the path part it stays as is.
  return template.replace(/\{(entity|path)\}/g, (_match, key: string, offset: number) => {
    if (key === 'entity') return encodeURIComponent(entityId);
    const inQuery = template.lastIndexOf('?', offset) !== -1;
    return inQuery ? encodeURIComponent(pathname) : pathname;
  });
}
