import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const providerSpy = vi.hoisted(() => vi.fn());

vi.mock('@igrp/igrp-framework-react-design-system', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@igrp/igrp-framework-react-design-system')>();
  return {
    ...actual,
    IGRPTooltipProvider: (props: React.ComponentProps<typeof actual.IGRPTooltipProvider>) => {
      providerSpy(props);
      return actual.IGRPTooltipProvider(props);
    },
  };
});
const passThrough = vi.hoisted(
  () =>
    ({ children }: { children: React.ReactNode }) =>
      children,
);
vi.mock('../session.js', () => ({ IGRPSessionProvider: passThrough }));
vi.mock('../../templates/session-watcher.js', () => ({ IGRPSessionWatcher: passThrough }));

import { IGRPNestedProviders } from '../nested.js';

// Record 67: the app-wide tooltip provider no longer forces 0 ms, so every tooltip waits 300 ms (record 61).
describe('IGRPNestedProviders tooltip delay', () => {
  it('keeps the design system delay of 300 ms', () => {
    renderToStaticMarkup(
      <IGRPNestedProviders>
        <span />
      </IGRPNestedProviders>,
    );
    expect(providerSpy).toHaveBeenCalled();
    const { delayDuration } = providerSpy.mock.lastCall![0] as { delayDuration?: number };
    // Unset means IGRPTooltipProvider's own default, 300 ms.
    expect([undefined, 300]).toContain(delayDuration);
  });
});
