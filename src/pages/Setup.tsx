import { Link } from 'react-router-dom';
export default function Setup() {
  return <section className="mx-auto max-w-xl space-y-5 px-5 py-12">
    <h1 className="text-3xl font-extrabold">Налаштуй казку</h1><Link to="/app/scan">Назад</Link>
  </section>;
}
