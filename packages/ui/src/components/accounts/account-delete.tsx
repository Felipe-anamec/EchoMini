import { useTranslate } from '@colanode/ui/contexts/translate';
import { Button } from '@colanode/ui/components/ui/button';

export const AccountDelete = () => {
  const t = useTranslate();
  return (
    <div className="flex items-center justify-between gap-6">
      <div className="flex-1 space-y-2">
        <h3 className="font-semibold">{t('Delete account')}</h3>
        <p className="text-sm text-muted-foreground">
          {t('Account delete will be available soon.')}
        </p>
      </div>
      <div className="shrink-0">
        <Button variant="destructive" className="w-20" disabled>
          {t('Delete')}
        </Button>
      </div>
    </div>
  );
};
