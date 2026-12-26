import { useState } from 'react';
import type { FormEvent } from 'react';

async function postWaitlist(email: string): Promise<void> {
  // Заглушка для POST /api/waitlist.
  console.log('POST /api/waitlist', { email });
}

export default function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus('err');
      setMessage('Введи коректну електронну пошту 🙏');
      event.currentTarget.querySelector('input')?.focus();
      return;
    }

    setStatus('sending');
    setMessage('');
    try {
      await postWaitlist(value);
      setStatus('ok');
      setMessage('Дякуємо! Ми напишемо, щойно все буде готово 🧸');
      setEmail('');
    } catch {
      setStatus('err');
      setMessage('Щось пішло не так. Спробуй ще раз.');
    }
  }

  return (
    <section className="section" id="waitlist">
      <div className="container">
        <div className="waitlist reveal">
          <h2 className="section__title" style={{ marginBottom: 8 }}>Запишися на ранній доступ</h2>
          <p style={{ color: 'var(--ink-soft)', fontSize: 16 }}>Ми напишемо, щойно все буде готово. Без спаму.</p>
          <form onSubmit={submit} noValidate>
            <input type="email" name="email" placeholder="Твоя електронна пошта" autoComplete="email"
              required aria-label="Електронна пошта" value={email} onChange={(event) => setEmail(event.target.value)} />
            <button type="submit" className="btn" disabled={status === 'sending'}>
              {status === 'sending' ? 'Надсилаємо...' : 'Записатися'}
            </button>
          </form>
          <p role="status" aria-live="polite" className={`form-msg${status === 'ok' || status === 'err' ? ` form-msg--${status}` : ''}`}>{message}</p>
        </div>
      </div>
    </section>
  );
}
