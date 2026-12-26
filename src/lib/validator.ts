import { ScenarioSchema } from './schema';
import type { ScenarioStep } from './schema';

function targets(step: ScenarioStep): string[] {
  return step.type === 'choice' ? step.choices.map((choice) => choice.next) : step.next ? [step.next] : [];
}

export function validateScenario(json: unknown): { ok: boolean; errors: string[] } {
  const parsed = ScenarioSchema.safeParse(json);
  if (!parsed.success) return { ok: false, errors: ['Сценарій не відповідає потрібній структурі.'] };
  const { steps, start, title } = parsed.data;
  const errors: string[] = [];
  const byId = new Map(steps.map((step) => [step.id, step]));
  if (byId.size !== steps.length) errors.push('Ідентифікатори кроків мають бути унікальними.');
  if (!byId.has(start)) errors.push('Початковий крок не знайдено.');
  const unsafe = /(?:насильств|вбивств|самогубств|порнограф|жорстокіст)/iu;
  if (unsafe.test([title, ...steps.flatMap((step) => [step.text, ...(step.type === 'choice' ? step.choices.map((choice) => choice.label) : [])])].join(' '))) {
    errors.push('Сценарій містить слова, неприйнятні для дитячого контенту.');
  }
  for (const step of steps) {
    for (const id of targets(step)) if (!byId.has(id)) errors.push('Не знайдено крок: ' + id);
  }
  const seen = new Set<string>();
  const pending = [start];
  while (pending.length) {
    const id = pending.pop();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const step = byId.get(id);
    if (step) pending.push(...targets(step));
  }
  if (steps.some((step) => !seen.has(step.id))) errors.push('Є недоступні кроки.');
  return { ok: errors.length === 0, errors };
}
