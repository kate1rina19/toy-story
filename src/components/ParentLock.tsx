import { useEffect, useRef, useState } from 'react';

const HOLD_MS = 2000;
const CIRCUMFERENCE = 2 * Math.PI * 42;

export default function ParentLock({ onUnlock }: { onUnlock: () => void }) {
  const frame = useRef<number | null>(null);
  const started = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);

  function reset() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    started.current = null;
    setProgress(0);
  }

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  function start() {
    if (started.current !== null) return;
    started.current = performance.now();
    function tick(now: number) {
      if (started.current === null) return;
      const value = Math.min(1, (now - started.current) / HOLD_MS);
      setProgress(value);
      if (value >= 1) {
        started.current = null;
        frame.current = null;
        onUnlock();
      } else {
        frame.current = requestAnimationFrame(tick);
      }
    }
    frame.current = requestAnimationFrame(tick);
  }

  return (
    <div className="space-y-3 text-center">
      <p className="text-lg font-bold">Для батьків</p>
      <p>Утримуйте кнопку 2 секунди, щоб вийти.</p>
      <button type="button" aria-label="Утримуйте 2 секунди для виходу"
        className="relative mx-auto flex size-24 touch-none select-none items-center justify-center rounded-full bg-sky font-bold focus-visible:outline-2 focus-visible:outline-coral-dark"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          start();
        }}
        onPointerMove={(event) => {
          if (started.current === null) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) reset();
        }}
        onPointerUp={reset} onPointerCancel={reset} onLostPointerCapture={reset}
        onKeyDown={(event) => {
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            if (!event.repeat) start();
          }
        }}
        onKeyUp={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); reset(); } }}
        onBlur={reset}>
        <svg viewBox="0 0 96 96" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full -rotate-90">
          <circle cx="48" cy="48" r="42" fill="none" stroke="var(--sky-deep)" strokeWidth="5" />
          <circle cx="48" cy="48" r="42" fill="none" stroke="var(--coral-dark)" strokeWidth="5" strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE * (1 - progress)} />
        </svg>
        Вихід
      </button>
    </div>
  );
}
