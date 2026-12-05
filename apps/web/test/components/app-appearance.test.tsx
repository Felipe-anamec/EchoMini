import userEvent from '@testing-library/user-event';
import { ReactNode } from 'react';
import { expect, it, vi } from 'vitest';

import { EventBusService } from '@colanode/client/lib/event-bus';
import { MetadataUpdateMutationInput } from '@colanode/client/mutations/apps/metadata-update';
import { Metadata } from '@colanode/client/types';
import { collections } from '@colanode/ui/collections';
import { AppAppearanceContainer } from '@colanode/ui/components/app/app-appearance-container';
import { AppLanguageProvider } from '@colanode/ui/components/app/app-language-provider';

import { cleanup, render, screen, waitFor } from '../test-utils';

vi.mock('@colanode/ui/components/layouts/containers/container', () => ({
  Container: ({
    children,
    breadcrumb,
  }: {
    children: ReactNode;
    breadcrumb: ReactNode;
  }) => (
    <>
      {breadcrumb}
      {children}
    </>
  ),
}));

vi.mock('@colanode/ui/components/avatars/avatar', () => ({
  Avatar: () => null,
}));

it('switches Appearance to Latin American Spanish and restores the saved language', async () => {
  const eventBus = new EventBusService();
  const savedMetadata = new Map<string, Metadata>();
  vi.stubGlobal('eventBus', eventBus);
  vi.stubGlobal('colanode', {
    executeQuery: async () => [...savedMetadata.values()],
    executeMutation: async ({
      namespace,
      key,
      value,
    }: MetadataUpdateMutationInput) => {
      const metadata = {
        namespace,
        key,
        value,
        createdAt: new Date().toISOString(),
        updatedAt: null,
      };
      savedMetadata.set(`${namespace}.${key}`, metadata);
      eventBus.publish({ type: 'metadata.updated', metadata });
      return { success: true };
    },
  });

  const renderAppearance = () =>
    render(
      <AppLanguageProvider>
        <AppAppearanceContainer />
      </AppLanguageProvider>
    );

  await collections.metadata.preload();
  try {
    const user = userEvent.setup();
    const view = renderAppearance();
    expect(screen.getByRole('heading', { name: 'Appearance' })).toBeVisible();

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Language' }),
      'es-419'
    );

    expect(
      await screen.findByRole('heading', { name: 'Apariencia' })
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Oscuro' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Azul' })).toBeVisible();
    expect(document.documentElement.lang).toBe('es-419');
    await waitFor(() =>
      expect(savedMetadata.get('app.language')?.value).toBe('"es-419"')
    );

    view.unmount();
    await collections.metadata.cleanup();
    await collections.metadata.preload();
    renderAppearance();
    expect(await screen.findByRole('combobox', { name: 'Idioma' })).toHaveValue(
      'es-419'
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Idioma' }),
      'en'
    );
    expect(
      await screen.findByRole('heading', { name: 'Appearance' })
    ).toBeVisible();
    expect(document.documentElement.lang).toBe('en');
    await waitFor(() =>
      expect(savedMetadata.get('app.language')?.value).toBe('"en"')
    );
  } finally {
    cleanup();
    await collections.metadata.cleanup();
  }
});
