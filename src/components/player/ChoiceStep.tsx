import type { ChoiceStep as Choice } from '../../lib/schema';
import Button from '../ui/Button';

export default function ChoiceStep({ step, onChoice }: { step: Choice; onChoice: (id: string) => void }) {
  return (
    <section className="space-y-5">
      <p className="text-lg leading-relaxed">{step.question}</p>
      <div className="grid gap-3">
        {step.options.map((option, index) => (
          <Button key={index} type="button" variant="ghost" className="w-full text-lg" onClick={() => onChoice(option.next)}>
            {option.label}
          </Button>
        ))}
      </div>
    </section>
  );
}
