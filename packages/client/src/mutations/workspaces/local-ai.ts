import type { LocalAiRequest, LocalAiResponse } from '@colanode/core';

export type LocalAiMutationInput = {
  type: 'local.ai.request';
  userId: string;
  request: LocalAiRequest;
};

declare module '@colanode/client/mutations' {
  interface MutationMap {
    'local.ai.request': {
      input: LocalAiMutationInput;
      output: LocalAiResponse;
    };
  }
}
