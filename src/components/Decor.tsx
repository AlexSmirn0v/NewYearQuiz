import { useMemo, type CSSProperties } from "react";

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Сплошной (неградиентный) праздничный фон с мерцающими звёздами */
export function Backdrop() {
  const stars = useMemo(
    () =>
      Array.from({ length: 46 }, () => ({
        top: rand(0, 100),
        left: rand(0, 100),
        size: rand(1.5, 3.5),
        delay: rand(0, 5),
        dur: rand(2, 5),
      })),
    [],
  );

  return (
    <div aria-hidden className="fixed inset-0 z-0 overflow-hidden bg-night">
      {stars.map((s, i) => (
        <span
          key={i}
          className="star-dot"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Падающий снег */
export function Snow() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        left: rand(0, 100),
        size: rand(8, 22),
        dur: rand(9, 22),
        delay: -rand(0, 22),
        drift: rand(-90, 90),
        opacity: rand(0.35, 0.9),
        glyph: i % 4 === 0 ? "❄" : i % 7 === 0 ? "✦" : "●",
      })),
    [],
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              fontSize: f.glyph === "●" ? f.size * 0.55 : f.size,
              opacity: f.opacity,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
              textShadow: "0 0 8px rgba(255,255,255,0.8)",
            } as CSSProperties
          }
        >
          {f.glyph}
        </span>
      ))}
    </div>
  );
}

const BULB_COLORS = ["#ff3b5c", "#ffd23f", "#2ee59d", "#3fa7ff", "#ff7bd5", "#ff9f1c"];

function GarlandRow({
  segments,
  per,
  className,
}: {
  segments: number;
  per: number;
  className: string;
}) {
  const sag = 22;
  const bulbs: { x: number; y: number; color: string; delay: number }[] = [];
  let n = 0;
  for (let s = 0; s < segments; s++) {
    for (let j = 1; j <= per; j++) {
      const t = j / (per + 1);
      bulbs.push({
        x: ((s + t) / segments) * 100,
        y: 4 * t * (1 - t) * sag,
        color: BULB_COLORS[n % BULB_COLORS.length],
        delay: (n % 6) * 0.28,
      });
      n++;
    }
  }
  const path = Array.from({ length: segments }, (_, s) => {
    const x0 = (s / segments) * 100;
    const xm = ((s + 0.5) / segments) * 100;
    const x1 = ((s + 1) / segments) * 100;
    return `M ${x0} 4 Q ${xm} ${4 + 2 * sag} ${x1} 4`;
  }).join(" ");

  return (
    <div className={`relative h-[52px] w-full ${className}`}>
      <svg viewBox="0 0 100 52" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path
          d={path}
          fill="none"
          stroke="#1f2937"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className="bulb"
          style={
            {
              left: `${b.x}%`,
              top: `${4 + b.y}px`,
              "--c": b.color,
              animationDelay: `${b.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Мигающая гирлянда вдоль верхнего края страницы */
export function Garland() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 overflow-hidden">
      <GarlandRow segments={4} per={3} className="md:hidden" />
      <GarlandRow segments={10} per={3} className="hidden md:block" />
    </div>
  );
}

/** Плавающие праздничные эмодзи вокруг заголовка */
export function Ornaments() {
  const items: { glyph: string; style: CSSProperties; cls: string }[] = [
    { glyph: "🎄", style: { left: "0%", top: "6%" }, cls: "text-5xl sm:text-7xl animate-float" },
    { glyph: "🎁", style: { right: "0%", top: "4%" }, cls: "text-4xl sm:text-6xl animate-float-slow" },
    { glyph: "⭐", style: { left: "-3%", top: "55%" }, cls: "hidden text-4xl lg:block animate-bounce-soft" },
    { glyph: "🔔", style: { right: "-3%", top: "52%" }, cls: "hidden text-5xl lg:block animate-wiggle origin-top" },
    { glyph: "❄️", style: { left: "38%", top: "-4%" }, cls: "text-3xl animate-float" },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
      {items.map((it, i) => (
        <span
          key={i}
          className={`absolute drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)] ${it.cls}`}
          style={{ ...it.style, animationDelay: `${i * 0.4}s` }}
        >
          {it.glyph}
        </span>
      ))}
    </div>
  );
}
