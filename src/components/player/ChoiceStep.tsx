import type { ChoiceStep as Choice } from '../../lib/schema';
import Button from '../ui/Button';

export default function ChoiceStep({ step, onChoice }: { step: Choice; onChoice: (id: string) => void }) {
  return (
    <section className="space-y-4">
      <p className="text-lg">{step.question}</p>
      <div className="flex flex-wrap gap-2">
        {step.options.map((option) => <Button key={option.label} onClick={() => onChoice(option.next)}>{option.label}</Button>)}
      </div>
    </section>
  );
}
