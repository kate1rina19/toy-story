import { useEffect, useRef, useState } from 'react';
import Button from '../ui/Button';

export default function StoryStep({ text, audio, onNext }: { text: string; audio?: string; onNext: () => void }) {
  const player = useRef<HTMLAudioElement | null>(null);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => {
    if (player.current) {
      player.current.onended = null;
      player.current.onerror = null;
      player.current.pause();
    }
    if (utterance.current && 'speechSynthesis' in window) {
      utterance.current.onend = null;
      utterance.current.onerror = null;
      window.speechSynthesis.cancel();
    }
  }, []);

  function stop() {
    player.current?.pause();
    if (utterance.current && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setPlaying(false);
  }

  function play() {
    if (playing) { stop(); return; }
    setError('');
    const failed = () => {
      setPlaying(false);
      setError('Не вдалося озвучити текст на цьому пристрої.');
    };
    try {
      if (audio) {
        const media = new Audio(audio);
        player.current = media;
        media.onended = () => setPlaying(false);
        media.onerror = failed;
        setPlaying(true);
        void media.play().catch(failed);
      } else if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = 'uk-UA';
        speech.onend = () => setPlaying(false);
        speech.onerror = (event) => {
          if (event.error !== 'canceled' && event.error !== 'interrupted') failed();
          else setPlaying(false);
        };
        utterance.current = speech;
        setPlaying(true);
        window.speechSynthesis.speak(speech);
      } else {
        failed();
      }
    } catch {
      failed();
    }
  }

  return (
    <section className="space-y-5">
      <p className="text-lg leading-relaxed">{text}</p>
      <div className="flex flex-wrap gap-3">
        <Button variant="ghost" type="button" onClick={play}>{playing ? '⏸ Зупинити' : '🔊 Прослухати'}</Button>
        <Button type="button" onClick={onNext}>Далі →</Button>
      </div>
      {error && <p role="status" className="text-ink-soft">{error}</p>}
    </section>
  );
}
