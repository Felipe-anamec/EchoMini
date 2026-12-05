import { FastifyPluginCallbackZod } from 'fastify-type-provider-zod';
import { z } from 'zod/v4';

import {
  ApiErrorCode,
  apiErrorOutputSchema,
  hasWorkspaceRole,
  localAiRequestSchema,
  localAiResponseSchema,
} from '@colanode/core';
import { LocalAiError, requestLocalAi } from '@colanode/server/lib/ai/local-gateway';

// Bound local inference concurrency, including requests from different workspaces.
const activeUsers = new Set<string>();
const maxConcurrentRequests = 2;

export const localAiRoute: FastifyPluginCallbackZod = (instance, _, done) => {
  instance.route({
    method: 'POST',
    url: '/local-ai',
    bodyLimit: 100000,
    schema: {
      params: z.object({ workspaceId: z.string() }),
      body: localAiRequestSchema,
      response: {
        200: localAiResponseSchema,
        403: apiErrorOutputSchema,
        429: apiErrorOutputSchema,
        503: apiErrorOutputSchema,
      },
    },
    handler: async (request, reply) => {
      const user = request.workspace.user;
      if (!hasWorkspaceRole(user.role, 'admin')) {
        return reply.code(403).send({
          code: ApiErrorCode.Forbidden,
          message: 'Only workspace administrators can use local AI in this release.',
        });
      }
      const accountId = user.accountId;
      if (activeUsers.has(accountId) || activeUsers.size >= maxConcurrentRequests) {
        return reply.code(429).send({
          code: ApiErrorCode.TooManyRequests,
          message: 'Local AI is busy. Try again shortly.',
        });
      }
      activeUsers.add(accountId);
      try {
        return await requestLocalAi(request.body);
      } catch (error) {
        return reply.code(503).send({
          code: ApiErrorCode.Unknown,
          message: error instanceof LocalAiError ? error.message : 'Local AI request failed.',
        });
      } finally {
        activeUsers.delete(accountId);
      }
    },
  });
  done();
};
