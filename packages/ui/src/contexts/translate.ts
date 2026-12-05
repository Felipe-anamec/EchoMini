import { useCallback, useContext } from 'react';

import { LanguageContext } from '@colanode/ui/contexts/language';
import { es419, es419MutationErrors } from '@colanode/ui/lib/es-419';

export const translate = (language: string, text: string): string =>
  language === 'es-419' && Object.hasOwn(es419, text) ? es419[text]! : text;

export const translateMutationError = (language: string, code: string, text: string): string => {
  const translated = translate(language, text);
  if (language !== 'es-419' || translated !== text) return translated;
  return code !== 'unknown' && Object.hasOwn(es419MutationErrors, code)
    ? es419MutationErrors[code]!
    : text;
};

export const useTranslationLanguage = () =>
  useContext(LanguageContext)?.language ?? 'en';

export const useTranslate = () => {
  const language = useTranslationLanguage();
  return useCallback((text: string) => translate(language, text), [language]);
};
