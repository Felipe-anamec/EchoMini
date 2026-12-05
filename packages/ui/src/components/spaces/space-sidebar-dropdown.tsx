import { useNavigate } from '@tanstack/react-router';
import {
  Database,
  Ellipsis,
  Folder,
  MessageCircle,
  Plus,
  Settings,
  StickyNote,
} from 'lucide-react';
import { Fragment, useState } from 'react';

import { LocalSpaceNode } from '@colanode/client/types';
import { ChannelCreateDialog } from '@colanode/ui/components/channels/channel-create-dialog';
import { DatabaseCreateDialog } from '@colanode/ui/components/databases/database-create-dialog';
import { FolderCreateDialog } from '@colanode/ui/components/folders/folder-create-dialog';
import { PageCreateDialog } from '@colanode/ui/components/pages/page-create-dialog';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useWorkspace } from '@colanode/ui/contexts/workspace';
import { canCreateInSpace } from '@colanode/ui/hooks/use-workspace-spaces';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@colanode/ui/components/ui/dropdown-menu';

interface SpaceSidebarDropdownProps {
  space: LocalSpaceNode;
}

export const SpaceSidebarDropdown = ({ space }: SpaceSidebarDropdownProps) => {
  const t = useTranslate();
  const workspace = useWorkspace();
  const canCreate = canCreateInSpace(space, workspace.userId);
  const navigate = useNavigate({ from: '/workspace/$userId' });

  const [openCreatePage, setOpenCreatePage] = useState(false);
  const [openCreateChannel, setOpenCreateChannel] = useState(false);
  const [openCreateDatabase, setOpenCreateDatabase] = useState(false);
  const [openCreateFolder, setOpenCreateFolder] = useState(false);

  return (
    <Fragment>
      {canCreate && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              title={t('Create in this space')}
              aria-label={t('Create in this space')}
              className="text-muted-foreground flex items-center justify-center size-6 shrink-0 rounded hover:bg-sidebar-border focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Plus className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="ml-1 w-72">
            <DropdownMenuLabel>{t('Create in this space')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => setOpenCreatePage(true)}
              className="flex flex-row items-center gap-2 cursor-pointer"
            >
              <StickyNote className="size-4" />
              <span>{t('Add page')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => setOpenCreateChannel(true)}
              className="flex flex-row items-center gap-2 cursor-pointer"
            >
              <MessageCircle className="size-4" />
              <span>{t('Add channel')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => setOpenCreateDatabase(true)}
              className="flex flex-row items-center gap-2 cursor-pointer"
            >
              <Database className="size-4" />
              <span>{t('Add database')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => setOpenCreateFolder(true)}
              className="flex flex-row items-center gap-2 cursor-pointer"
            >
              <Folder className="size-4" />
              <span>{t('Add folder')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            title={t('Space options')}
            aria-label={t('Space options')}
            className="text-muted-foreground flex items-center justify-center size-6 shrink-0 rounded hover:bg-sidebar-border focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <Ellipsis className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="ml-1 w-72">
          <DropdownMenuLabel>{space.name ?? t('Unnamed')}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() =>
              navigate({
                to: '$nodeId',
                params: { nodeId: space.id },
              })
            }
            className="flex flex-row items-center gap-2 cursor-pointer"
          >
            <Settings className="size-4" />
            <span>{t('Settings')}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              navigate({
                to: '$nodeId',
                params: { nodeId: space.id },
              })
            }
            className="flex flex-row items-center gap-2 cursor-pointer"
          >
            <Plus className="size-4" />
            <span>{t('Add collaborators')}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {canCreate && openCreateChannel && (
        <ChannelCreateDialog
          spaceId={space.id}
          open={openCreateChannel}
          onOpenChange={setOpenCreateChannel}
        />
      )}
      {canCreate && openCreatePage && (
        <PageCreateDialog
          spaceId={space.id}
          open={openCreatePage}
          onOpenChange={setOpenCreatePage}
        />
      )}
      {canCreate && openCreateDatabase && (
        <DatabaseCreateDialog
          spaceId={space.id}
          open={openCreateDatabase}
          onOpenChange={setOpenCreateDatabase}
        />
      )}
      {canCreate && openCreateFolder && (
        <FolderCreateDialog
          spaceId={space.id}
          open={openCreateFolder}
          onOpenChange={setOpenCreateFolder}
        />
      )}
    </Fragment>
  );
};
