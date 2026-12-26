import { z } from 'zod';

const baseStep = { id: z.string().min(1) };
export const StoryStepSchema = z.object({
  ...baseStep, type: z.literal('story'), text: z.string().min(1), next: z.string().optional(),
});
export const TaskStepSchema = z.object({
  ...baseStep, type: z.literal('task'), text: z.string().min(1), next: z.string().optional(),
});
export const ChoiceStepSchema = z.object({
  ...baseStep, type: z.literal('choice'), text: z.string().min(1),
  choices: z.array(z.object({ label: z.string().min(1), next: z.string().min(1) })).min(1),
});
export const ScenarioSchema = z.object({
  title: z.string().min(1),
  start: z.string().min(1),
  steps: z.array(z.discriminatedUnion('type', [StoryStepSchema, TaskStepSchema, ChoiceStepSchema])).min(1),
});
export type StoryStep = z.infer<typeof StoryStepSchema>;
export type TaskStep = z.infer<typeof TaskStepSchema>;
export type ChoiceStep = z.infer<typeof ChoiceStepSchema>;
export type Scenario = z.infer<typeof ScenarioSchema>;
export type ScenarioStep = Scenario['steps'][number];
