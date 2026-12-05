import { ReactNode, useEffect } from 'react';

import { LanguageContext } from '@colanode/ui/contexts/language';
import { useMetadata } from '@colanode/ui/hooks/use-metadata';
import { isAppLanguage } from '@colanode/ui/lib/translations';

export const AppLanguageProvider = ({ children }: { children: ReactNode }) => {
  const [savedLanguage, setLanguage] = useMetadata<unknown>('app', 'language');
  const language = isAppLanguage(savedLanguage) ? savedLanguage : 'en';

  useEffect(() => {
    const root = document.documentElement;
    const previousLanguage = root.lang;
    root.lang = language;
    return () => {
      root.lang = previousLanguage;
    };
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};
