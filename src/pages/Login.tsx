import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import { useAuth } from '../lib/useAuth';

export default function Login() {
  const { user, loading, signIn, signUp, signInWithGoogle } = useAuth();
  const [params] = useSearchParams();
  const register = params.get('mode') === 'register';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const redirect = params.get('redirect');
  const from = redirect && ['/app', '/app/scan', '/app/setup', '/app/play', '/account'].includes(redirect) ? redirect : '/app/scan';
  const alternate = new URLSearchParams(params);
  if (register) alternate.delete('mode');
  else alternate.set('mode', 'register');
  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try { await action(); navigate(from, { replace: true }); }
    catch {
      setError('Не вдалося увійти. Перевірте дані та налаштування Firebase.');
      setBusy(false);
    }
  }
  if (loading) return <p className="p-6" role="status">Завантаження…</p>;
  if (user && !busy) return <Navigate to="/app/scan" replace />;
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
    <p><Link className="text-coral-dark underline" to={'/login' + (alternate.size ? '?' + alternate.toString() : '')}>{register ? 'Увійти' : 'Зареєструватися'}</Link></p>
    {error && <p role="alert">{error}</p>}
    <Link to="/">Назад</Link>
  </section>;
}
