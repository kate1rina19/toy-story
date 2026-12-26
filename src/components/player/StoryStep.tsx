import Button from '../ui/Button';
export default function StoryStep({ text, onNext }: { text: string; onNext: () => void }) {
  return <section className="space-y-4"><p>{text}</p><Button onClick={onNext}>Далі</Button></section>;
}
