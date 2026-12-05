import { Container } from '@colanode/ui/components/layouts/containers/container';
import { WorkspaceHomeBreadcrumb } from '@colanode/ui/components/workspaces/workspace-home-breadcrumb';
import { WorkspaceQuickCreate } from '@colanode/ui/components/workspaces/workspace-quick-create';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useWorkspaceSpaces } from '@colanode/ui/hooks/use-workspace-spaces';

export const WorkspaceHomeContainer = () => {
  const t = useTranslate();
  const { spaces, isLoading, canCreateSpace } = useWorkspaceSpaces();

  return (
    <Container type="full" breadcrumb={<WorkspaceHomeBreadcrumb />}>
      <div className="w-full max-w-3xl mx-auto py-10 md:py-16 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">{t('Get started')}</h1>
          <p className="text-muted-foreground">
            {t('Create pages and databases to organize your work.')}
          </p>
        </div>
        <WorkspaceQuickCreate
          spaces={spaces}
          canCreateSpace={canCreateSpace}
          isLoading={isLoading}
        />
      </div>
    </Container>
  );
};
