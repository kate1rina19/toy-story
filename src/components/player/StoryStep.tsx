import { useEffect, useRef, useState } from 'react';
import { tts } from '../../lib/api';
import Button from '../ui/Button';

type PlaybackState = 'idle' | 'loading' | 'playing';

// Довгі кроки озвучуємо частинами без втрати тексту.
function splitText(text: string): string[] {
  const parts: string[] = [];
  let remaining = text.trim();
  while (remaining.length > 499) {
    let end = remaining.lastIndexOf(' ', 499);
    if (end < 1) end = 499;
    if (/[\uD800-\uDBFF]/.test(remaining[end - 1])) end--;
    parts.push(remaining.slice(0, end).trim());
    remaining = remaining.slice(end).trimStart();
  }
  if (remaining) parts.push(remaining);
  return parts;
}

export default function StoryStep({ text, audio, onNext }: { text: string; audio?: string; onNext: () => void }) {
  const player = useRef<HTMLAudioElement | null>(null);
  const urls = useRef<string[]>([]);
  const pending = useRef<AbortController | null>(null);
  const index = useRef(0);
  const [state, setState] = useState<PlaybackState>('idle');
  const [error, setError] = useState('');

  useEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
    const media = player.current;
    if (media) {
      media.onended = null;
      media.onerror = null;
      media.pause();
      media.removeAttribute('src');
    }
    player.current = null;
    urls.current.forEach((url) => URL.revokeObjectURL(url));
    urls.current = [];
  }, [text, audio]);

  function stop() {
    pending.current?.abort();
    pending.current = null;
    if (player.current) {
      player.current.onended = null;
      player.current.pause();
      player.current.currentTime = 0;
    }
    index.current = 0;
    setState('idle');
  }

  function failed() {
    setState('idle');
    setError('Не вдалося відтворити звук. Натисни «Прослухати» ще раз.');
  }

  function playPart(media: HTMLAudioElement, url: string) {
    media.src = url;
    void media.play().catch(failed);
  }

  async function play() {
    if (state !== 'idle') { stop(); return; }
    setError('');
    const media = player.current ?? new Audio();
    player.current = media;
    media.onerror = failed;
    if (audio) {
      media.onended = () => setState('idle');
      setState('playing');
      playPart(media, audio);
      return;
    }
    if (!urls.current.length) {
      const controller = new AbortController();
      pending.current = controller;
      setState('loading');
      const prepared: string[] = [];
      try {
        for (const part of splitText(text)) {
          const blob = await tts(part, controller.signal);
          if (controller.signal.aborted) return;
          prepared.push(URL.createObjectURL(blob));
        }
        if (controller.signal.aborted) return;
        urls.current = prepared.splice(0);
      } catch (cause: unknown) {
        if (!controller.signal.aborted) {
          setState('idle');
          setError(cause instanceof Error ? cause.message : 'Не вдалося озвучити казку.');
        }
        return;
      } finally {
        prepared.forEach((url) => URL.revokeObjectURL(url));
        if (pending.current === controller) pending.current = null;
      }
    }
    if (!urls.current.length) { setState('idle'); return; }
    index.current = 0;
    media.onended = () => {
      const next = ++index.current;
      if (next < urls.current.length) playPart(media, urls.current[next]);
      else { index.current = 0; setState('idle'); }
    };
    setState('playing');
    playPart(media, urls.current[0]);
  }

  return (
    <section className="space-y-5">
      <p className="text-lg leading-relaxed">{text}</p>
      <div className="flex flex-wrap gap-3">
        <Button variant="ghost" type="button" onClick={() => void play()}>
          {state === 'loading' ? '⏳ Скасувати завантаження' : state === 'playing' ? '⏹ Зупинити' : '🔊 Прослухати'}
        </Button>
        <Button type="button" onClick={onNext}>Далі →</Button>
      </div>
      {!audio && <p className="text-sm text-ink-soft">Голос створено за допомогою ШІ.</p>}
      {error && <p role="status" className="text-ink-soft">{error}</p>}
    </section>
  );
}
