import type { z } from 'zod';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { ScenarioRequestSchema, ScenarioSchema } from './schema';
import type { Scenario } from './schema';
import { validateScenario } from './validator';

const SettingsSchema = ScenarioRequestSchema.pick({ mode: true, theme: true, age: true });
export type PlaySettings = z.infer<typeof SettingsSchema>;

function readStored(key: string): unknown {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) as unknown : null;
  } catch {
    return null;
  }
}

export function readScenario(): Scenario | null {
  const parsed = ScenarioSchema.safeParse(readStored('scenario'));
  return parsed.success && validateScenario(parsed.data).ok ? parsed.data : null;
}

export function readPlaySettings(): PlaySettings | null {
  const parsed = SettingsSchema.safeParse(readStored('scenarioSettings'));
  return parsed.success ? parsed.data : null;
}

export function isDemoScenario(): boolean {
  return readStored('scenarioDemo') === true;
}

export function storeScenario(scenario: Scenario, settings: PlaySettings, demo = false) {
  sessionStorage.setItem('scenarioDemo', JSON.stringify(demo));
  sessionStorage.setItem('scenarioSettings', JSON.stringify(settings));
  sessionStorage.setItem('scenario', JSON.stringify(scenario));
}

export async function saveCompletedSession(uid: string, scenario: Scenario, settings: PlaySettings, stepsCount: number) {
  await addDoc(collection(db, 'users', uid, 'sessions'), {
    toy: scenario.toy,
    mode: settings.mode,
    theme: settings.theme,
    age: settings.age,
    scenarioTitle: scenario.title,
    playedAt: serverTimestamp(),
    stepsCount,
  });
}
