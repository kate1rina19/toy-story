export default function HowItWorks() {
  return (
    <section className="section">
      <div className="container">
        <h2 className="section__title reveal">Як це працює</h2>
        <p className="section__lead reveal">Три прості кроки — і ваша іграшка оживає</p>

        <div className="grid-3">
          <article className="card reveal">
            <span className="card__num">1</span>
            <span className="card__icon">📸</span>
            <h3 className="card__title">Сфотографуй іграшку</h3>
            <p className="card__text">Наведи камеру або вибери фото з галереї</p>
          </article>

          <article className="card reveal">
            <span className="card__num">2</span>
            <span className="card__icon">🎨</span>
            <h3 className="card__title">Обери настрій</h3>
            <p className="card__text">Космос, пірати, ліс або тиха година</p>
          </article>

          <article className="card reveal">
            <span className="card__num">3</span>
            <span className="card__icon">🎧</span>
            <h3 className="card__title">Грай і слухай</h3>
            <p className="card__text">Інтерактивна гра або аудіоказка з озвучкою</p>
          </article>
        </div>
      </div>
    </section>
  );
}
