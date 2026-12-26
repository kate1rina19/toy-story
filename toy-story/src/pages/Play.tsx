import { Link } from 'react-router-dom';
export default function Play() {
  return <section className="mx-auto max-w-xl space-y-5 px-5 py-12">
    <h1 className="text-3xl font-extrabold">Гра</h1><Link to="/app/setup">Назад</Link>
  </section>;
}
