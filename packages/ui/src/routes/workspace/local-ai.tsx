import { createRoute, redirect } from '@tanstack/react-router';

import { LocalAiContainer, LocalAiTab } from '@colanode/ui/components/app/local-ai-container';
import { getWorkspaceUserId } from '@colanode/ui/routes/utils';
import { workspaceRoute, workspaceMaskRoute } from '@colanode/ui/routes/workspace';

export const localAiRoute = createRoute({
  getParentRoute: () => workspaceRoute,
  path: '/local-ai',
  component: LocalAiContainer,
  context: () => ({ tab: <LocalAiTab /> }),
});

export const localAiMaskRoute = createRoute({
  getParentRoute: () => workspaceMaskRoute,
  path: '/local-ai',
  component: () => null,
  beforeLoad: (ctx) => {
    const userId = getWorkspaceUserId(ctx.params.workspaceId);
    if (userId) {
      throw redirect({ to: '/workspace/$userId/local-ai', params: { userId }, replace: true });
    }
  },
});
