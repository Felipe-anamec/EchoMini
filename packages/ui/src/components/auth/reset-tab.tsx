import { useTranslate } from '@colanode/ui/contexts/translate';
import { Tab } from '@colanode/ui/components/layouts/tabs/tab';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const ResetTab = () => {
  const t = useTranslate();
  return <Tab id="reset" avatar={defaultIcons.login} name={t("Reset Password")} />;
};
