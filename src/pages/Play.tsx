import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import StoryStep from '../components/player/StoryStep';
import TaskStep from '../components/player/TaskStep';
import ChoiceStep from '../components/player/ChoiceStep';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { ScenarioSchema, storyNext } from '../lib/schema';
import { validateScenario } from '../lib/validator';

function readScenario() {
  try {
    const raw = sessionStorage.getItem('scenario');
    const value: unknown = raw ? JSON.parse(raw) : null;
    const parsed = ScenarioSchema.safeParse(value);
    return parsed.success && validateScenario(parsed.data).ok ? parsed.data : null;
  } catch {
    return null;
  }
}

export default function Play() {
  const [scenario] = useState(readScenario);
  const [current, setCurrent] = useState(() => scenario?.steps[0].id ?? '');
  const [reaction, setReaction] = useState<{ text: string; next: string } | null>(null);

  if (!scenario) return <Navigate to="/app/setup" replace />;
  const step = scenario.steps.find((item) => item.id === current);

  return (
    <main className="mx-auto max-w-xl space-y-6 px-5 py-8 sm:py-12">
      <Link to="/app/setup" className="inline-block font-bold text-ink-soft">← До налаштувань</Link>
      <h1 className="text-3xl font-extrabold">{scenario.title}</h1>
      <Card>
        {reaction ? (
          <section className="space-y-4">
            <p className="text-lg">{reaction.text}</p>
            <Button onClick={() => { setCurrent(reaction.next); setReaction(null); }}>Далі</Button>
          </section>
        ) : current === 'ending' ? (
          <section className="space-y-4">
            <h2 className="font-bold">Кінець</h2>
            <p className="text-lg">{scenario.ending.text}</p>
            <Link to="/app/setup" className="font-bold text-coral-dark">Придумати іншу казку</Link>
          </section>
        ) : step?.type === 'story' ? (
          <StoryStep text={step.text} onNext={() => setCurrent(storyNext(scenario, step.id))} />
        ) : step?.type === 'task' ? (
          <TaskStep step={step} onResult={(result) => setReaction({ text: result.reaction, next: result.next })} />
        ) : step?.type === 'choice' ? (
          <ChoiceStep step={step} onChoice={setCurrent} />
        ) : null}
      </Card>
    </main>
  );
}
