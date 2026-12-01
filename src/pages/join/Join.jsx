import Icon from '../../common/components/Icons';
import { Button, Reveal } from '../../common/components/Common';
import { J } from './data/join';
import { site } from '../../common/data/content';

function NewsCard({ card, delay }) {
  return (
    <Reveal as="article" className="jn-card" delay={delay}>
      <header className="jn-card-head">
        <span className="jn-ic"><Icon name={card.icon} size={22} /></span>
        <div>
          <h2>{card.title}</h2>
          <p>{card.desc}</p>
        </div>
      </header>

      <ul className="jn-list">
        {card.items.map((it, i) => (
          <li key={i} className={`jn-item ${it.status}`}>
            <span className="jn-status"><i />{it.label}</span>
            {it.text && <b>{it.text}</b>}
          </li>
        ))}
      </ul>

      <p className="jn-hint">{J.hint}</p>
    </Reveal>
  );
}

export default function Join() {
  return (
    <main className="jn">
      <div className="jn-in">
        <Reveal as="header" className="jn-head">
          <h1><span>{J.title}</span> <em>{J.accent}</em></h1>
          <p>{J.subtitle}</p>
          <span className="jn-bar" aria-hidden="true" />
        </Reveal>

        <div className="jn-grid">
          {J.cards.map((c, i) => <NewsCard key={c.title} card={c} delay={i * 120} />)}
        </div>

        <Reveal className="jn-stay" delay={160}>
          <h3>{J.stay.title}</h3>
          <p>{J.stay.desc}</p>
          {J.link ? (
            <Button
              variant="red"
              icon="arrowUpRight"
              target="_blank"
              href={J.link}
              className="jn-join"
            >
              {J.stay.cta}
            </Button>
          ) : (
            <p className="jn-note"><b>{J.stay.note}</b></p>
          )}
        </Reveal>
      </div>
    </main>
  );
}