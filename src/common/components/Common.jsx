import { useInView } from '../hooks/hooks';
import Icon from './Icons';
import { VMark } from './Logo';

export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag ref={ref} className={`rv ${inView ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms`, ...rest.style }} {...rest}>
      {children}
    </Tag>
  );
}

/** Judul section: eyebrow + judul besar + teks hantu (outline) + garis bawah. */
export function SectionHead({ eyebrow, title, accent, desc, ghost, children, row = false, light = false }) {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} className={`head ${row ? 'row' : ''} ${inView ? 'in' : ''} ${light ? 'on-dark' : ''}`}>
      {ghost && <span className="ghost" aria-hidden="true">{ghost}</span>}
      <div className="head-main">
        <p className="eyebrow"><VMark className="eyebrow-mark" /><i />{eyebrow}</p>
        <h2>
          <span className="h2-line">{title}</span> {accent && <em className="h2-line">{accent}</em>}
        </h2>
        <span className="h2-bar" />
        {desc && <p className="head-desc">{desc}</p>}
      </div>
      {children && <div className="head-side">{children}</div>}
    </div>
  );
}

/** Pita teks berjalan. Dua pita dengan arah berlawanan membentuk "silang". */
export function Marquee({ items, variant = 'red', reverse = false, tilt = -1.4, speed = 32 }) {
  const row = (k) => (
    <div className="mq-row" key={k} aria-hidden={k > 0 ? 'true' : undefined}>
      {items.map((t, i) => (
        <span className="mq-item" key={i}>
          <b className={i % 3 === 2 ? 'pillword' : ''}>{t}</b>
          <VMark className="mq-mark" mono />
        </span>
      ))}
    </div>
  );
  return (
    <div className={`mq mq-${variant}`} style={{ '--tilt': `${tilt}deg`, '--speed': `${speed}s` }} aria-hidden="true">
      <div className={`mq-track ${reverse ? 'rev' : ''}`}>{[0, 1, 2, 3].map(row)}</div>
    </div>
  );
}

export function CrossMarquee({ a, b }) {
  return (
    <div className="mq-cross">
      <Marquee items={a} variant="red" tilt={-1.6} />
      <Marquee items={b} variant="cream" reverse tilt={1.1} speed={38} />
    </div>
  );
}

export function Button({ children, variant = 'dark', icon = 'arrow', href, onClick, type = 'button', className = '', ...rest }) {
  const cls = `btn btn-${variant} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {icon && <Icon name={icon} size={16} className="btn-ic" />}
    </>
  );
  if (href) return <a className={cls} href={href} onClick={onClick} {...rest}>{inner}</a>;
  return <button className={cls} type={type} onClick={onClick} {...rest}>{inner}</button>;
}
