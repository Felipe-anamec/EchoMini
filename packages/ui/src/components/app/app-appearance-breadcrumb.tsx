import { BreadcrumbItem } from '@colanode/ui/components/layouts/containers/breadcrumb-item';
import { useLanguage } from '@colanode/ui/contexts/language';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const AppAppearanceBreadcrumb = () => {
  const { messages } = useLanguage();

  return (
    <BreadcrumbItem
      id="appearance"
      avatar={defaultIcons.appearance}
      name={messages.appearance}
    />
  );
};
