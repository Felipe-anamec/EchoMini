import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { LocalPageNode, LocalSpaceNode } from '@colanode/client/types';
import { generateId, IdType } from '@colanode/core';
import {
  SpaceForm,
  SpaceFormValues,
} from '@colanode/ui/components/spaces/space-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@colanode/ui/components/ui/dialog';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useWorkspace } from '@colanode/ui/contexts/workspace';

interface SpaceCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (space: LocalSpaceNode) => void;
}

export const SpaceCreateDialog = ({
  open,
  onOpenChange,
  onCreated,
}: SpaceCreateDialogProps) => {
  const t = useTranslate();
  const workspace = useWorkspace();

  const { mutate } = useMutation({
    mutationFn: async (values: SpaceFormValues) => {
      const nodes = workspace.collections.nodes;

      const spaceId = generateId(IdType.Space);
      const space: LocalSpaceNode = {
        id: spaceId,
        parentId: null,
        type: 'space',
        name: values.name,
        description: values.description,
        avatar: values.avatar,
        collaborators: {
          [workspace.userId]: 'admin',
        },
        visibility: 'private',
        rootId: spaceId,
        createdAt: new Date().toISOString(),
        createdBy: workspace.userId,
        updatedAt: null,
        updatedBy: null,
        localRevision: '0',
        serverRevision: '0',
      };

      const pageId = generateId(IdType.Page);
      const page: LocalPageNode = {
        id: pageId,
        type: 'page',
        name: t('Home'),
        parentId: spaceId,
        rootId: spaceId,
        createdAt: new Date().toISOString(),
        createdBy: workspace.userId,
        updatedAt: null,
        updatedBy: null,
        localRevision: '0',
        serverRevision: '0',
      };

      nodes.insert([space, page]);
      return space;
    },
    onSuccess: (space) => {
      onOpenChange(false);
      onCreated?.(space);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-xl max-w-full">
        <DialogHeader>
          <DialogTitle>{t('Create space')}</DialogTitle>
          <DialogDescription>
            {t('Create a new space to collaborate with your peers')}
          </DialogDescription>
        </DialogHeader>
        <SpaceForm
          onSubmit={(values) => mutate(values)}
          submitText={t('Create')}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
