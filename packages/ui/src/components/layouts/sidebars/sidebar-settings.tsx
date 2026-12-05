import { count, inArray, useLiveQuery } from '@tanstack/react-db';
import {
  Bot,
  Download,
  Info,
  LogOut,
  Palette,
  Settings,
  Upload,
  Users,
} from 'lucide-react';

import { UploadStatus } from '@colanode/client/types';
import { SidebarHeader } from '@colanode/ui/components/layouts/sidebars/sidebar-header';
import { SidebarSettingsItem } from '@colanode/ui/components/layouts/sidebars/sidebar-settings-item';
import { Link } from '@colanode/ui/components/ui/link';
import { Separator } from '@colanode/ui/components/ui/separator';
import { useApp } from '@colanode/ui/contexts/app';
import { useLanguage } from '@colanode/ui/contexts/language';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useWorkspace } from '@colanode/ui/contexts/workspace';

export const SidebarSettings = () => {
  const t = useTranslate();
  const app = useApp();
  const workspace = useWorkspace();
  const { messages } = useLanguage();
  const { settings } = messages;

  const pendingUploadsQuery = useLiveQuery(
    (q) =>
      q
        .from({ uploads: workspace.collections.uploads })
        .where(({ uploads }) =>
          inArray(uploads.status, [
            UploadStatus.Pending,
            UploadStatus.Uploading,
          ])
        )
        .select(({ uploads }) => ({
          count: count(uploads.fileId),
        }))
        .findOne(),
    [workspace.userId]
  );

  const pendingUploads = pendingUploadsQuery.data?.count ?? 0;

  return (
    <div className="flex flex-col gap-4 h-full px-2 group/sidebar">
      <div className="flex w-full min-w-0 flex-col gap-1">
        <SidebarHeader title={settings.workspace} />
        <Link from="/workspace/$userId" to="settings">
          {({ isActive }) => (
            <SidebarSettingsItem
              title={settings.general}
              icon={Settings}
              isActive={isActive}
            />
          )}
        </Link>

        <Link from="/workspace/$userId" to="users">
          {({ isActive }) => (
            <SidebarSettingsItem
              title={settings.users}
              icon={Users}
              isActive={isActive}
            />
          )}
        </Link>
        <Link from="/workspace/$userId" to="uploads">
          {({ isActive }) => (
            <SidebarSettingsItem
              title={settings.uploads}
              icon={Upload}
              isActive={isActive}
              unreadBadge={{
                count: pendingUploads,
                unread: pendingUploads > 0,
                maxCount: 20,
                className: 'bg-blue-500',
              }}
            />
          )}
        </Link>
        {app.type === 'desktop' && (
          <Link from="/workspace/$userId" to="downloads">
            {({ isActive }) => (
              <SidebarSettingsItem
                title={settings.downloads}
                icon={Download}
                isActive={isActive}
              />
            )}
          </Link>
        )}
      </div>
      <div className="flex w-full min-w-0 flex-col gap-1">
        <SidebarHeader title={settings.account} />
        <Link from="/workspace/$userId" to="account">
          {({ isActive }) => (
            <SidebarSettingsItem
              title={settings.general}
              icon={Settings}
              isActive={isActive}
            />
          )}
        </Link>
      </div>
      <div className="flex w-full min-w-0 flex-col gap-1">
        <SidebarHeader title={settings.app} />
        <Link from="/workspace/$userId" to="appearance">
          {({ isActive }) => (
            <SidebarSettingsItem
              title={messages.appearance}
              icon={Palette}
              isActive={isActive}
            />
          )}
        </Link>
        <Link from="/workspace/$userId" to="local-ai">
          {({ isActive }) => (
            <SidebarSettingsItem title={t('Local AI')} icon={Bot} isActive={isActive} />
          )}
        </Link>
        <Link from="/workspace/$userId" to="info">
          {({ isActive }) => (
            <SidebarSettingsItem
              title={settings.info}
              icon={Info}
              isActive={isActive}
            />
          )}
        </Link>
      </div>
      <div className="flex w-full min-w-0 flex-col gap-1">
        <Separator className="my-2" />
        <Link from="/workspace/$userId" to="logout">
          {({ isActive }) => (
            <SidebarSettingsItem
              title={settings.logout}
              icon={LogOut}
              isActive={isActive}
            />
          )}
        </Link>
      </div>
    </div>
  );
};
