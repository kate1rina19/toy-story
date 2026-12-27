import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import { recognize } from '../lib/api';
import { prepareToyImage } from '../lib/toyImage';
import { demoMode, demoToy } from '../lib/demo';

export default function Scan() {
  const navigate = useNavigate();
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [preparing, setPreparing] = useState(false);
  const [loading, setLoading] = useState(false);
  const busy = preparing || loading;

  async function selectPhoto(file: File | undefined) {
    if (!file) return;
    setError('');
    setImage(null);
    setPreparing(true);
    try {
      setImage(await prepareToyImage(file));
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Не вдалося прочитати фото.');
    } finally {
      setPreparing(false);
    }
  }

  async function continueToSetup() {
    if (!image || busy) return;
    setError('');
    setLoading(true);
    try {
      const result = await recognize(image);
      if ('error' in result) {
        setError('На фото не схоже на іграшку. Спробуй інше фото.');
        return;
      }
      sessionStorage.setItem('toy', JSON.stringify(result));
      navigate('/app/setup');
    } catch {
      setError('Не вдалося розгледіти іграшку. Спробуй ще раз.');
    } finally {
      setLoading(false);
    }
  }

  function useDemoToy() {
    try {
      sessionStorage.setItem('toy', JSON.stringify(demoToy));
      navigate('/app/setup');
    } catch {
      setError('Не вдалося зберегти тестову іграшку.');
    }
  }

  return (
    <main className="mx-auto max-w-xl space-y-5 px-5 py-8 sm:py-12">
      <Link to="/" className="inline-block font-bold text-ink-soft">← На головну</Link>
      <header className="space-y-2 text-center">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Сфотографуй іграшку</h1>
        <p className="text-ink-soft">Добре видно, на світлі, без розмиття</p>
      </header>
      <div className="mx-auto flex aspect-square w-full max-w-sm items-center justify-center overflow-hidden rounded-3xl border-2 border-sky-deep bg-white">
        {image
          ? <img src={image} alt="Вибране фото іграшки" className="h-full w-full object-cover" />
          : <span className="text-center text-ink-soft"><span aria-hidden="true" className="block text-6xl">🧸</span>Тут буде фото іграшки</span>}
      </div>
      <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" disabled={busy}
        onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; void selectPhoto(file); }} />
      <input ref={gallery} type="file" accept="image/*" className="hidden" disabled={busy}
        onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ''; void selectPhoto(file); }} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Button type="button" variant="ghost" disabled={busy} onClick={() => camera.current?.click()}>📸 Зробити фото</Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => gallery.current?.click()}>🖼️ Вибрати з галереї</Button>
      </div>
      {error && <p role="alert" className="font-bold text-coral-dark">{error}</p>}
      {loading && <p role="status" className="flex items-center justify-center gap-3 font-bold">
        <span aria-hidden="true" className="motion-safe:animate-spin">🧸</span> Ведмедик прокидається...
      </p>}
      {preparing && <p role="status" className="text-center">Готуємо фото…</p>}
      <Button type="button" className="w-full" disabled={!image || busy} onClick={() => void continueToSetup()}>
        Продовжити
      </Button>
      {demoMode && <Button type="button" variant="ghost" className="w-full" disabled={busy} onClick={useDemoToy}>Тестова іграшка</Button>}
    </main>
  );
}
