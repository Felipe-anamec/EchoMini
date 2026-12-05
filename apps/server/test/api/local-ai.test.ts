import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { IdType, generateId, localAiRequestSchema } from '@colanode/core';
import { database } from '@colanode/server/data/database';
import { createDocument } from '@colanode/server/lib/documents';
import { createNode } from '@colanode/server/lib/nodes';
import { loadLocalAiContext } from '@colanode/server/lib/ai/local-context';
import { requestLocalAi } from '@colanode/server/lib/ai/local-gateway';
import { buildTestApp } from '../helpers/app';
import { buildAuthHeader, createAccount, createDevice, createUser, createWorkspace, createSpaceNode, createPageNode } from '../helpers/seed';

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

describe('local AI context access', () => {
  it('only sends selected, synchronized and readable page content', async () => {
    const account = await createAccount({ email: 'ai-context-owner@example.com' });
    const otherAccount = await createAccount({ email: 'ai-context-other@example.com' });
    const workspace = await createWorkspace({ createdBy: account.id });
    const user = await createUser({ workspaceId: workspace.id, account, role: 'owner' });
    const other = await createUser({ workspaceId: workspace.id, account: otherAccount, role: 'admin' });
    const space = await createSpaceNode({ workspaceId: workspace.id, userId: user.id });
    const page = await createPageNode({ workspaceId: workspace.id, userId: user.id, parentId: space, rootId: space, name: 'Allowed page' });
    const block = generateId(IdType.Block);
    await createDocument({
      nodeId: page, userId: user.id, workspaceId: workspace.id,
      content: { type: 'rich_text', blocks: {
        [block]: { id: block, parentId: page, type: 'paragraph', index: 'a0', content: [{ type: 'text', text: 'Permitted context' }] },
      } },
    });
    const privateSpace = await createSpaceNode({ workspaceId: workspace.id, userId: other.id });
    const privatePage = await createPageNode({ workspaceId: workspace.id, userId: other.id, parentId: privateSpace, rootId: privateSpace, name: 'Private page' });
    const foreign = await createWorkspace({ createdBy: account.id });
    const foreignUser = await createUser({ workspaceId: foreign.id, account, role: 'owner' });
    const foreignSpace = await createSpaceNode({ workspaceId: foreign.id, userId: foreignUser.id });
    const foreignPage = await createPageNode({ workspaceId: foreign.id, userId: foreignUser.id, parentId: foreignSpace, rootId: foreignSpace });
    const { token } = await createDevice({ accountId: account.id });
    vi.stubEnv('ECHOMINI_AI_LOCAL_ENABLED', 'true');
    const mockFetch = vi.fn().mockImplementation(async () => Response.json({ choices: [{ message: { content: 'Answer [1]' } }] }));
    vi.stubGlobal('fetch', mockFetch);
    const ask = (sourceIds: string[]) => app.inject({
      method: 'POST', url: `/client/v1/workspaces/${workspace.id}/local-ai`,
      headers: buildAuthHeader(token),
      payload: { action: 'chat', provider: 'ollama', model: 'local-model', prompt: 'Summarize', sourceIds },
    });
    const response = await ask([page]);
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ sources: [{ id: page, name: 'Allowed page', type: 'page' }] });
    const outbound = JSON.parse(mockFetch.mock.calls[0]?.[1].body);
    expect(outbound.messages[0].role).toBe('system');
    expect(outbound.messages[1].content).toContain('Permitted context');
    expect(outbound.messages[1].content).not.toContain('Private page');
    mockFetch.mockClear();
    expect((await ask([page, privatePage])).statusCode).toBe(403);
    expect((await ask([foreignPage])).statusCode).toBe(403);
    await database.updateTable('collaborations').set({ deleted_at: new Date() })
      .where('node_id', '=', space).where('collaborator_id', '=', user.id).execute();
    expect((await ask([page])).statusCode).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('reads database fields and sample records without resolving relation IDs', async () => {
    const account = await createAccount({ email: 'ai-context-db@example.com' });
    const workspace = await createWorkspace({ createdBy: account.id });
    const user = await createUser({ workspaceId: workspace.id, account, role: 'owner' });
    const space = await createSpaceNode({ workspaceId: workspace.id, userId: user.id });
    const db = generateId(IdType.Database);
    const field = generateId(IdType.Field);
    const relation = generateId(IdType.Field);
    expect(await createNode({
      nodeId: db, rootId: space, workspaceId: workspace.id, userId: user.id,
      attributes: { type: 'database', parentId: space, name: 'Tasks', fields: {
        [field]: { id: field, type: 'text', name: 'Status', index: 'a0' },
        [relation]: { id: relation, type: 'relation', name: 'Link', index: 'a1' },
      } },
    })).toBe(true);
    expect(await createNode({
      nodeId: generateId(IdType.Record), rootId: space, workspaceId: workspace.id, userId: user.id,
      attributes: { type: 'record', parentId: db, databaseId: db, name: 'Task A', fields: {
        [field]: { type: 'text', value: 'In progress' },
        [relation]: { type: 'string_array', value: ['private-reference-id'] },
      } },
    })).toBe(true);
    const sources = await loadLocalAiContext(workspace.id, user.id, [db]);
    expect(sources).toHaveLength(1);
    expect(sources[0]).toMatchObject({ records: 1, truncated: false });
    expect(sources[0]?.text).toContain('Status: In progress');
    expect(sources[0]?.text).not.toContain('private-reference-id');
  });
});
