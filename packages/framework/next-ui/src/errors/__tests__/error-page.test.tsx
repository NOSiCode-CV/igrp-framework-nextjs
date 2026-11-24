// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {} }),
  usePathname: () => '/',
  unstable_rethrow: () => {},
}));

const { IGRPErrorPage } = await import('../error-page.js');
const { IGRPSegmentError } = await import('../segment.js');

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
});

function mount(ui: React.ReactNode) {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root!.render(ui));
  return container;
}

const title = (el: HTMLElement) => el.querySelector('h1');
const links = (el: HTMLElement) =>
  [...el.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')]);
const retryButton = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === 'Tentar novamente')!;

describe('IGRPErrorPage', () => {
  it('focuses its title on mount and is not an alert', () => {
    const el = mount(<IGRPErrorPage status={404} />);
    expect(title(el)!.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(title(el));
    expect(el.querySelector('[role="alert"]')).toBeNull();
    expect(el.textContent).toContain('404');
  });

  it('401: session ended, sign in', () => {
    const el = mount(<IGRPErrorPage status={401} />);
    expect(title(el)!.textContent).toBe('A sua sessão terminou');
    expect(links(el)).toEqual([['Iniciar sessão', '/login']]);
  });

  it('403: no access, go home', () => {
    const el = mount(<IGRPErrorPage status={403} homeHref="/inicio" />);
    expect(title(el)!.textContent).toBe('Sem acesso a esta área');
    expect(links(el)).toEqual([['Ir para o início', '/inicio']]);
  });

  it('404: back to the given page when backHref is set, home otherwise', () => {
    const el = mount(
      <IGRPErrorPage status={404} backHref="/clientes" backLabel="Voltar a Clientes OAuth" />,
    );
    expect(title(el)!.textContent).toBe('Esta página não existe');
    expect(links(el)).toEqual([['Voltar a Clientes OAuth', '/clientes']]);
    act(() => root!.render(<IGRPErrorPage status={404} />));
    expect(links(el)).toEqual([['Ir para o início', '/']]);
  });

  it.each([
    [500, 'Não foi possível carregar esta página'],
    [503, 'Serviço em manutenção'],
    [418, 'Algo correu mal'],
    [undefined, 'Algo correu mal'],
  ])('%s: retry calls onRetry', (status, expected) => {
    const onRetry = vi.fn();
    const el = mount(<IGRPErrorPage status={status} onRetry={onRetry} />);
    expect(title(el)!.textContent).toBe(expected);
    act(() => retryButton(el).click());
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('takes title and message overrides and shows the reference', () => {
    const el = mount(
      <IGRPErrorPage status={500} title="T" message="M" reference="7f3a9c" onRetry={() => {}} />,
    );
    expect(title(el)!.textContent).toBe('T');
    expect(el.textContent).toContain('M');
    expect(el.querySelector('code')!.textContent).toBe('7f3a9c');
  });
});

describe('IGRPSegmentError by status', () => {
  it('renders the status page when the digest maps to a status', () => {
    const reset = vi.fn();
    const error = Object.assign(new Error('x'), { digest: 'abc-def|msg' });
    const el = mount(<IGRPSegmentError error={error} reset={reset} statusFromDigest={() => 503} />);
    expect(title(el)!.textContent).toBe('Serviço em manutenção');
    expect(el.querySelector('code')!.textContent).toBe('abc-def');
    act(() => retryButton(el).click());
    expect(reset).toHaveBeenCalledOnce();
  });

  it('renders the 503 page for an AppError digest carrying 503', () => {
    const error = Object.assign(new Error('x'), { digest: 'abc-def-503|Em manutenção.' });
    const el = mount(<IGRPSegmentError error={error} reset={() => {}} />);
    expect(title(el)!.textContent).toBe('Serviço em manutenção');
    expect(el.querySelector('code')!.textContent).toBe('abc-def-503');
  });

  it('keeps the section card when no status is known', () => {
    const el = mount(<IGRPSegmentError error={new Error('x')} reset={() => {}} />);
    expect(el.querySelector('[role="alert"]')).not.toBeNull();
    expect(title(el)).toBeNull();
  });
});
