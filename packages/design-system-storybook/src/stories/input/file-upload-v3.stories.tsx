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

/**
 * A file over the limit is a row of the list, with its size, the catalog's message and an X that removes it.
 * Hover the zone to see the edge darken to the text colour (canvas «Hover»).
 */
export const FicheiroRejeitado: Story = {
  render: () => <Zone />,
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, file('fotografia.png', 'image/png', 12 * 1024 * 1024));
    const row = (await within(canvasElement).findByText('fotografia.png')).closest('li')!;
    await expect(within(row).getByText('Tem 12 MB; o máximo é 5 MB.')).toBeInTheDocument();
    await expect(
      within(row).getByRole('button', { name: 'Remover fotografia.png' }),
    ).toBeInTheDocument();
  },
};

/** While a file uploads, its X is «Cancelar envio»: it stops the upload and drops the row. */
export const CancelarEnvio: Story = {
  render: () => <Zone />,
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, [
      file('requerimento.pdf', 'application/pdf', 3_000_000),
      file('anexo.pdf', 'application/pdf', 3_000_000),
    ]);
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Cancelar envio de anexo.pdf' }));
    await expect(canvas.queryByText('anexo.pdf')).toBeNull();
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
    // The failure is announced from the row's role="alert".
    const failed = canvas.getByText('comprovativo-falha.pdf').closest('li')!;
    await expect(within(failed).getByRole('alert')).toHaveTextContent(
      /^Falhou a \d+ %\. O ficheiro continua aqui\.$/,
    );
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
