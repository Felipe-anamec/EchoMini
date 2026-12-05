import { createContext, useContext } from 'react';

import { AppLanguage, appTranslations } from '@colanode/ui/lib/translations';

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within AppLanguageProvider');
  }

  return { ...context, messages: appTranslations[context.language] };
};
