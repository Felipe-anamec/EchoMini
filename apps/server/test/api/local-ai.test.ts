import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { localAiRequestSchema } from '@colanode/core';
import { requestLocalAi } from '@colanode/server/lib/ai/local-gateway';
import { buildTestApp } from '../helpers/app';
import { buildAuthHeader, createAccount, createDevice, createUser, createWorkspace } from '../helpers/seed';

const app = buildTestApp();

beforeAll(async () => { await app.ready(); });
afterAll(async () => { await app.close(); });
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('local AI gateway', () => {
  it('does not contact the provider while disabled', async () => {
    vi.stubEnv('ECHOMINI_AI_LOCAL_ENABLED', 'false');
    const mockFetch = vi.fn();
    vi.stubGlobal('fetch', mockFetch);
    await expect(requestLocalAi({ action: 'models', provider: 'ollama' })).rejects.toThrow('disabled');
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('discovers models and sends only the explicit prompt', async () => {
    vi.stubEnv('ECHOMINI_AI_LOCAL_ENABLED', 'true');
    const mockFetch = vi.fn()
      .mockResolvedValueOnce(Response.json({ data: [{ id: 'local-model' }, { id: 'local-model' }] }))
      .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: 'Hola' } }] }));
    vi.stubGlobal('fetch', mockFetch);
    await expect(requestLocalAi({ action: 'models', provider: 'ollama' })).resolves.toEqual({ action: 'models', models: ['local-model'] });
    await expect(requestLocalAi({ action: 'chat', provider: 'ollama', model: 'local-model', prompt: 'Hola' })).resolves.toEqual({ action: 'chat', text: 'Hola' });
    expect(String(mockFetch.mock.calls[0]?.[0])).toMatch(/\/models$/);
    expect(String(mockFetch.mock.calls[1]?.[0])).toMatch(/\/chat\/completions$/);
    const request = mockFetch.mock.calls[1]?.[1];
    expect(request.redirect).toBe('error');
    expect(JSON.parse(request.body)).toMatchObject({
      model: 'local-model', messages: [{ role: 'user', content: 'Hola' }], stream: false,
    });
  });

  it('rejects unsupported providers and oversized input', () => {
    expect(localAiRequestSchema.safeParse({ action: 'models', provider: 'openai' }).success).toBe(false);
    expect(localAiRequestSchema.safeParse({ action: 'chat', provider: 'ollama', model: 'x', prompt: 'x'.repeat(16001) }).success).toBe(false);
  });

  it('requires workspace administrator access before contacting a model', async () => {
    const account = await createAccount({ email: 'local-ai-guest@example.com' });
    const workspace = await createWorkspace({ createdBy: account.id });
    await createUser({ workspaceId: workspace.id, account, role: 'guest' });
    const { token } = await createDevice({ accountId: account.id });
    const mockFetch = vi.fn();
    vi.stubGlobal('fetch', mockFetch);
    const response = await app.inject({
      method: 'POST',
      url: `/client/v1/workspaces/${workspace.id}/local-ai`,
      headers: buildAuthHeader(token),
      payload: { action: 'models', provider: 'ollama' },
    });
    expect(response.statusCode).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
