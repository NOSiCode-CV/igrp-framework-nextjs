// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {} }),
  useSelectedLayoutSegments: () => [],
  usePathname: () => '/',
}));

const { IGRPHeaderRoot } = await import('../header-parts.js');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

function mount() {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  act(() => root.render(<IGRPHeaderRoot>x</IGRPHeaderRoot>));
  return { container, unmount: () => act(() => root.unmount()) };
}

// Canvas «Durações, elevação e camadas»: the sticky header sits on --z-sticky, and its height is in
// scroll-padding-top so the focused element never lands under it (WCAG 2.4.11).
describe('header layer and scroll padding', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style');
    document.body.innerHTML = '';
  });

  it('sits on --z-sticky', () => {
    const { container, unmount } = mount();
    const header = container.querySelector('header');
    expect(header?.classList.contains('z-(--z-sticky)')).toBe(true);
    expect(header?.className).not.toMatch(/(^|\s)z-40(\s|$)/);
    unmount();
  });

  it('writes --header-h and adds it to scroll-padding-top while mounted, then restores both', () => {
    const style = document.documentElement.style;
    style.scrollPaddingTop = '8px';
    const { unmount } = mount();
    expect(style.getPropertyValue('--header-h')).toBe('0px');
    expect(style.scrollPaddingTop).toBe('calc(8px + var(--header-h))');
    unmount();
    expect(style.getPropertyValue('--header-h')).toBe('');
    expect(style.scrollPaddingTop).toBe('8px');
  });
});
