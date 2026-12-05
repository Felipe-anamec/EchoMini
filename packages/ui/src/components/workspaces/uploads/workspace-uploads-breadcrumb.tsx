import { BreadcrumbItem } from '@colanode/ui/components/layouts/containers/breadcrumb-item';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const WorkspaceUploadsBreadcrumb = () => {
  const t = useTranslate();
  return (
    <BreadcrumbItem id="uploads" avatar={defaultIcons.uploads} name={t('Uploads')} />
  );
};
