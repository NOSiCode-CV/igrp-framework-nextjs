// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

const { IGRPSessionTimeout } = await import('../session-timeout.js');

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
function setup(onContinue = vi.fn()) {
  const onExpire = vi.fn();
  mount(
    <>
      <button>outside</button>
      <IGRPSessionTimeout
        idleMinutes={1}
        warnSeconds={20}
        onContinue={onContinue}
        onExpire={onExpire}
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
