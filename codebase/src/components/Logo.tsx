import { Link } from "react-router-dom";

export default function Logo({ to = "/", light = false }: { to?: string; light?: boolean }) {
  const base = light ? "text-cream" : "text-ink";
  const accent = light ? "text-court" : "text-terracotta";
  const soft = light ? "text-cream/60" : "text-ink-soft";

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <span className="relative inline-block h-9 w-9 shrink-0 transition-transform duration-300 group-hover:-rotate-12">
        <svg viewBox="0 0 36 36" className="h-full w-full drop-shadow-sm" aria-hidden="true">
          <defs>
            <radialGradient id="ballGrad" cx="34%" cy="30%" r="75%">
              <stop offset="0%" stopColor="oklch(0.9 0.17 128)" />
              <stop offset="60%" stopColor="oklch(0.83 0.17 128)" />
              <stop offset="100%" stopColor="oklch(0.72 0.16 128)" />
            </radialGradient>
          </defs>
          <circle cx="18" cy="18" r="16" fill="url(#ballGrad)" />
          <circle cx="18" cy="18" r="16" fill="none" stroke="oklch(0.6 0.16 33 / 0.15)" strokeWidth="1" />
          <path
            d="M4.5 8 C 12 14, 12 22, 4.5 28"
            fill="none"
            stroke="oklch(0.99 0.01 95)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M31.5 8 C 24 14, 24 22, 31.5 28"
            fill="none"
            stroke="oklch(0.99 0.01 95)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse cx="12" cy="11" rx="5" ry="3.5" fill="oklch(1 0 0 / 0.28)" />
        </svg>
      </span>
      <span className={`font-display text-xl md:text-[1.6rem] leading-none font-700 tracking-tight ${base}`}>
        Learn<span className={accent}>Matchup</span><span className={`${soft} font-500`}>and</span>Play
      </span>
    </Link>
  );
}
