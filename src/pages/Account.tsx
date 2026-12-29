import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, getDocs, limit, orderBy, query, Timestamp } from 'firebase/firestore';
import Button from '../components/ui/Button';
import { db } from '../lib/firebase';
import { ScenarioSchema } from '../lib/schema';
import type { Scenario } from '../lib/schema';
import { useAuth } from '../lib/useAuth';

type HistoryItem = { id: string; title: string; date: string; scenario: Scenario | null };

export default function Account() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setItems([]);
    setError('');
    if (!user) return;
    let active = true;
    setHistoryLoading(true);
    const sessions = query(collection(db, 'users', user.uid, 'sessions'), orderBy('playedAt', 'desc'), limit(50));
    void getDocs(sessions).then((snapshot) => {
      if (!active) return;
      setItems(snapshot.docs.map((entry) => {
        const data = entry.data();
        const scenario = ScenarioSchema.safeParse(data.scenario);
        return {
          id: entry.id,
          title: typeof data.scenarioTitle === 'string' ? data.scenarioTitle : 'Казка',
          date: data.playedAt instanceof Timestamp ? data.playedAt.toDate().toLocaleDateString('uk-UA') : '',
          scenario: scenario.success ? scenario.data : null,
        };
      }));
    }).catch(() => { if (active) setError('Не вдалося завантажити історію.'); })
      .finally(() => { if (active) setHistoryLoading(false); });
    return () => { active = false; };
  }, [user]);

  if (loading) return <p className="p-6" role="status">Завантаження…</p>;
  if (!user) return (
    <section className="mx-auto max-w-xl space-y-5 px-5 py-12">
      <h1 className="text-3xl font-extrabold">Увійди, щоб бачити історію своїх казок</h1>
      <Link className="inline-flex min-h-12 items-center rounded-full bg-coral px-6 font-bold" to="/login?redirect=/account">Увійти</Link>
      <Link className="block font-bold" to="/app/scan">Почати казку</Link>
    </section>
  );

  return <section className="mx-auto max-w-xl space-y-5 px-5 py-12">
    <h1 className="text-3xl font-extrabold">Мій кабінет</h1>
    <p>{user.email}</p>
    <Button onClick={() => void signOut().then(() => navigate('/')).catch(() => setError('Не вдалося вийти.'))}>Вийти</Button>
    <h2 className="text-xl font-extrabold">Історія казок</h2>
    {historyLoading ? <p role="status">Завантаження історії…</p> : items.length ? (
      <ul className="space-y-3">
        {items.map((item) => <li key={item.id} className="rounded-2xl bg-white p-4">
          <details>
            <summary className="cursor-pointer font-bold">{item.title}{item.date && ` · ${item.date}`}</summary>
            {item.scenario && <div className="mt-3 space-y-2">
              {item.scenario.steps.map((step) => <p key={step.id}>{step.type === 'story' ? step.text : step.type === 'task' ? step.instruction : step.question}</p>)}
              <p>{item.scenario.ending.text}</p>
            </div>}
          </details>
        </li>)}
      </ul>
    ) : !error && <p>Тут з’являться збережені казки.</p>}
    {error && <p role="alert">{error}</p>}
    <Link className="block font-bold" to="/app/scan">Почати казку</Link>
    <Link className="block" to="/">На головну</Link>
  </section>;
}
