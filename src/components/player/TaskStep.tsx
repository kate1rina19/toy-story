import type { TaskStep as Task } from '../../lib/schema';
import Button from '../ui/Button';

export default function TaskStep({ step, onResult }: { step: Task; onResult: (result: Task['on_success']) => void }) {
  return (
    <section className="space-y-4">
      <h2 className="font-bold">Завдання</h2>
      <p className="text-lg">{step.instruction}</p>
      {step.hint && <p className="text-ink-soft">Підказка — {step.hint}</p>}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => onResult(step.on_success)}>Виконано</Button>
        <Button variant="ghost" onClick={() => onResult(step.on_skip)}>Пропустити</Button>
      </div>
    </section>
  );
}
