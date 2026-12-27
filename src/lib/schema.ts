import { z } from 'zod';
import { ToySchema } from './toy';

const id = z.string().min(1).max(60).regex(/^[a-zA-Z0-9_-]+$/);
const text = z.string().trim().min(1).max(2500);
const branch = z.object({ next: id, reaction: text });

export const StoryStepSchema = z.object({
  id, type: z.literal('story'), text, audio: z.string().min(1).optional(),
});
export const TaskStepSchema = z.object({
  id, type: z.literal('task'), instruction: text, hint: text.nullable().optional(),
  on_success: branch, on_skip: branch,
});
export const ChoiceStepSchema = z.object({
  id, type: z.literal('choice'), question: text,
  options: z.array(z.object({ label: z.string().trim().min(1).max(160), next: id })).min(2).max(4),
});

export const ScenarioSchema = z.object({
  title: z.string().trim().min(1).max(160),
  toy: z.string().trim().min(1).max(80),
  steps: z.array(z.discriminatedUnion('type', [StoryStepSchema, TaskStepSchema, ChoiceStepSchema])).min(1).max(30),
  ending: z.object({ text }),
});

export const modes = ['game', 'audio'] as const;
export const themes = ['Космос', 'Пірати', 'Ліс', 'Добрий ранок', 'Тиха година'] as const;
export const ages = [3, 6, 9] as const;
export const ScenarioRequestSchema = z.object({
  toy: ToySchema,
  mode: z.enum(modes),
  theme: z.enum(themes),
  age: z.union([z.literal(3), z.literal(6), z.literal(9)]),
});

export type StoryStep = z.infer<typeof StoryStepSchema>;
export type TaskStep = z.infer<typeof TaskStepSchema>;
export type ChoiceStep = z.infer<typeof ChoiceStepSchema>;
export type Scenario = z.infer<typeof ScenarioSchema>;
export type ScenarioStep = Scenario['steps'][number];
export type ScenarioRequest = z.infer<typeof ScenarioRequestSchema>;
export type ScenarioMode = ScenarioRequest['mode'];
export type ScenarioTheme = ScenarioRequest['theme'];
export type ScenarioAge = ScenarioRequest['age'];

// Оповідні кроки йдуть за порядком. "ending" позначає фінал.
export function storyNext(scenario: Scenario, stepId: string): string {
  const index = scenario.steps.findIndex((step) => step.id === stepId);
  return scenario.steps[index + 1]?.id ?? 'ending';
}
