import { TabItem } from '@colanode/ui/components/layouts/tabs/tab-item';
import { useLanguage } from '@colanode/ui/contexts/language';
import { defaultIcons } from '@colanode/ui/lib/assets';

export const AppAppearanceTab = () => {
  const { messages } = useLanguage();

  return (
    <TabItem
      id="appearance"
      avatar={defaultIcons.appearance}
      name={messages.appearance}
    />
  );
};
