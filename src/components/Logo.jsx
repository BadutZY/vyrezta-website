import { useId } from 'react';

/**
 * Logo resmi VYRÉZTA (sayap merah-krem + sayap abu), dibuat sebagai SVG vektor
 * dari file logo resmi agar tajam di semua ukuran dan bisa diwarnai (mode `mono`).
 */
export function VMark({ className = '', mono = false, title }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`vmark ${className}`} viewBox="130 68 1340 494" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`w${id}`} gradientUnits="userSpaceOnUse" x1="420" y1="60" x2="940" y2="148">
          <stop offset="0" stopColor="#990505" />
          <stop offset=".1" stopColor="#9B0909" />
          <stop offset=".3" stopColor="#A7241C" />
          <stop offset=".49" stopColor="#C86C54" />
          <stop offset=".63" stopColor="#E2A47E" />
          <stop offset=".85" stopColor="#F8D0A0" />
          <stop offset="1" stopColor="#FAD5A5" />
        </linearGradient>
        <linearGradient id={`s${id}`} gradientUnits="userSpaceOnUse" x1="667" y1="0" x2="1468" y2="0">
          <stop offset="0" stopColor="#E6E2D8" />
          <stop offset=".15" stopColor="#EAE6DE" />
          <stop offset=".4" stopColor="#E2DED8" />
          <stop offset=".65" stopColor="#CDCCC8" />
          <stop offset="1" stopColor="#BABABA" />
        </linearGradient>
      </defs>
      <path d="M132 70H530L700 240H837L890 293L622 560Z" fill={mono ? 'currentColor' : `url(#w${id})`} />
      <path d="M667 70H1468L978 560H768L963 366Z" fill={mono ? 'currentColor' : `url(#s${id})`} opacity={mono ? 0.55 : 1} />
    </svg>
  );
}

export default function Logo({ className = '', showText = true }) {
  return (
    <span className={`logo ${className}`}>
      <VMark />
      {showText && <span className="logo-text">VYRÉZTA</span>}
    </span>
  );
}
