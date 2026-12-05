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

import { buildLocalAiMessages, loadLocalAiContext, LocalAiContextAccessError } from '@colanode/server/lib/ai/local-context';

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
        if (request.body.action === 'chat' && request.body.sourceIds?.length) {
          if (process.env.ECHOMINI_AI_LOCAL_ENABLED !== 'true') {
            throw new LocalAiError('Local AI is disabled on this server.');
          }
          const sources = await loadLocalAiContext(request.workspace.id, user.id, request.body.sourceIds);
          return await requestLocalAi(request.body, {
            messages: buildLocalAiMessages(request.body.prompt, sources),
            sources: sources.map(({ text: _text, ...source }) => source),
          });
        }
        return await requestLocalAi(request.body);
      } catch (error) {
        if (error instanceof LocalAiContextAccessError) {
          return reply.code(403).send({ code: ApiErrorCode.Forbidden, message: 'One or more selected sources are unavailable or access was removed.' });
        }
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
