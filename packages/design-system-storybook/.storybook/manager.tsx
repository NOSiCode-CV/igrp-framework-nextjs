// The manager bundle compiles JSX with the classic runtime, so React must be in scope
import React, { useState } from 'react';
import { IconButton } from 'storybook/internal/components';
import { addons, types, useStorybookApi } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// Colours, font and logos from https://igrp.cv, which has the same light/dark toggle
const shared = {
  brandTitle: 'IGRP Design System',
  brandUrl: 'https://igrp.cv',
  brandTarget: '_blank',
  colorPrimary: '#12d3a3',
  colorSecondary: '#61a6fa',
  appBorderRadius: 10,
  inputBorderRadius: 8,
  appPreviewBg: '#ffffff',
  fontBase: 'Inter, "Nunito Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
} as const;

const themes = {
  dark: create({
    ...shared,
    base: 'dark',
    brandImage: './igrp-logo.webp',
    appBg: '#0a0a0a',
    appContentBg: '#111111',
    appBorderColor: '#262626',
    barBg: '#0a0a0a',
    barTextColor: '#a3a3a3',
    barSelectedColor: '#61a6fa',
    barHoverColor: '#61a6fa',
    textColor: '#fafafa',
    textMutedColor: '#a3a3a3',
    textInverseColor: '#0a0a0a',
    inputBg: '#171717',
    inputBorder: '#262626',
    inputTextColor: '#fafafa',
  }),
  light: create({
    ...shared,
    base: 'light',
    brandImage: './igrp-logo-light.webp',
    appBg: '#f8fafc',
    appContentBg: '#ffffff',
    appBorderColor: '#e2e8f0',
    barBg: '#ffffff',
    barTextColor: '#64748b',
    barSelectedColor: '#0369a0',
    barHoverColor: '#0369a0',
    textColor: '#0f1729',
    textMutedColor: '#64748b',
    textInverseColor: '#fafafa',
    inputBg: '#ffffff',
    inputBorder: '#e2e8f0',
    inputTextColor: '#0f1729',
  }),
};

type Mode = keyof typeof themes;
const STORAGE_KEY = 'igrp-storybook-theme';

function readMode(): Mode {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

addons.setConfig({ theme: themes[readMode()] });

function ThemeToggle() {
  const api = useStorybookApi();
  const [mode, setMode] = useState<Mode>(readMode);
  const next: Mode = mode === 'dark' ? 'light' : 'dark';

  const toggle = () => {
    setMode(next);
    api.setOptions({ theme: themes[next] });
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // private mode or blocked storage: the toggle still works for this visit
    }
  };

  const label = next === 'light' ? 'Mudar para tema claro' : 'Mudar para tema escuro';
  return (
    <IconButton
      key='igrp-theme'
      title={label}
      aria-label={label}
      onClick={toggle}
    >
      {mode === 'dark' ? <SunIcon /> : <MoonIcon />}
    </IconButton>
  );
}

const SunIcon = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    aria-hidden='true'
  >
    <circle
      cx='12'
      cy='12'
      r='4'
    />
    <path d='M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41' />
  </svg>
);

const MoonIcon = () => (
  <svg
    width='14'
    height='14'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d='M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' />
  </svg>
);

addons.register('igrp/theme', () => {
  addons.add('igrp/theme/toggle', {
    type: types.TOOL,
    title: 'Tema',
    match: () => true,
    render: () => <ThemeToggle />,
  });
});
