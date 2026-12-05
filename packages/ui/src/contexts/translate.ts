import { useContext } from 'react';

import { LanguageContext } from '@colanode/ui/contexts/language';
import { es419 } from '@colanode/ui/lib/es-419';

export const translate = (language: string, text: string): string =>
  language === 'es-419' && Object.hasOwn(es419, text) ? es419[text]! : text;

export const useTranslate = () => {
  const language = useContext(LanguageContext)?.language ?? 'en';
  return (text: string) => translate(language, text);
};
