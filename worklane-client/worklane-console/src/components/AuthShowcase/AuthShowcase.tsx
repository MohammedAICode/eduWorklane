import { SHOWCASE } from '../../constants/showcase';
import './AuthShowcase.css';

export function AuthShowcase() {
  return (
    <aside className="wl-showcase">
      <div className="wl-showcase__glow" aria-hidden="true" />
      <div className="wl-showcase__card">
        <h2 className="wl-showcase__card-title">{SHOWCASE.cardTitle}</h2>
        <p className="wl-showcase__card-text">{SHOWCASE.cardText}</p>
        <ul className="wl-showcase__list">
          {SHOWCASE.features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="wl-showcase__item">
              <span className="wl-showcase__icon">
                <Icon aria-hidden="true" />
              </span>
              <span>
                <span className="wl-showcase__item-title">{title}</span>
                <span className="wl-showcase__item-text">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="wl-showcase__footer">
        <h3 className="wl-showcase__title">{SHOWCASE.title}</h3>
        <p className="wl-showcase__text">{SHOWCASE.text}</p>
      </div>
    </aside>
  );
}
