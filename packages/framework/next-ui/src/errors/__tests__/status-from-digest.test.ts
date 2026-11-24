import { describe, expect, it } from 'vitest';

import { statusFromDigest } from '../status-from-digest.js';

describe('statusFromDigest', () => {
  it.each([
    ['NEXT_HTTP_ERROR_FALLBACK;401', 401],
    ['NEXT_HTTP_ERROR_FALLBACK;403', 403],
    ['NEXT_HTTP_ERROR_FALLBACK;404', 404],
  ])('reads the status of a Next.js HTTP fallback digest (%s)', (digest, status) => {
    expect(statusFromDigest(digest)).toBe(status);
  });

  it.each([
    [undefined],
    [''],
    ['m1abc-x9z|Não foi possível carregar o perfil.'],
    ['NEXT_REDIRECT;replace;/login;307;'],
    ['2649251245'],
    ['NEXT_HTTP_ERROR_FALLBACK;abc'],
  ])('answers undefined for a digest without a status (%s)', (digest) => {
    expect(statusFromDigest(digest)).toBeUndefined();
  });
});
