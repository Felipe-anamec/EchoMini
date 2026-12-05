import { TabItem } from '@colanode/ui/components/layouts/tabs/tab-item';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const WorkspaceDownloadsTab = () => {
  const t = useTranslate();
  return (
    <TabItem id="downloads" avatar={defaultIcons.downloads} name={t('Downloads')} />
  );
};
