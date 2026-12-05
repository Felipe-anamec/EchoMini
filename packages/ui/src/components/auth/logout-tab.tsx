import { useTranslate } from '@colanode/ui/contexts/translate';
import { TabItem } from '@colanode/ui/components/layouts/tabs/tab-item';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const LogoutTab = () => {
  const t = useTranslate();
  return <TabItem id="logout" avatar={defaultIcons.logout} name={t("Logout")} />;
};
