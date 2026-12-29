import { Link } from 'react-router-dom';
import { useAuth } from '../../lib/useAuth';

export default function Header() {
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-white/60 bg-white/75 backdrop-blur-md">
      <nav aria-label="Головна навігація" className="container flex min-h-16 items-center justify-between gap-4">
        <Link to="/" className="rounded-lg text-xl font-extrabold text-ink focus-visible:outline-2 focus-visible:outline-coral-dark">🧸 Казки</Link>
        {!loading && (
          <Link to={user ? '/account' : '/login'} className="rounded-lg px-3 py-2 font-bold text-ink hover:text-coral-dark focus-visible:outline-2 focus-visible:outline-coral-dark">
            {user ? 'Мій кабінет' : 'Увійти'}
          </Link>
        )}
      </nav>
    </header>
  );
}
