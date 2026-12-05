import { eq, useLiveQuery } from '@tanstack/react-db';

import { LocalSpaceNode } from '@colanode/client/types';
import { extractNodeRole, hasNodeRole, hasWorkspaceRole } from '@colanode/core';
import { useWorkspace } from '@colanode/ui/contexts/workspace';

export const canCreateInSpace = (space: LocalSpaceNode, userId: string): boolean => {
  const role = extractNodeRole(space, userId);
  return role !== null && hasNodeRole(role, 'editor');
};

export const useWorkspaceSpaces = () => {
  const workspace = useWorkspace();
  const query = useLiveQuery(
    (q) =>
      q
        .from({ nodes: workspace.collections.nodes })
        .where(({ nodes }) => eq(nodes.type, 'space'))
        .orderBy(({ nodes }) => nodes.id, 'asc'),
    [workspace.userId]
  );

  return {
    spaces: (query.data ?? []) as LocalSpaceNode[],
    isLoading: query.isLoading,
    canCreateSpace: hasWorkspaceRole(workspace.role, 'collaborator'),
  };
};
