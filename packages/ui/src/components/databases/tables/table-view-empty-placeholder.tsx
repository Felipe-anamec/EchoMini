export const TableViewEmptyPlaceholder = () => {
  const t = useTranslate();
  return (
    <div className="flex w-full flex-col items-center justify-center border-b p-10 text-sm text-muted-foreground">
      <p>{t('No records')}</p>
    </div>
  );
};import { useTranslate } from '@colanode/ui/contexts/translate';

