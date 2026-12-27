import { ScenarioSchema, storyNext } from './schema';
import type { Scenario, ScenarioStep } from './schema';

function targets(scenario: Scenario, step: ScenarioStep): string[] {
  switch (step.type) {
    case 'story': return [storyNext(scenario, step.id)];
    case 'task': return [step.on_success.next, step.on_skip.next];
    case 'choice': return step.options.map((option) => option.next);
  }
}

function stepText(step: ScenarioStep): string[] {
  switch (step.type) {
    case 'story': return [step.text];
    case 'task': return [step.instruction, step.hint ?? '', step.on_success.reaction, step.on_skip.reaction];
    case 'choice': return [step.question, ...step.options.map((option) => option.label)];
  }
}

export function validateScenario(json: unknown): { ok: boolean; errors: string[] } {
  const parsed = ScenarioSchema.safeParse(json);
  if (!parsed.success) return { ok: false, errors: ['Казка не відповідає потрібній структурі.'] };

  const scenario = parsed.data;
  const { steps, title, toy, ending } = scenario;
  const errors: string[] = [];
  const byId = new Map(steps.map((step) => [step.id, step]));
  if (byId.size !== steps.length || byId.has('ending')) {
    errors.push('Ідентифікатори мають бути унікальними. "ending" зарезервовано для фіналу.');
  }

  const unsafe = /насильств|збро|смерт|вбивств|самогубств|порнограф|жорстокіст/iu;
  if (unsafe.test([title, toy, ending.text, ...steps.flatMap(stepText)].join(' '))) {
    errors.push('Казка містить слова, неприйнятні для дитячого контенту.');
  }

  for (const step of steps) {
    for (const next of targets(scenario, step)) {
      if (next !== 'ending' && !byId.has(next)) errors.push('Не знайдено крок: ' + next);
    }
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();
  function hasCycle(id: string): boolean {
    if (id === 'ending' || visited.has(id)) return false;
    if (visiting.has(id)) return true;
    const step = byId.get(id);
    if (!step) return false;
    visiting.add(id);
    for (const next of targets(scenario, step)) if (hasCycle(next)) return true;
    visiting.delete(id);
    visited.add(id);
    return false;
  }
  if (steps.some((step) => hasCycle(step.id))) errors.push('Казка містить цикл.');

  const reachable = new Set<string>();
  const pending = [steps[0].id];
  while (pending.length) {
    const id = pending.pop();
    if (!id || reachable.has(id)) continue;
    reachable.add(id);
    const step = byId.get(id);
    if (step) pending.push(...targets(scenario, step));
  }
  if (!reachable.has('ending')) errors.push('Фінал казки недосяжний.');
  if (steps.some((step) => !reachable.has(step.id))) errors.push('Є недоступні кроки.');
  return { ok: errors.length === 0, errors };
}
