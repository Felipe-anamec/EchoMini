import { SidebarHeader } from '@colanode/ui/components/layouts/sidebars/sidebar-header';
import { SpaceCreateButton } from '@colanode/ui/components/spaces/space-create-button';
import { SpaceSidebarItem } from '@colanode/ui/components/spaces/space-sidebar-item';
import { WorkspaceQuickCreate } from '@colanode/ui/components/workspaces/workspace-quick-create';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useWorkspaceSpaces } from '@colanode/ui/hooks/use-workspace-spaces';

export const SidebarSpaces = () => {
  const t = useTranslate();
  const { spaces, isLoading, canCreateSpace } = useWorkspaceSpaces();

  return (
    <div className="flex flex-col group/sidebar h-full px-2">
      <SidebarHeader
        title={t('Spaces')}
        actions={canCreateSpace && <SpaceCreateButton />}
      />
      <div className="px-1 pb-3 mb-2 border-b border-sidebar-border">
        <WorkspaceQuickCreate
          spaces={spaces}
          canCreateSpace={canCreateSpace}
          isLoading={isLoading}
          compact
        />
      </div>
      <div className="flex w-full min-w-0 flex-col gap-1">
        {spaces.map((space) => (
          <SpaceSidebarItem space={space} key={space.id} />
        ))}
      </div>
    </div>
  );
};
