import { z } from 'zod/v4';

import { LocalAiProvider, LocalAiRequest, LocalAiResponse, LocalAiSource } from '@colanode/core';

const modelListSchema = z.object({
  data: z.array(z.object({ id: z.string().trim().min(1).max(256) })).max(1000),
});
const completionSchema = z.object({
  choices: z.array(z.object({
    message: z.object({ content: z.string().max(200000) }),
  })).min(1),
});

export class LocalAiError extends Error {}

const endpoints: Record<LocalAiProvider, { url: string; token: string }> = {
  ollama: {
    url: process.env.ECHOMINI_OLLAMA_URL || 'http://127.0.0.1:11434/v1',
    token: process.env.ECHOMINI_OLLAMA_TOKEN || '',
  },
  lmstudio: {
    url: process.env.ECHOMINI_LMSTUDIO_URL || 'http://127.0.0.1:1234/v1',
    token: process.env.ECHOMINI_LMSTUDIO_TOKEN || '',
  },
};

const endpointUrl = (provider: LocalAiProvider, action: LocalAiRequest['action']) => {
  // Only deployment-controlled endpoints are accepted, never request-supplied URLs.
  const url = new URL(endpoints[provider].url);
  if (!['http:', 'https:'].includes(url.protocol) ||
      url.username || url.password || url.search || url.hash) {
    throw new LocalAiError('Local AI endpoint is invalid.');
  }
  url.pathname = url.pathname.replace(/\/+$/, '') +
    (action === 'models' ? '/models' : '/chat/completions');
  return url;
};

const readBoundedJson = async (response: Response): Promise<unknown> => {
  const reader = response.body?.getReader();
  if (!reader) throw new LocalAiError('Local AI returned an invalid response.');
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 1024 * 1024) throw new LocalAiError('Local AI response is too large.');
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
};

export const requestLocalAi = async (
  input: LocalAiRequest,
  context?: { messages: { role: string; content: string }[]; sources: LocalAiSource[] }
): Promise<LocalAiResponse> => {
  if (process.env.ECHOMINI_AI_LOCAL_ENABLED !== 'true') {
    throw new LocalAiError('Local AI is disabled on this server.');
  }

  const url = endpointUrl(input.provider, input.action);
  const token = endpoints[input.provider].token;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const chat = input.action === 'chat';
  if (chat) headers['Content-Type'] = 'application/json';

  try {
    const response = await fetch(url, {
      method: chat ? 'POST' : 'GET',
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(chat ? 120000 : 10000),
      body: input.action === 'chat' ? JSON.stringify({
        model: input.model,
        messages: context?.messages ?? [{ role: 'user', content: input.prompt }],
        stream: false,
        max_tokens: 2048,
        temperature: 0.5,
      }) : undefined,
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new LocalAiError('Local AI provider rejected the request.');
    }
    const payload = await readBoundedJson(response);
    if (input.action === 'models') {
      const result = modelListSchema.parse(payload);
      return { action: 'models', models: [...new Set(result.data.map((m) => m.id))] };
    }
    const result = completionSchema.parse(payload);
    return { action: 'chat', text: result.choices[0]!.message.content, ...(context ? { sources: context.sources } : {}) };
  } catch (error) {
    if (error instanceof LocalAiError) throw error;
    throw new LocalAiError('Could not connect to the local AI provider or read its response.');
  }
};
