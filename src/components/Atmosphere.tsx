/**
 * Atmospheric layers shared across the twilight world:
 * fireflies, star fields, and painted mountain-ridge silhouettes
 * that bridge one section into the next.
 */

// Deterministic pseudo-random so server and client render identical markup
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

type Mote = { left: number; top: number; size: number; delay: number; dur: number; drift: number };

function makeMotes(count: number, seed: number): Mote[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, () => ({
    left: rand() * 100,
    top: rand() * 100,
    size: 2 + rand() * 3.5,
    delay: rand() * -14,
    dur: 9 + rand() * 10,
    drift: 14 + rand() * 30,
  }));
}

export function Fireflies({
  count = 22,
  seed = 7,
  className = "",
}: {
  count?: number;
  seed?: number;
  className?: string;
}) {
  const motes = makeMotes(count, seed);
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {motes.map((m, i) => (
        <span
          key={i}
          className="firefly"
          style={
            {
              left: `${m.left}%`,
              top: `${m.top}%`,
              width: `${m.size}px`,
              height: `${m.size}px`,
              animationDelay: `${m.delay}s`,
              animationDuration: `${m.dur}s`,
              "--drift": `${m.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function Stars({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`star-field pointer-events-none absolute inset-0 ${className}`} />;
}

const RIDGES = {
  far: "M0 150 C 120 96 210 120 300 88 C 390 56 470 104 560 80 C 660 52 720 18 820 46 C 920 74 990 40 1080 58 C 1180 78 1260 34 1340 60 C 1390 76 1420 70 1440 66 L1440 220 L0 220 Z",
  mid: "M0 168 C 90 140 170 150 250 124 C 340 94 420 132 520 118 C 610 104 680 70 770 92 C 860 114 930 138 1030 112 C 1120 88 1210 104 1300 126 C 1360 140 1410 132 1440 128 L1440 220 L0 220 Z",
  near: "M0 196 C 110 172 190 186 290 170 C 380 156 460 178 560 172 C 660 166 730 146 830 160 C 930 174 1010 188 1110 174 C 1210 160 1300 176 1380 182 C 1410 184 1430 182 1440 180 L1440 220 L0 220 Z",
  pines:
    "M0 220 L0 176 L18 176 L30 140 L42 176 L58 176 L74 128 L90 176 L120 176 L134 150 L148 176 L190 176 L210 118 L230 176 L262 176 L276 146 L290 176 L340 176 L360 132 L380 176 L420 176 L436 154 L452 176 L520 176 L540 124 L560 176 L600 176 L612 156 L624 176 L690 176 L712 112 L734 176 L780 176 L794 148 L808 176 L880 176 L900 130 L920 176 L960 176 L974 152 L988 176 L1050 176 L1072 120 L1094 176 L1140 176 L1154 150 L1168 176 L1230 176 L1250 128 L1270 176 L1310 176 L1324 154 L1338 176 L1390 176 L1410 136 L1430 176 L1440 176 L1440 220 Z",
} as const;

export function Ridge({
  variant,
  fill,
  className = "",
}: {
  variant: keyof typeof RIDGES;
  fill: string;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      className={`pointer-events-none block w-full ${className}`}
    >
      <path d={RIDGES[variant]} fill={fill} />
    </svg>
  );
}
