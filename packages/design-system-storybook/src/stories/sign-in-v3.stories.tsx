import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  IGRPOtpField,
  IGRPSignInForm,
  type IGRPOtpResult,
  type IGRPSignInResult,
} from '@igrp/igrp-framework-react-design-system';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

// Canvas board «Iniciar sessão e código de verificação» (docs/ds-v3/refactor/58-iniciar-sessao.md).

const meta: Meta = {
  title: 'Horizon/Sign in v3',
  parameters: {
    layout: 'fullscreen',
    viewport: {
      options: { w375: { name: '375 px', styles: { width: '375px', height: '812px' } } },
    },
  },
};
export default meta;
type Story = StoryObj;

const brand = { name: 'Centro de Aplicações' };
const never = () => new Promise<never>(() => {});

function SignIn({ result }: { result: () => IGRPSignInResult | Promise<IGRPSignInResult> }) {
  return (
    <IGRPSignInForm
      brand={brand}
      forgotPasswordHref='#recuperar-acesso'
      onSubmit={result}
    />
  );
}

function Otp(props: {
  result?: () => IGRPOtpResult | Promise<IGRPOtpResult>;
  resendAfter?: number;
}) {
  return (
    <IGRPOtpField
      brand={brand}
      name='code'
      destination='ana.lopes@gov.cv'
      expiresIn={600}
      resendAfter={props.resendAfter ?? 60}
      onResend={async () => {}}
      onSubmit={props.result ?? never}
      switchAccountHref='#entrar'
    />
  );
}

const signIn = async (canvasElement: HTMLElement) => {
  const c = within(canvasElement);
  await userEvent.type(
    c.getByRole('textbox', { name: 'Email ou nome de utilizador' }),
    'ana.lopes',
  );
  await userEvent.type(c.getByLabelText('Palavra-passe'), 'segredo1');
  await userEvent.click(c.getByRole('button', { name: 'Entrar' }));
};

const verify = async (canvasElement: HTMLElement) => {
  const c = within(canvasElement);
  await userEvent.type(c.getByRole('textbox', { name: 'Código de verificação' }), '482 913');
  await userEvent.click(c.getByRole('button', { name: 'Verificar' }));
};

const dark = (story: Story): Story => ({ ...story, globals: { backgrounds: { value: 'dark' } } });
const mobile = (story: Story): Story => ({
  ...story,
  globals: { viewport: { value: 'w375', isRotated: false } },
});

export const SignInIdle: Story = { render: () => <SignIn result={never} /> };
export const SignInIdleDark = dark(SignInIdle);
export const SignInIdle375 = mobile(SignInIdle);

export const SignInSubmitting: Story = {
  render: () => <SignIn result={never} />,
  play: async ({ canvasElement }) => {
    await signIn(canvasElement);
    await expect(within(canvasElement).getByRole('button', { name: /A entrar/ })).toHaveAttribute(
      'aria-busy',
      'true',
    );
  },
};
export const SignInSubmittingDark = dark(SignInSubmitting);

export const SignInInvalid: Story = {
  render: () => <SignIn result={async () => ({ error: 'invalid', attemptsLeft: 3 })} />,
  play: async ({ canvasElement }) => {
    await signIn(canvasElement);
    await expect(await within(canvasElement).findByRole('alert')).toHaveFocus();
  },
};
export const SignInInvalidDark = dark(SignInInvalid);
export const SignInInvalid375 = mobile(SignInInvalid);

export const SignInLocked: Story = {
  render: () => (
    <SignIn result={async () => ({ error: 'locked', retryAt: Date.now() + 13 * 60_000 })} />
  ),
  play: async ({ canvasElement }) => {
    await signIn(canvasElement);
    await expect(await within(canvasElement).findByRole('alert')).toHaveTextContent(/bloqueada/);
  },
};
export const SignInLockedDark = dark(SignInLocked);

export const OtpIdle: Story = { render: () => <Otp /> };
export const OtpIdleDark = dark(OtpIdle);
export const OtpIdle375 = mobile({ render: () => <Otp resendAfter={0} /> });

export const OtpVerifying: Story = {
  render: () => <Otp />,
  play: ({ canvasElement }) => verify(canvasElement),
};
export const OtpVerifyingDark = dark(OtpVerifying);

export const OtpInvalid: Story = {
  render: () => <Otp result={async () => ({ error: 'invalid' })} />,
  play: async ({ canvasElement }) => {
    await verify(canvasElement);
    await expect(within(canvasElement).getByRole('textbox')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  },
};
export const OtpInvalidDark = dark(OtpInvalid);

export const OtpExpired: Story = {
  render: () => <Otp result={async () => ({ error: 'expired' })} />,
  play: async ({ canvasElement }) => {
    await verify(canvasElement);
    await within(canvasElement).findByRole('button', { name: 'Enviar novo código' });
  },
};
export const OtpExpiredDark = dark(OtpExpired);
export const OtpExpired375 = mobile(OtpExpired);

export const OtpResent: Story = {
  render: () => <Otp resendAfter={0} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Reenviar código' }));
    await c.findByText('Enviámos um novo código para ana.lopes@gov.cv.');
  },
};
export const OtpResentDark = dark(OtpResent);

/** Both steps: «Entrar com outra conta» goes back to step 1 with the username kept. */
export const Flow: Story = {
  render: function Render() {
    const [username, setUsername] = useState('');
    const [step, setStep] = useState<'signIn' | 'code'>('signIn');
    return step === 'signIn' ? (
      <IGRPSignInForm
        brand={brand}
        forgotPasswordHref='#recuperar-acesso'
        defaultUsername={username}
        onSubmit={({ username: u }) => {
          setUsername(u);
          setStep('code');
          return { ok: true };
        }}
      />
    ) : (
      <IGRPOtpField
        brand={brand}
        destination='ana.lopes@gov.cv'
        onResend={() => {}}
        onSubmit={async (code) => (code === '482913' ? { ok: true } : { error: 'invalid' })}
        onSwitchAccount={() => setStep('signIn')}
      />
    );
  },
};
