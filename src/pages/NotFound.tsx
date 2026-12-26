import { Link } from 'react-router-dom';
export default function NotFound() {
  return <section className="mx-auto max-w-xl space-y-5 px-5 py-12 text-center">
    <p className="font-bold">404</p><h1 className="text-3xl font-extrabold">Ой, такої сторінки немає. Повернімося на головну</h1>
    <Link to="/">На головну</Link>
  </section>;
}
