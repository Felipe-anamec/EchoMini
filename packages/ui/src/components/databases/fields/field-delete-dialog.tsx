import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@colanode/ui/components/ui/alert-dialog';
import { Button } from '@colanode/ui/components/ui/button';
import { useDatabase } from '@colanode/ui/contexts/database';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useWorkspace } from '@colanode/ui/contexts/workspace';

interface FieldDeleteDialogProps {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const FieldDeleteDialog = ({
  id,
  open,
  onOpenChange,
}: FieldDeleteDialogProps) => {
  const t = useTranslate();
  const workspace = useWorkspace();
  const database = useDatabase();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t('Are you sure you want delete this field?')}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t('This action cannot be undone. This field will no longer be accessible and all data in the field will be lost.')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={async () => {
              const nodes = workspace.collections.nodes;
              nodes.update(database.id, (draft) => {
                if (draft.type !== 'database') {
                  return;
                }

                const { [id]: _removed, ...rest } = draft.fields;
                draft.fields = rest;
              });
              onOpenChange(false);
            }}
          >
            {t('Delete')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
