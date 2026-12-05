import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { LocalSpaceNode } from '@colanode/client/types';
import { WorkspaceQuickCreate } from '@colanode/ui/components/workspaces/workspace-quick-create';
import { LanguageContext } from '@colanode/ui/contexts/language';

vi.mock('@colanode/ui/contexts/workspace', () => ({
  useWorkspace: () => ({ userId: 'me' }),
}));

vi.mock('@colanode/ui/components/pages/page-create-dialog', () => ({
  PageCreateDialog: ({ spaceId }: { spaceId: string }) => (
    <div role="dialog">page:{spaceId}</div>
  ),
}));

vi.mock('@colanode/ui/components/databases/database-create-dialog', () => ({
  DatabaseCreateDialog: ({ spaceId }: { spaceId: string }) => (
    <div role="dialog">database:{spaceId}</div>
  ),
}));

vi.mock('@colanode/ui/components/spaces/space-create-dialog', () => ({
  SpaceCreateDialog: ({
    onCreated,
    onOpenChange,
  }: {
    onCreated: (space: LocalSpaceNode) => void;
    onOpenChange: (open: boolean) => void;
  }) => (
    <div role="dialog">
      <button onClick={() => {
        onOpenChange(false);
        onCreated({ id: 'created-space' } as LocalSpaceNode);
      }}>Finish space</button>
      <button onClick={() => onOpenChange(false)}>Cancel space</button>
    </div>
  ),
}));

const makeSpace = (id: string, role: 'admin' | 'editor' | 'viewer' | 'collaborator') =>
  ({ id, type: 'space', name: id, collaborators: { me: role } }) as LocalSpaceNode;

afterEach(cleanup);

const show = (spaces: LocalSpaceNode[], canCreateSpace = true) =>
  render(
    <LanguageContext.Provider value={{ language: 'es-419', setLanguage: () => {} }}>
      <WorkspaceQuickCreate spaces={spaces} canCreateSpace={canCreateSpace} />
    </LanguageContext.Provider>
  );

describe('workspace quick creation', () => {
  it('opens the page form directly when there is one editable space', async () => {
    show([makeSpace('editable', 'editor'), makeSpace('read-only', 'viewer')]);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Nueva página' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('page:editable');
  });

  it('opens the database form directly when there is one editable space', async () => {
    show([makeSpace('editable', 'admin')]);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Nueva base de datos' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('database:editable');
  });

  it('creates a first space before continuing with the intended database', async () => {
    show([]);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Nueva base de datos' }));
    await user.click(screen.getByRole('button', { name: 'Finish space' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('database:created-space');
  });

  it('does not allow creation when all spaces are read-only and space creation is unavailable', () => {
    show([makeSpace('read-only', 'viewer')], false);
    expect(screen.getByRole('button', { name: 'Nueva página' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Nueva base de datos' })).toBeDisabled();
  });
});
