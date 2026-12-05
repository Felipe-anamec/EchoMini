import { TabItem } from '@colanode/ui/components/layouts/tabs/tab-item';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const WorkspaceUploadsTab = () => {
  const t = useTranslate();
  return <TabItem id="uploads" avatar={defaultIcons.uploads} name={t('Uploads')} />;
};
