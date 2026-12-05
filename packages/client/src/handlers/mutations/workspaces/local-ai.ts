import { parseApiError } from '@colanode/client/lib/ky';
import { MutationHandler } from '@colanode/client/lib/types';
import { LocalAiMutationInput, MutationError, MutationErrorCode } from '@colanode/client/mutations';
import { AppService } from '@colanode/client/services/app-service';
import { LocalAiResponse, localAiResponseSchema } from '@colanode/core';

export class LocalAiMutationHandler implements MutationHandler<LocalAiMutationInput> {
  constructor(private readonly app: AppService) {}

  async handleMutation(input: LocalAiMutationInput): Promise<LocalAiResponse> {
    const workspace = this.app.getWorkspace(input.userId);
    if (!workspace) {
      throw new MutationError(MutationErrorCode.WorkspaceNotFound, 'Workspace not found.');
    }
    try {
      const response = await workspace.account.client
        .post(`v1/workspaces/${workspace.workspaceId}/local-ai`, {
          json: input.request,
          retry: 0,
          timeout: 130000,
        })
        .json();
      return localAiResponseSchema.parse(response);
    } catch (error) {
      const apiError = await parseApiError(error);
      throw new MutationError(MutationErrorCode.ApiError, apiError.message);
    }
  }
}
