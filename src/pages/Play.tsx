import { useEffect, useReducer, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ParentLock from '../components/ParentLock';
import StoryStep from '../components/player/StoryStep';
import TaskStep from '../components/player/TaskStep';
import ChoiceStep from '../components/player/ChoiceStep';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { initialPlayerState, playerReducer } from '../lib/playerState';
import { clearPendingSession, readPendingSession, readPlaySettings, readScenario, saveCompletedSession, storePendingSession } from '../lib/playSession';
import type { CompletedSession } from '../lib/playSession';
import { storyNext } from '../lib/schema';
import { useAuth } from '../lib/useAuth';

function ExitDialog({ onClose, onUnlock }: { onClose: () => void; onUnlock: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog ref={dialog} aria-label="Батьківський захист" onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-auto w-[min(90%,24rem)] rounded-3xl bg-white p-6 text-ink shadow-xl backdrop:bg-black/40">
      <ParentLock onUnlock={onUnlock} />
      <button type="button" className="mt-5 w-full min-h-12 font-bold text-ink-soft" onClick={onClose}>Скасувати</button>
    </dialog>
  );
}

export default function Play() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [pending] = useState(readPendingSession);
  const [scenario] = useState(() => pending?.scenario ?? readScenario());
  const [settings] = useState(() => pending?.settings ?? readPlaySettings());
  const [state, dispatch] = useReducer(playerReducer, pending ? 'ending' : scenario?.steps[0].id ?? '', initialPlayerState);
  const [exitOpen, setExitOpen] = useState(false);
  const [bannerClosed, setBannerClosed] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const saved = useRef(false);
  const sessionId = useRef<string | null>(pending?.id ?? null);

  useEffect(() => {
    if (!state.reaction || exitOpen) return;
    const timer = window.setTimeout(() => dispatch({ type: 'finishReaction' }), 2000);
    return () => window.clearTimeout(timer);
  }, [state.reaction, exitOpen]);

  useEffect(() => {
    if (state.current !== 'ending' || !scenario || !settings || loading || !user || saved.current) return;
    saved.current = true;
    sessionId.current ??= crypto.randomUUID();
    const session = { id: sessionId.current, scenario, settings, stepsCount: pending?.stepsCount ?? state.visited.length };
    void saveCompletedSession(user.uid, session).then(() => clearPendingSession(session.id))
      .catch(() => { saved.current = false; setSaveError(true); });
  }, [state.current, state.visited.length, scenario, settings, user, loading, pending, attempt]);

  function signInToSave() {
    if (!scenario || !settings) return;
    try {
      const session: CompletedSession = {
        id: sessionId.current ?? crypto.randomUUID(), scenario, settings, stepsCount: state.visited.length,
      };
      storePendingSession(session);
      navigate('/login?redirect=/app/play');
    } catch {
      setSaveError(true);
    }
  }

  if (!scenario) return <Navigate to="/app/setup" replace />;
  const finished = state.current === 'ending';
  const step = scenario.steps.find((item) => item.id === state.current);
  const count = finished ? scenario.steps.length : state.visited.length;
  const percent = Math.round(count / scenario.steps.length * 100);

  return (
    <main className="mx-auto max-w-xl space-y-5 px-5 py-8 sm:py-12">
      <header className="flex items-start justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{scenario.title}</h1>
        <Button type="button" variant="ghost" onClick={() => setExitOpen(true)}>Вихід</Button>
      </header>
      <div className="space-y-2">
        <p className="font-bold text-ink-soft">{finished ? 'Кінець' : `Крок ${count} із ${scenario.steps.length}`}</p>
        <div role="progressbar" aria-label="Прогрес казки" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
          className="h-3 overflow-hidden rounded-full bg-sky">
          <div className="h-full rounded-full bg-coral-dark transition-[width] motion-reduce:transition-none" style={{ width: percent + '%' }} />
        </div>
      </div>
      <Card>
        <div key={state.current + (state.reaction ? '-reaction' : '')} className="player-step">
          {state.reaction ? (
            <p role="status" className="text-lg leading-relaxed">{state.reaction.text}</p>
          ) : finished ? (
            <section className="space-y-5">
              <h2 className="text-xl font-extrabold">Кінець</h2>
              <p className="text-lg leading-relaxed">{scenario.ending.text}</p>
              {!loading && !user && !bannerClosed && (
                <aside className="space-y-3 rounded-2xl bg-sky p-4">
                  <p>Хочеш зберегти цю казку? Увійди — і вона залишиться в історії.</p>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" onClick={signInToSave}>Увійти</Button>
                    <Button type="button" variant="ghost" onClick={() => setBannerClosed(true)}>Не зараз</Button>
                  </div>
                </aside>
              )}
              {saveError && <p role="alert">Не вдалося зберегти казку. {user && (
                <button type="button" className="font-bold underline" onClick={() => { setSaveError(false); setAttempt((value) => value + 1); }}>Спробувати ще раз</button>
              )}</p>}
              <div className="grid gap-3 sm:grid-cols-2">
                <Link to="/app/setup" className="flex min-h-14 items-center justify-center rounded-full bg-coral px-4 font-bold">🔁 Ще раз</Link>
                <Link to="/app/scan" className="flex min-h-14 items-center justify-center rounded-full bg-sky px-4 font-bold">📸 Нова іграшка</Link>
              </div>
            </section>
          ) : step?.type === 'story' ? (
            <StoryStep text={step.text} audio={step.audio} onNext={() => dispatch({ type: 'advance', next: storyNext(scenario, step.id) })} />
          ) : step?.type === 'task' ? (
            <TaskStep step={step} onResult={(result) => dispatch({ type: 'react', reaction: { text: result.reaction, next: result.next } })} />
          ) : step?.type === 'choice' ? (
            <ChoiceStep step={step} onChoice={(next) => dispatch({ type: 'advance', next })} />
          ) : null}
        </div>
      </Card>
      {exitOpen && <ExitDialog onClose={() => setExitOpen(false)} onUnlock={() => navigate('/app', { replace: true })} />}
    </main>
  );
}
