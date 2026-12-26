import { useState } from 'react';
import type { ReactNode } from 'react';
import Button from './ui/Button';

export default function ParentLock({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(false);
  if (unlocked) return <>{children}</>;
  return <form onSubmit={(event) => {
    event.preventDefault();
    if (answer.trim() === '12') setUnlocked(true);
    else setError(true);
  }} className="space-y-3">
    <p>Для батьків: скільки буде 7 + 5?</p>
    <input aria-label="Відповідь" value={answer} onChange={(event) => setAnswer(event.target.value)} className="rounded-xl border p-3" />
    {error && <p role="alert">Спробуйте ще раз.</p>}
    <Button type="submit">Продовжити</Button>
  </form>;
}
