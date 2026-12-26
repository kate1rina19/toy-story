import type { ChoiceStep as Choice } from '../../lib/schema';
import Button from '../ui/Button';
export default function ChoiceStep({ step, onChoice }: { step: Choice; onChoice: (id: string) => void }) {
  return <section className="space-y-4"><p>{step.text}</p><div className="flex flex-wrap gap-2">
    {step.choices.map((choice, index) => <Button key={index} onClick={() => onChoice(choice.next)}>{choice.label}</Button>)}
  </div></section>;
}
