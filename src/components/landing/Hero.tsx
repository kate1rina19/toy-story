import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <header className="hero">
      <div className="container">
        <span className="hero__badge">🧸 Скоро — ранній доступ</span>

        <h1>Перетвори улюблену іграшку<br />на <span>героя казки</span></h1>

        <p className="hero__sub">
          Сфотографуй ведмедика, робота чи ляльку — і отримай інтерактивну гру
          або аудіоказку, де герой — твоя дитина та її іграшка.
        </p>

        <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link to="/app/scan" className="btn">Почати зараз</Link>
          <a href="#waitlist" className="btn btn--ghost" onClick={(event) => {
            event.preventDefault();
            document.getElementById('waitlist')?.scrollIntoView();
          }}>Спробувати безкоштовно</a>
        </div>


        <svg className="hero__art" viewBox="0 0 200 200" fill="none" aria-hidden="true">
          <circle cx="60" cy="55" r="28" fill="#fbbf24"/>
          <circle cx="140" cy="55" r="28" fill="#fbbf24"/>
          <circle cx="100" cy="110" r="62" fill="#fcd34d"/>
          <circle cx="78" cy="100" r="8" fill="#1e293b"/>
          <circle cx="122" cy="100" r="8" fill="#1e293b"/>
          <ellipse cx="100" cy="128" rx="22" ry="16" fill="#fef3c7"/>
          <ellipse cx="100" cy="122" rx="9" ry="6" fill="#1e293b"/>
          <path d="M92 136 Q100 146 108 136" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" fill="none"/>
        </svg>
      </div>
    </header>
  );
}
