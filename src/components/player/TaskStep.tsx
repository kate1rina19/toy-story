import type { TaskStep as Task } from '../../lib/schema';
import Button from '../ui/Button';

export default function TaskStep({ step, onResult }: { step: Task; onResult: (result: Task['on_success']) => void }) {
  return (
    <section className="space-y-5">
      <h2 className="text-xl font-extrabold">Завдання</h2>
      <p className="text-lg leading-relaxed">{step.instruction}</p>
      {step.hint && (
        <details className="rounded-2xl bg-sky p-4">
          <summary className="cursor-pointer font-bold">Показати підказку</summary>
          <p className="mt-2 text-lg">{step.hint}</p>
        </details>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={() => onResult(step.on_success)}>✅ Готово!</Button>
        <Button type="button" variant="ghost" onClick={() => onResult(step.on_skip)}>Пропустити</Button>
      </div>
    </section>
  );
}
