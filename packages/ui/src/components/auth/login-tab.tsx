import { useTranslate } from '@colanode/ui/contexts/translate';
import { Tab } from '@colanode/ui/components/layouts/tabs/tab';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const LoginTab = () => {
  const t = useTranslate();
  return <Tab id="login" avatar={defaultIcons.login} name={t("Login")} />;
};
