import { Plus } from 'lucide-react';
import { Fragment, useState } from 'react';

import { SpaceCreateDialog } from '@colanode/ui/components/spaces/space-create-dialog';
import { Button } from '@colanode/ui/components/ui/button';
import { useTranslate } from '@colanode/ui/contexts/translate';

export const SpaceCreateButton = () => {
  const t = useTranslate();
  const [open, setOpen] = useState(false);

  return (
    <Fragment>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        title={t('Create space')}
        aria-label={t('Create space')}
        onClick={() => setOpen(true)}
      >
        <Plus className="size-4" />
      </Button>
      {open && <SpaceCreateDialog open={open} onOpenChange={setOpen} />}
    </Fragment>
  );
};
