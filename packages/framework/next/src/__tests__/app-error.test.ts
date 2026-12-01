import { describe, expect, it, vi } from 'vitest';

import {
  AppError,
  encodePublicCodeDigest,
  getDisplayableErrorMessage,
  parsePublicDigest,
} from '../app-error.js';

describe('AppError', () => {
  it('carries no message without a publicMessage, so the boundary shows its translated copy', () => {
    const { errorId, message } = parsePublicDigest(new AppError({}).digest);
    expect(errorId).toBeTruthy();
    expect(message).toBeNull();
  });

  it('carries the publicMessage when given', () => {
    expect(
      parsePublicDigest(new AppError({ publicMessage: 'Perfil indisponível.' }).digest).message,
    ).toBe('Perfil indisponível.');
  });

  it('round-trips an HTTP status through the digest', () => {
    const err = new AppError({ publicMessage: 'Em manutenção.', status: 503 });
    expect(err.status).toBe(503);
    expect(err.digest).toMatch(/^[^-|]+-[^-|]+-503\|Em manutenção\.$/);
    expect(parsePublicDigest(err.digest)).toEqual({
      errorId: err.publicErrorId,
      message: 'Em manutenção.',
      code: null,
      status: 503,
    });
  });

  it('takes the status of the failed HTTP response it wraps', () => {
    const cause = Object.assign(new Error('AM failed'), { status: 404 });
    const err = new AppError({ error: cause });
    expect(err.status).toBe(404);
    expect(parsePublicDigest(err.digest).status).toBe(404);
  });

  it('carries no status when none is known', () => {
    const err = new AppError({ error: Object.assign(new Error('x'), { status: 'nope' }) });
    expect(err.status).toBeUndefined();
    expect(err.digest).toMatch(/^[^-|]+-[^-|]+\|$/);
    expect(parsePublicDigest(err.digest).status).toBeNull();
  });

  it('still reads a digest in the old <id>|<message> format', () => {
    expect(parsePublicDigest('m1abc-x9z|Não foi possível.')).toEqual({
      errorId: 'm1abc-x9z',
      message: 'Não foi possível.',
      code: null,
      status: null,
    });
    expect(parsePublicDigest('2649251245')).toEqual({
      errorId: null,
      message: null,
      code: null,
      status: null,
    });
  });

  it('keeps the old reader rule: the reference is everything before the first |', () => {
    const err = new AppError({ publicMessage: 'a|b', status: 500 });
    expect(err.digest.split('|', 1)[0]).toBe(err.publicErrorId);
    expect(parsePublicDigest(err.digest).message).toBe('a|b');
  });
});

describe('parsePublicDigest', () => {
  it('reads a code-shaped public part as a code, free text as a message', () => {
    expect(parsePublicDigest('k1-ab|IGRP_CONFIG_INVALID')).toEqual({
      errorId: 'k1-ab',
      message: null,
      code: 'IGRP_CONFIG_INVALID',
      status: null,
    });
    expect(parsePublicDigest('k1-ab|Perfil indisponível.')).toEqual({
      errorId: 'k1-ab',
      message: 'Perfil indisponível.',
      code: null,
      status: null,
    });
  });

  it("returns nulls for Next's own digests", () => {
    expect(parsePublicDigest('2384712')).toEqual({
      errorId: null,
      message: null,
      code: null,
      status: null,
    });
    expect(parsePublicDigest(undefined)).toEqual({
      errorId: null,
      message: null,
      code: null,
      status: null,
    });
  });
});

describe('encodePublicCodeDigest', () => {
  it('encodes only a machine-stable code', () => {
    expect(encodePublicCodeDigest('IGRP_X_1')).toMatch(/\|IGRP_X_1$/);
    expect(encodePublicCodeDigest('Mensagem livre')).toBeUndefined();
  });
});

describe('getDisplayableErrorMessage', () => {
  const sanitized = Object.assign(
    new Error(
      'An error occurred in the Server Components render. The specific message is omitted in production builds',
    ),
    { digest: '123' },
  );

  it('falls back to the caller-supplied copy', () => {
    expect(getDisplayableErrorMessage(sanitized, 'Something went wrong.').message).toBe(
      'Something went wrong.',
    );
  });

  it('shows a raw message only outside production', () => {
    const raw = new Error('DB password rejected for host db-1');
    expect(getDisplayableErrorMessage(raw, 'fallback').message).toBe(raw.message);
    vi.stubEnv('NODE_ENV', 'production');
    try {
      expect(getDisplayableErrorMessage(raw, 'fallback').message).toBe('fallback');
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('keeps the pt-PT fallback by default', () => {
    expect(getDisplayableErrorMessage(sanitized).message).toBe(
      'Ocorreu um erro. Por favor, tente novamente.',
    );
  });
});
