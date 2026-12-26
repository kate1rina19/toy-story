import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import { useAuth } from '../lib/useAuth';
export default function Account() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(false);
  return <section className="mx-auto max-w-xl space-y-5 px-5 py-12">
    <h1 className="text-3xl font-extrabold">Мій кабінет</h1>
    <Button onClick={() => void signOut().then(() => navigate('/')).catch(() => setError(true))}>Вийти</Button>
    {error && <p role="alert">Не вдалося вийти.</p>}
    <Link className="block" to="/">Назад</Link>
  </section>;
}
