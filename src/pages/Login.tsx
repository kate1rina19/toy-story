import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import { useAuth } from '../lib/useAuth';

export default function Login() {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const [params] = useSearchParams();
  const register = params.get('mode') === 'register';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const state: unknown = location.state;
  const from = typeof state === 'object' && state !== null && 'from' in state && typeof state.from === 'string'
    && ['/app', '/app/scan', '/app/setup', '/app/play', '/account'].includes(state.from) ? state.from : '/app/scan';
  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try { await action(); navigate(from, { replace: true }); }
    catch { setError('Не вдалося увійти. Перевірте дані та налаштування Firebase.'); }
    finally { setBusy(false); }
  }
  return <section className="mx-auto max-w-md space-y-4 px-5 py-12">
    <h1 className="text-3xl font-extrabold">{register ? 'Реєстрація' : 'Вхід'}</h1>
    <form className="space-y-3" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const email = String(data.get('email') ?? '');
      const password = String(data.get('password') ?? '');
      void run(() => register ? signUp(email, password) : signIn(email, password));
    }}>
      <input className="w-full rounded-xl border bg-white p-3" name="email" type="email" autoComplete="email" placeholder="Електронна пошта" required />
      <input className="w-full rounded-xl border bg-white p-3" name="password" type="password" minLength={6} autoComplete={register ? 'new-password' : 'current-password'} placeholder="Пароль" required />
      <Button type="submit" disabled={busy}>{register ? 'Зареєструватися' : 'Увійти'}</Button>
    </form>
    <Button variant="ghost" disabled={busy} onClick={() => void run(signInWithGoogle)}>Увійти через Google</Button>
    <p><Link className="text-coral-dark underline" to={register ? '/login' : '/login?mode=register'}>{register ? 'Увійти' : 'Зареєструватися'}</Link></p>
    {error && <p role="alert">{error}</p>}
    <Link to="/">Назад</Link>
  </section>;
}
