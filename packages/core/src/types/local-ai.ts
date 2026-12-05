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
    sourceIds: z.array(z.string().min(1).max(128)).max(5).optional(),
  }),
]);

export type LocalAiRequest = z.infer<typeof localAiRequestSchema>;

export const localAiSourceSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['page', 'database']),
  truncated: z.boolean(),
  records: z.number().int().nonnegative().optional(),
});
export type LocalAiSource = z.infer<typeof localAiSourceSchema>;

export const localAiResponseSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('models'), models: z.array(modelSchema) }),
  z.object({ action: z.literal('chat'), text: z.string(), sources: z.array(localAiSourceSchema).optional() }),
]);

export type LocalAiResponse = z.infer<typeof localAiResponseSchema>;
