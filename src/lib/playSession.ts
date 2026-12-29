import { z } from 'zod';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { ScenarioRequestSchema, ScenarioSchema } from './schema';
import type { Scenario } from './schema';
import { validateScenario } from './validator';

const SettingsSchema = ScenarioRequestSchema.pick({ mode: true, theme: true, age: true });
export type PlaySettings = z.infer<typeof SettingsSchema>;
const CompletedSchema = z.object({
  id: z.string().uuid(), scenario: ScenarioSchema, settings: SettingsSchema, stepsCount: z.number().int().positive(),
});
export type CompletedSession = z.infer<typeof CompletedSchema>;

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
  sessionStorage.removeItem('pendingSession');
  sessionStorage.setItem('scenarioDemo', JSON.stringify(demo));
  sessionStorage.setItem('scenarioSettings', JSON.stringify(settings));
  sessionStorage.setItem('scenario', JSON.stringify(scenario));
}

export function readPendingSession(): CompletedSession | null {
  const parsed = CompletedSchema.safeParse(readStored('pendingSession'));
  return parsed.success && validateScenario(parsed.data.scenario).ok ? parsed.data : null;
}

export function storePendingSession(session: CompletedSession) {
  sessionStorage.setItem('pendingSession', JSON.stringify(session));
}

export function clearPendingSession(id: string) {
  if (readPendingSession()?.id === id) sessionStorage.removeItem('pendingSession');
}

export async function saveCompletedSession(uid: string, session: CompletedSession) {
  const { id, scenario, settings, stepsCount } = session;
  await setDoc(doc(db, 'users', uid, 'sessions', id), {
    toy: scenario.toy,
    mode: settings.mode,
    theme: settings.theme,
    age: settings.age,
    scenarioTitle: scenario.title,
    scenario,
    playedAt: serverTimestamp(),
    stepsCount,
  });
}
