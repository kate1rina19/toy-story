import Button from '../ui/Button';
export default function TaskStep({ text, onNext }: { text: string; onNext: () => void }) {
  return <section className="space-y-4"><h2 className="font-bold">Завдання</h2><p>{text}</p><Button onClick={onNext}>Виконано</Button></section>;
}
