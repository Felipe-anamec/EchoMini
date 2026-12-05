import { Database, FilePlus2 } from 'lucide-react';
import { useState } from 'react';

import { LocalSpaceNode } from '@colanode/client/types';
import { DatabaseCreateDialog } from '@colanode/ui/components/databases/database-create-dialog';
import { PageCreateDialog } from '@colanode/ui/components/pages/page-create-dialog';
import { SpaceCreateDialog } from '@colanode/ui/components/spaces/space-create-dialog';
import { Button } from '@colanode/ui/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@colanode/ui/components/ui/dropdown-menu';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useWorkspace } from '@colanode/ui/contexts/workspace';
import { canCreateInSpace } from '@colanode/ui/hooks/use-workspace-spaces';
import { cn } from '@colanode/ui/lib/utils';

type CreateKind = 'page' | 'database';

interface WorkspaceQuickCreateProps {
  spaces: LocalSpaceNode[];
  canCreateSpace: boolean;
  isLoading?: boolean;
  compact?: boolean;
}

export const WorkspaceQuickCreate = ({
  spaces,
  canCreateSpace,
  isLoading = false,
  compact = false,
}: WorkspaceQuickCreateProps) => {
  const t = useTranslate();
  const workspace = useWorkspace();
  const writableSpaces = spaces.filter((space) =>
    canCreateInSpace(space, workspace.userId)
  );
  const [target, setTarget] = useState<{ kind: CreateKind; spaceId: string } | null>(null);
  const [pendingKind, setPendingKind] = useState<CreateKind | null>(null);

  const start = (kind: CreateKind) => {
    if (writableSpaces.length === 1) {
      setTarget({ kind, spaceId: writableSpaces[0]!.id });
    } else if (writableSpaces.length === 0 && canCreateSpace) {
      setPendingKind(kind);
    }
  };

  const renderAction = (kind: CreateKind) => {
    const Icon = kind === 'page' ? FilePlus2 : Database;
    const label = t(kind === 'page' ? 'New page' : 'New database');
    const buttonClass = cn('justify-start whitespace-normal text-left', compact && 'w-full');
    const disabled = isLoading || (writableSpaces.length === 0 && !canCreateSpace);

    if (writableSpaces.length > 1) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size={compact ? 'sm' : 'lg'} className={buttonClass} disabled={isLoading}>
              <Icon className="size-4" />
              {label}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-48">
            <DropdownMenuLabel>{t('Choose a space')}</DropdownMenuLabel>
            {writableSpaces.map((space) => (
              <DropdownMenuItem
                key={space.id}
                onSelect={() => setTarget({ kind, spaceId: space.id })}
              >
                <span className="truncate">{space.name || t('Unnamed')}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }

    return (
      <Button
        type="button"
        variant="outline"
        size={compact ? 'sm' : 'lg'}
        className={buttonClass}
        disabled={disabled}
        onClick={() => start(kind)}
      >
        <Icon className="size-4" />
        {label}
      </Button>
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <div className={cn('flex gap-2', compact ? 'flex-col' : 'flex-wrap')}>
        {renderAction('page')}
        {renderAction('database')}
      </div>
      {!isLoading && writableSpaces.length === 0 && (
        <p className="text-xs text-muted-foreground">
          {t(canCreateSpace ? 'Create a space first' : 'No writable spaces')}
        </p>
      )}
      {pendingKind && canCreateSpace && (
        <SpaceCreateDialog
          open
          onOpenChange={(open) => {
            if (!open) setPendingKind(null);
          }}
          onCreated={(space) => {
            setTarget({ kind: pendingKind, spaceId: space.id });
            setPendingKind(null);
          }}
        />
      )}
      {target?.kind === 'page' && (
        <PageCreateDialog
          spaceId={target.spaceId}
          open
          onOpenChange={(open) => {
            if (!open) setTarget(null);
          }}
        />
      )}
      {target?.kind === 'database' && (
        <DatabaseCreateDialog
          spaceId={target.spaceId}
          open
          onOpenChange={(open) => {
            if (!open) setTarget(null);
          }}
        />
      )}
    </div>
  );
};
