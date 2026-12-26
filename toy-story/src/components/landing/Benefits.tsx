export default function Benefits() {
  return (
    <section className="section">
      <div className="container">
        <h2 className="section__title reveal">Чому батькам подобається</h2>
        <p className="section__lead reveal">Корисно для дитини — зручно для вас</p>

        <div className="grid-3">
          <article className="card reveal">
            <span className="card__icon">⏰</span>
            <h3 className="card__title">10 хвилин вільного часу</h3>
            <p className="card__text">Дитина зайнята, ти — відпочиваєш</p>
          </article>

          <article className="card reveal">
            <span className="card__icon">🛡️</span>
            <h3 className="card__title">Безпечний контент</h3>
            <p className="card__text">Жодного насильства, реклами чи страшних сюжетів</p>
          </article>

          <article className="card reveal">
            <span className="card__icon">✨</span>
            <h3 className="card__title">Персоналізація</h3>
            <p className="card__text">Герой — саме твоя іграшка</p>
          </article>
        </div>
      </div>
    </section>
  );
}
