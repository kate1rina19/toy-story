import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { generateScenario } from '../lib/api';
import { createDemoScenario, demoMode } from '../lib/demo';
import { storeScenario } from '../lib/playSession';
import { ages, modes, themes } from '../lib/schema';
import type { ScenarioAge, ScenarioMode, ScenarioTheme } from '../lib/schema';
import { ToySchema } from '../lib/toy';

function readToy() {
  try {
    const raw = sessionStorage.getItem('toy');
    const value: unknown = raw ? JSON.parse(raw) : null;
    const parsed = ToySchema.safeParse(value);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const modeLabels: Record<ScenarioMode, string> = { game: 'Інтерактивна гра', audio: 'Аудіоказка' };
const ageLabels: Record<ScenarioAge, string> = { 3: '3–5', 6: '6–8', 9: '9–12' };

export default function Setup() {
  const navigate = useNavigate();
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const [toy] = useState(readToy);
  const [mode, setMode] = useState<ScenarioMode>('game');
  const [theme, setTheme] = useState<ScenarioTheme>('Космос');
  const [age, setAge] = useState<ScenarioAge>(6);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!toy) return <Navigate to="/app/scan" replace />;

  async function createStory() {
    if (!toy || loading) return;
    const abort = new AbortController();
    controller.current = abort;
    setLoading(true);
    setError('');
    try {
      const scenario = await generateScenario({ toy, mode, theme, age }, abort.signal);
      if (abort.signal.aborted) return;
      storeScenario(scenario, { mode, theme, age });
      navigate('/app/play');
    } catch (cause: unknown) {
      if (abort.signal.aborted) return;
      setError(cause instanceof Error ? cause.message : 'Не вдалося придумати казку. Спробуй ще раз.');
    } finally {
      if (!abort.signal.aborted) setLoading(false);
    }
  }

  function openDemo() {
    if (!toy) return;
    try {
      storeScenario(createDemoScenario(toy, mode), { mode, theme, age }, true);
      navigate('/app/play');
    } catch {
      setError('Не вдалося зберегти тестову казку.');
    }
  }

  return (
    <main className="mx-auto max-w-xl space-y-6 px-5 py-8 sm:py-12">
      <Link to="/app/scan" className="inline-block font-bold text-ink-soft">← Назад</Link>
      <h1 className="text-3xl font-extrabold sm:text-4xl">Налаштуй казку</h1>
      <Card>
        <p className="text-sm font-bold text-ink-soft">Твоя іграшка</p>
        <h2 className="text-2xl font-extrabold">{toy.name}</h2>
        <p className="text-ink-soft">{toy.type}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {toy.traits.map((trait, index) => <span key={index} className="rounded-full bg-sky px-3 py-1 font-bold">{trait}</span>)}
        </div>
      </Card>
      <fieldset disabled={loading} className="space-y-3">
        <legend className="mb-3 text-xl font-extrabold">1. Обери режим</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {modes.map((value) => (
            <label key={value} className="cursor-pointer">
              <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="peer sr-only" />
              <span className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-sky-deep bg-white px-3 font-bold peer-checked:border-coral-dark peer-checked:bg-sky peer-focus-visible:outline-2 peer-focus-visible:outline-coral-dark">
                {modeLabels[value]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset disabled={loading}>
        <legend className="mb-3 text-xl font-extrabold">2. Обери тему</legend>
        <div className="flex flex-wrap gap-2">
          {themes.map((value) => (
            <label key={value} className="cursor-pointer">
              <input type="radio" name="theme" value={value} checked={theme === value} onChange={() => setTheme(value)} className="peer sr-only" />
              <span className="inline-flex min-h-11 items-center rounded-full border-2 border-sky-deep bg-white px-4 font-bold peer-checked:border-coral-dark peer-checked:bg-sky peer-focus-visible:outline-2 peer-focus-visible:outline-coral-dark">{value}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset disabled={loading}>
        <legend className="mb-3 text-xl font-extrabold">3. Вік дитини</legend>
        <div className="flex overflow-hidden rounded-2xl border-2 border-sky-deep bg-white">
          {ages.map((value) => (
            <label key={value} className="flex-1 cursor-pointer">
              <input type="radio" name="age" value={value} checked={age === value} onChange={() => setAge(value)} className="peer sr-only" />
              <span className="flex min-h-14 items-center justify-center font-bold peer-checked:bg-sky peer-checked:text-coral-dark peer-focus-visible:outline-2 peer-focus-visible:outline-coral-dark">{ageLabels[value]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {error && <p role="alert" className="font-bold text-coral-dark">{error}</p>}
      {loading && <p role="status" className="text-center font-bold">Придумуємо казку...</p>}
      <Button type="button" className="w-full" disabled={loading} onClick={() => void createStory()}>✨ Придумати!</Button>
      {demoMode && <Button type="button" variant="ghost" className="w-full" disabled={loading} onClick={openDemo}>Відкрити тестову казку</Button>}
    </main>
  );
}
