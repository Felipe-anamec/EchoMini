import { useCallback, useState } from 'react';

import { translateMutationError, useTranslationLanguage } from '@colanode/ui/contexts/translate';
import {
  MutationError,
  MutationErrorCode,
  MutationErrorData,
  MutationInput,
  MutationMap,
} from '@colanode/client/mutations';

interface MutationOptions<T extends MutationInput> {
  input: T;
  onSuccess?: (output: MutationMap[T['type']]['output']) => void;
  onError?: (error: MutationErrorData) => void;
}

export const useMutation = () => {
  const language = useTranslationLanguage();
  const [isPending, setIsPending] = useState(false);

  const mutate = useCallback(
    async <T extends MutationInput>(options: MutationOptions<T>) => {
      setIsPending(true);
      try {
        const result = await window.colanode.executeMutation(options.input);
        if (result.success) {
          options.onSuccess?.(result.output);
          return;
        }

        throw new MutationError(result.error.code, result.error.message);
      } catch (error) {
        if (error instanceof MutationError) {
          options.onError?.(new MutationError(error.code, translateMutationError(language, error.code, error.message)));
        } else {
          options.onError?.({
            code: MutationErrorCode.Unknown,
            message: translateMutationError(language, MutationErrorCode.Unknown, 'Something went wrong trying to execute the mutation.'),
          });
        }
      } finally {
        setIsPending(false);
      }
    },
    [language]
  );

  return {
    isPending,
    mutate: mutate,
  };
};
