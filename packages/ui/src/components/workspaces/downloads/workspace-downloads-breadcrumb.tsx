import { BreadcrumbItem } from '@colanode/ui/components/layouts/containers/breadcrumb-item';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const WorkspaceDownloadsBreadcrumb = () => {
  const t = useTranslate();
  return (
    <BreadcrumbItem
      id="downloads"
      avatar={defaultIcons.downloads}
      name={t('Downloads')}
    />
  );
};
