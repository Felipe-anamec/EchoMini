import { useTranslate } from '@colanode/ui/contexts/translate';
import { BreadcrumbItem } from '@colanode/ui/components/layouts/containers/breadcrumb-item';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const LogoutBreadcrumb = () => {
  const t = useTranslate();
  return (
    <BreadcrumbItem id="logout" avatar={defaultIcons.logout} name={t("Logout")} />
  );
};
