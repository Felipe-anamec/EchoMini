import { useTranslate } from '@colanode/ui/contexts/translate';
import { Tab } from '@colanode/ui/components/layouts/tabs/tab';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const RegisterTab = () => {
  const t = useTranslate();
  return <Tab id="register" avatar={defaultIcons.login} name={t("Register")} />;
};
