import { Link } from 'react-router-dom';
export default function Scan() {
  return <section className="mx-auto max-w-xl space-y-5 px-5 py-12">
    <h1 className="text-3xl font-extrabold">Сфотографуй іграшку</h1>
    <p>Тут з’явиться сканер іграшки.</p>
    <Link to="/">Назад</Link>
  </section>;
}
