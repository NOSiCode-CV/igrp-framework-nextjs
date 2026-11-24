// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const replace = vi.fn();
let pathname = '/apps/hr';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => pathname,
}));
const update = vi.fn();
let status = 'authenticated';
vi.mock('@igrp/framework-next-auth/client', () => ({
  useIGRPSession: () => ({ state: { status, data: {} }, actions: { update } }),
}));

const {
  IGRPSessionTimeout,
  IGRPManagedSessionTimeout,
  igrpReadDraft,
  igrpClearDraft,
  useIGRPSessionDraft,
} = await import('../session-timeout.js');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root | undefined;
let container: HTMLDivElement | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  vi.useRealTimers();
});

function mount(ui: React.ReactNode) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root!.render(ui));
}

const dialog = () => document.querySelector('[role="alertdialog"]');
const button = (name: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent === name)!;
const advance = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000));

// 1 idle minute, 20 s warning: the dialog opens after 40 s of inactivity.
function setup(
  onContinue = vi.fn(),
  extra: Partial<React.ComponentProps<typeof IGRPSessionTimeout>> = {},
) {
  const onExpire = vi.fn();
  mount(
    <>
      <button>outside</button>
      <IGRPSessionTimeout
        idleMinutes={1}
        warnSeconds={20}
        onContinue={onContinue}
        onExpire={onExpire}
        {...extra}
      />
    </>,
  );
  return { onContinue, onExpire };
}

describe('IGRPSessionTimeout', () => {
  it('opens warnSeconds before the end, with a timer and Continue focused', () => {
    setup();
    advance(39);
    expect(dialog()).toBeNull();
    advance(1);
    expect(dialog()).not.toBeNull();
    const timer = dialog()!.querySelector('[role="timer"]')!;
    expect(timer.textContent).toBe('Tempo restante: 0:20');
    expect(document.activeElement).toBe(button('Continuar sessão'));
    advance(3);
    expect(timer.textContent).toBe('Tempo restante: 0:17');
  });

  it('counts keyboard activity as presence', () => {
    setup();
    advance(30);
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true })));
    advance(30);
    expect(dialog()).toBeNull();
    advance(10);
    expect(dialog()).not.toBeNull();
  });

  it('Continue calls onContinue, closes and returns focus', async () => {
    const { onContinue, onExpire } = setup();
    button('outside').focus();
    advance(40);
    await act(async () => button('Continuar sessão').click());
    expect(onContinue).toHaveBeenCalledOnce();
    expect(dialog()).toBeNull();
    // Radix restores focus in a timeout after the dialog unmounts.
    act(() => vi.advanceTimersByTime(1));
    expect(document.activeElement).toBe(button('outside'));
    advance(30);
    expect(onExpire).not.toHaveBeenCalled();
  });

  it('shows the error in the dialog when onContinue fails', async () => {
    setup(vi.fn().mockRejectedValue(new Error('refresh failed')));
    advance(40);
    await act(async () => button('Continuar sessão').click());
    expect(dialog()).not.toBeNull();
    expect(dialog()!.querySelector('[role="alert"]')!.textContent).toBe(
      'Não foi possível continuar a sessão. Tente novamente.',
    );
  });

  it('calls onExpire once when nobody answers', () => {
    const { onExpire } = setup();
    advance(60);
    expect(onExpire).toHaveBeenCalledOnce();
    expect(dialog()).toBeNull();
    advance(120);
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it('End session calls onExpire', () => {
    const { onExpire } = setup();
    advance(40);
    act(() => button('Terminar sessão').click());
    expect(onExpire).toHaveBeenCalledOnce();
    expect(dialog()).toBeNull();
  });

  it('closes when another tab reports activity', () => {
    setup();
    advance(45);
    expect(dialog()).not.toBeNull();
    act(() =>
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'igrp:session-activity',
          newValue: String(Date.now()),
        }),
      ),
    );
    expect(dialog()).toBeNull();
  });
});

const live = () => dialog()?.querySelector('[aria-live="polite"]');

describe('IGRPSessionTimeout announcements', () => {
  // 3 idle minutes, 130 s warning: opens at 50 s, crosses 2:00 at 60 s.
  it('announces 2 min, 1 min and 30 s, never every second', () => {
    setup(vi.fn(), { idleMinutes: 3, warnSeconds: 130 });
    advance(50);
    expect(live()!.textContent).toBe('');
    expect(live()!.className).toContain('sr-only');
    advance(9);
    expect(live()!.textContent).toBe('');
    advance(1);
    expect(live()!.textContent).toBe('A sessão termina dentro de 2 minutos.');
    advance(30);
    expect(live()!.textContent).toBe('A sessão termina dentro de 2 minutos.');
    advance(30);
    expect(live()!.textContent).toBe('A sessão termina dentro de 1 minuto.');
    advance(30);
    expect(live()!.textContent).toBe('A sessão termina dentro de 30 segundos.');
  });

  it('does not announce the milestone the dialog opened on', () => {
    setup(vi.fn(), { idleMinutes: 3, warnSeconds: 120 });
    advance(60);
    expect(live()!.textContent).toBe('');
    advance(60);
    expect(live()!.textContent).toBe('A sessão termina dentro de 1 minuto.');
  });
});

describe('IGRPSessionTimeout drafts', () => {
  it('saves getDraft under igrp:draft:<key> before onExpire', () => {
    const order: string[] = [];
    const getDraft = vi.fn(() => {
      order.push('draft');
      return { name: 'Finanças' };
    });
    const { onExpire } = setup(vi.fn(), { draftKey: 'novo-departamento', getDraft });
    onExpire.mockImplementation(() => order.push('expire'));
    advance(60);
    expect(order).toEqual(['draft', 'expire']);
    expect(localStorage.getItem('igrp:draft:novo-departamento')).toBe('{"name":"Finanças"}');
    expect(igrpReadDraft<{ name: string }>('novo-departamento')).toEqual({ name: 'Finanças' });
    igrpClearDraft('novo-departamento');
    expect(igrpReadDraft('novo-departamento')).toBeUndefined();
  });

  it('saves on «Terminar sessão» too, and not on continue', async () => {
    setup(vi.fn(), { draftKey: 'k', getDraft: () => 1 });
    advance(40);
    await act(async () => button('Continuar sessão').click());
    expect(localStorage.getItem('igrp:draft:k')).toBeNull();
    advance(40);
    act(() => button('Terminar sessão').click());
    expect(igrpReadDraft('k')).toBe(1);
  });

  it('still expires when getDraft or storage throws', () => {
    const { onExpire } = setup(vi.fn(), {
      draftKey: 'k',
      getDraft: () => {
        throw new Error('boom');
      },
    });
    advance(60);
    expect(onExpire).toHaveBeenCalledOnce();
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(igrpReadDraft('k')).toBeUndefined();
    expect(() => igrpClearDraft('k')).not.toThrow();
    getItem.mockRestore();
  });

  it('ignores a draft that is not valid JSON', () => {
    localStorage.setItem('igrp:draft:bad', '{');
    expect(igrpReadDraft('bad')).toBeUndefined();
  });

  it('saves drafts registered with useIGRPSessionDraft', () => {
    function Form() {
      useIGRPSessionDraft('form-a', () => ({ a: 1 }));
      return null;
    }
    mount(
      <>
        <Form />
        <IGRPSessionTimeout
          idleMinutes={1}
          warnSeconds={20}
          onContinue={vi.fn()}
          onExpire={vi.fn()}
        />
      </>,
    );
    advance(60);
    expect(igrpReadDraft('form-a')).toEqual({ a: 1 });
  });
});

describe('IGRPManagedSessionTimeout', () => {
  beforeEach(() => {
    replace.mockClear();
    update.mockReset().mockResolvedValue({ expiresAt: 1 });
    status = 'authenticated';
    pathname = '/apps/hr';
    window.history.replaceState(null, '', '/apps/hr?tab=2');
  });

  it('renders nothing without an authenticated session', () => {
    status = 'unauthenticated';
    mount(<IGRPManagedSessionTimeout idleMinutes={1} warnSeconds={20} />);
    advance(60);
    expect(dialog()).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });

  it('renders nothing on the auth pages', () => {
    pathname = '/login';
    mount(<IGRPManagedSessionTimeout idleMinutes={1} warnSeconds={20} />);
    advance(60);
    expect(replace).not.toHaveBeenCalled();
  });

  it('continue refreshes the session through update()', async () => {
    mount(<IGRPManagedSessionTimeout idleMinutes={1} warnSeconds={20} />);
    advance(40);
    await act(async () => button('Continuar sessão').click());
    expect(update).toHaveBeenCalledOnce();
    expect(dialog()).toBeNull();
  });

  it('a refresh that returns an error fails inside the dialog', async () => {
    update.mockResolvedValue({ error: 'RefreshAccessTokenError' });
    mount(<IGRPManagedSessionTimeout idleMinutes={1} warnSeconds={20} />);
    advance(40);
    await act(async () => button('Continuar sessão').click());
    expect(dialog()!.querySelector('[role="alert"]')).not.toBeNull();
  });

  // Decided 24/11/2026: idle expiry is a full logout (also at the identity provider), so a live SSO
  // session cannot sign the person straight back in. The return path is lost; the draft is not.
  it('expiry is a full logout', () => {
    mount(<IGRPManagedSessionTimeout idleMinutes={1} warnSeconds={20} />);
    advance(60);
    expect(replace).toHaveBeenCalledWith('/logout');
  });

  it('expiry uses the app logout URL when given', () => {
    mount(<IGRPManagedSessionTimeout idleMinutes={1} warnSeconds={20} logoutUrl="/sair" />);
    advance(60);
    expect(replace).toHaveBeenCalledWith('/sair');
  });
});
