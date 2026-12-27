import type { Scenario, ScenarioMode } from './schema';
import type { Toy } from './toy';

export const demoMode = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true';

export const demoToy: Toy = {
  name: 'Ведмедик', type: 'плюшевий ведмідь', color: 'коричневий',
  traits: ['добрий', 'сміливий'], confidence: 1,
};

export function createDemoScenario(toy: Toy, mode: ScenarioMode): Scenario {
  if (mode === 'audio') {
    return {
      title: 'Маленька подорож', toy: toy.name,
      steps: [{ id: 'start', type: 'story', text: `${toy.name} знайшов маленьку зірку біля вікна.` }],
      ending: { text: 'Зірка повернулася на небо й тихо засяяла.' },
    };
  }
  return {
    title: 'Маленька подорож', toy: toy.name,
    steps: [
      { id: 'start', type: 'story', text: `${toy.name} знайшов маленьку зірку біля вікна.` },
      { id: 'task', type: 'task', instruction: 'Помахай зірці рукою.', hint: 'Підніми долоньку.',
        on_success: { next: 'choice', reaction: 'Зірка весело заблимала!' },
        on_skip: { next: 'choice', reaction: 'Зірка тихенько сяє.' } },
      { id: 'choice', type: 'choice', question: 'Куди вирушимо?',
        options: [{ label: 'До лісу', next: 'forest' }, { label: 'Додому', next: 'ending' }] },
      { id: 'forest', type: 'story', text: 'У лісі друзі почули спів пташок.' },
    ],
    ending: { text: 'Друзі повернулися додому й запам’ятали цю пригоду.' },
  };
}
