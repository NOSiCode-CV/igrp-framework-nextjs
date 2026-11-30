import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// Colours, font and logo from https://igrp.cv
addons.setConfig({
  theme: create({
    base: 'dark',
    brandTitle: 'IGRP Design System',
    brandUrl: 'https://igrp.cv',
    brandImage: './igrp-logo.webp',
    brandTarget: '_blank',

    colorPrimary: '#12d3a3',
    colorSecondary: '#61a6fa',

    appBg: '#0a0a0a',
    appContentBg: '#111111',
    appPreviewBg: '#ffffff',
    appBorderColor: '#262626',
    appBorderRadius: 10,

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
    inputBorderRadius: 8,

    fontBase: 'Inter, "Nunito Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  }),
});
