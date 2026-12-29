import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <div className="container space-y-3">
        <nav aria-label="Навігація внизу сторінки" className="flex flex-wrap justify-center gap-5 font-bold">
          <Link className="rounded underline hover:text-coral-dark" to="/app/scan">Застосунок</Link>
          <Link className="rounded underline hover:text-coral-dark" to="/login">Увійти</Link>
        </nav>
        <p>Зроблено з любов'ю для дітей та батьків 🧸</p>
      </div>
    </footer>
  );
}
