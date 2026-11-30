import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { type IGRPFileUpload, IGRPInputFile } from '@igrp/igrp-framework-react-design-system';

// DS v3, ticket 20: progress with time left, retry per file, resume for chunked uploads.
export default {
  title: 'Components/Input/Envio de ficheiros v3',
  parameters: { layout: 'padded' },
} as Meta;

type Story = StoryObj;

/** A fake service: 100 KB/s; files whose name has "falha" stop at 40 %. */
const fakeUpload: IGRPFileUpload = (file, { onProgress, signal, offset }) =>
  new Promise((resolve, reject) => {
    let sent = offset;
    const timer = setInterval(() => {
      if (signal.aborted) return clearInterval(timer);
      sent = Math.min(file.size, sent + 10_000);
      onProgress(sent, file.size);
      if (file.name.includes('falha') && sent >= file.size * 0.4) {
        clearInterval(timer);
        reject(new Error('rede'));
      } else if (sent >= file.size) {
        clearInterval(timer);
        resolve();
      }
    }, 100);
  });

const file = (name: string, type: string, size: number) =>
  new File([new Uint8Array(size)], name, { type });

function Zone({
  resumable = false,
  disabled,
  error,
}: {
  resumable?: boolean;
  disabled?: boolean;
  error?: string;
}) {
  return (
    <div className='max-w-xl'>
      <IGRPInputFile
        variant='dropzone'
        name='anexos'
        label='Anexos do pedido'
        multiple
        maxSize={5 * 1024 * 1024}
        acceptTypes={{ 'application/pdf': ['.pdf'], 'image/*': ['.png', '.jpg'] }}
        upload={fakeUpload}
        resumable={resumable}
        disabled={disabled}
        error={error}
      />
    </div>
  );
}

export const Repouso: Story = { render: () => <Zone /> };

export const Erro: Story = { render: () => <Zone error='Junte o documento de identificação.' /> };

export const Desativada: Story = { render: () => <Zone disabled /> };

/** At 375 px there is no drop zone: only the «Escolher ficheiro» button, full width. */
export const EcraEstreito: Story = {
  render: () => <Zone />,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

/** A file over the limit says its size and the limit, in the catalog's words. */
export const FicheiroRejeitado: Story = {
  render: () => <Zone />,
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, file('fotografia.png', 'image/png', 12 * 1024 * 1024));
    await expect(
      await within(canvasElement).findByText('fotografia.png — Tem 12 MB; o máximo é 5 MB.'),
    ).toBeInTheDocument();
  },
};

const pick = async (canvasElement: HTMLElement) => {
  const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
  await userEvent.upload(input, [
    file('requerimento.pdf', 'application/pdf', 300_000),
    file('comprovativo-falha.pdf', 'application/pdf', 200_000),
  ]);
};

export const EnvioComFalha: Story = {
  render: () => <Zone />,
  play: async ({ canvasElement }) => {
    await pick(canvasElement);
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole(
        'button',
        { name: 'Tentar novamente comprovativo-falha.pdf' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  },
};

export const EnvioPorPartes: Story = {
  render: () => <Zone resumable />,
  play: async ({ canvasElement }) => {
    await pick(canvasElement);
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole(
        'button',
        { name: 'Retomar comprovativo-falha.pdf' },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  },
};
