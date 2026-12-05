import { z } from 'zod/v4';

export const localAiProviderSchema = z.enum(['ollama', 'lmstudio']);
export type LocalAiProvider = z.infer<typeof localAiProviderSchema>;

const modelSchema = z.string().trim().min(1).max(256);

export const localAiRequestSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('models'),
    provider: localAiProviderSchema,
  }),
  z.object({
    action: z.literal('chat'),
    provider: localAiProviderSchema,
    model: modelSchema,
    prompt: z.string().trim().min(1).max(16000),
  }),
]);

export type LocalAiRequest = z.infer<typeof localAiRequestSchema>;

export const localAiResponseSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('models'), models: z.array(modelSchema) }),
  z.object({ action: z.literal('chat'), text: z.string() }),
]);

export type LocalAiResponse = z.infer<typeof localAiResponseSchema>;
