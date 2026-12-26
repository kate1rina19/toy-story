import { z } from 'zod';

export const ToySchema = z.object({
  name: z.string().trim().min(1).max(80),
  type: z.string().trim().min(1).max(120),
  color: z.string().trim().min(1).max(80),
  traits: z.array(z.string().trim().min(1).max(80)).min(2).max(4),
  confidence: z.number().min(0).max(1),
});

export type Toy = z.infer<typeof ToySchema>;

export const RecognitionSchema = z.union([
  ToySchema,
  z.object({ error: z.literal('not_a_toy') }),
]);
