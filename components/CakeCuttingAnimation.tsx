// State-driven cake drawing. Everything is computed from `t` (ms into the cut),
// so the slice is a separate solid that really leaves the cake.
import { FROM, TO, H, R, arc, face, poly, polar, project, wall, type Pt } from "./CakeGeometry";

export const CUT_MS = 4200;

const LAYERS: [number, number, string, string][] = [
  // from, to (fraction of height), colour on cut faces, colour on outer icing
  [0, 0.06, "#8a4b24", "#5b2a86"],
  [0.06, 0.32, "#f2c177", "#6d33a0"],
  [0.32, 0.4, "#e8537a", "#7a3bb0"],
  [0.4, 0.65, "#f6cd88", "#8745bd"],
  [0.65, 0.73, "#fff4e0", "#9250c8"],
  [0.73, 0.92, "#f2c177", "#9d5bd1"],
  [0.92, 1, "#fff4e0", "#a966da"],
];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const phase = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)));

function CutFace({ a, b }: { a: Pt; b: Pt }) {
  return (<g>{LAYERS.map(([f, g, c]) => <path key={f} d={face(a, b, f * H, g * H)} fill={c} />)}</g>);
}

function Side({ from, to, o }: { from: number; to: number; o?: Pt }) {
  return (
    <g>
      {LAYERS.map(([f, g, , c]) => <path key={f} d={wall(from, to, f * H, g * H + 0.6, o)} fill={c} />)}
      <path d={wall(from, to, 0, H, o)} fill="url(#shade)" />
      <path d={wall(from, to, H * 0.9, H, o)} fill="#ffd66b" />
      <path d={wall(from, to, 4, 11, o)} fill="#ffd66b" />
    </g>
  );
}

/** A slice whose tip is at `tip`, rotated by `turn` degrees. */
function Slice({ tip, turn, whole }: { tip: Pt; turn: number; whole: boolean }) {
  const a = FROM + turn;
  const b = TO + turn;
  const p1 = polar(a, R, tip);
  const p2 = polar(b, R, tip);
  // A flat face is visible when its outward normal points towards the viewer (+z).
  const showA = !whole && -Math.cos((a * Math.PI) / 180) > 0;
  const showB = !whole && Math.cos((b * Math.PI) / 180) > 0;
  return (
    <g data-testid="cake-slice">
      {showA && <CutFace a={tip} b={p1} />}
      {showB && <CutFace a={tip} b={p2} />}
      <Side from={a} to={b} o={tip} />
      <path d={poly([tip, ...arc(a, b, tip)], H)} fill="url(#icing)" />
    </g>
  );
}

function Knife({ t }: { t: number }) {
  if (t <= 0 || t >= 2800) return null;
  // Approach, cut along the first line, move across, cut along the second, leave.
  const angle = FROM + (TO - FROM) * phase(t, 1500, 1800);
  const arrive = phase(t, 0, 800);
  const down = t < 1650 ? phase(t, 850, 1250) - phase(t, 1350, 1600) : phase(t, 1800, 2200) - phase(t, 2300, 2600);
  const leave = phase(t, 2500, 2800);
  const lift = 44 - 72 * down + (1 - arrive) * 90 + leave * 120;
  const [x0, y0] = project({ x: 0, z: 0 }, H);
  const [x1, y1] = project(polar(angle, R + 8), H);
  const dx = (1 - arrive) * 170 + leave * 170;
  // Hide whatever part of the blade is below the cake's top surface.
  const clip = `M-300 -300 H700 V${y1} H${x1} L${x0} ${y0} H-300 Z`;
  return (
    <g data-testid="knife" opacity={1 - leave}>
      <clipPath id="above-cake"><path d={clip} /></clipPath>
      <g clipPath="url(#above-cake)">
        <g transform={`translate(${dx} ${-lift})`}>
          <path d={`M${x0} ${y0 - 2} L${x1} ${y1 - 2} L${x1} ${y1 - 68} L${x0 + 5} ${y0 - 46} Z`} fill="url(#steel)" stroke="#fff" strokeWidth="1" />
          <path d={`M${x1} ${y1 - 60} l${(x1 - x0) * 0.35} ${(y1 - y0) * 0.35 - 8}`} stroke="#3b1d0e" strokeWidth="13" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}

const CANDLES = [200, 232, 262, 292, 324, 350, 160].map((a, i) => polar(a, i === 6 ? 62 : 88)).sort((a, b) => a.z - b.z);

function Candle({ p, i, lit }: { p: Pt; i: number; lit: boolean }) {
  const [x, y] = project(p, H);
  const delay = `${i * 90}ms`;
  return (
    <g>
      <ellipse cx={x} cy={y} rx="7" ry="3" fill="#00000030" />
      <rect x={x - 4} y={y - 36} width="8" height="36" rx="2" fill={i % 2 ? "#f5c453" : "#c084fc"} />
      <path d={`M${x - 4} ${y - 28} l8 -6 M${x - 4} ${y - 15} l8 -6`} stroke="#fff" strokeWidth="2" />
      <path d={`M${x} ${y - 36} v-5`} stroke="#222" strokeWidth="1.5" />
      <g className={`flame ${lit ? "" : "flame-out"}`} style={{ transitionDelay: delay }} data-testid="flame" data-lit={lit}>
        <circle cx={x} cy={y - 49} r="17" fill="url(#halo)" />
        <path className="flicker" style={{ animationDelay: delay }} d={`M${x} ${y - 62} C${x + 9} ${y - 49} ${x + 6} ${y - 40} ${x} ${y - 40} C${x - 6} ${y - 40} ${x - 9} ${y - 49} ${x} ${y - 62}Z`} fill="url(#fire)" />
      </g>
      {!lit && <path className="smoke" style={{ animationDelay: delay }} d={`M${x} ${y - 44} c-10 -12 10 -20 0 -34 s8 -20 2 -30`} />}
    </g>
  );
}

export default function CakeScene({ t, lit }: { t: number; lit: boolean }) {
  const c: Pt = { x: 0, z: 0 };
  const whole = t < 2750;
  const out = phase(t, 2750, CUT_MS);
  const mid = polar((FROM + TO) / 2, 1);
  // The slice first slides straight out, then swings to show its layered side.
  const tip: Pt = { x: mid.x * 40 * out + 62 * out, z: mid.z * 170 * out };
  const turn = 58 * phase(t, 3200, CUT_MS);
  const line = (angle: number, progress: number) => {
    if (progress <= 0) return null;
    const [x0, y0] = project(c, H);
    const [x1, y1] = project(polar(angle), H);
    return <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * progress} y2={y0 + (y1 - y0) * progress} stroke="#b9874a" strokeWidth="2.5" />;
  };
  return (
    <svg viewBox="0 -8 400 318" className="cake-svg" role="img" aria-label={t >= CUT_MS ? "Birthday cake with one slice served" : `Birthday cake with ${lit ? "lit" : "unlit"} candles`}>
      <defs>
        <linearGradient id="shade" gradientUnits="userSpaceOnUse" x1="60" x2="340" y1="0" y2="0">
          <stop offset="0" stopColor="#12002b" stopOpacity=".55" /><stop offset=".38" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#12002b" stopOpacity=".6" />
        </linearGradient>
        <radialGradient id="icing" cx=".4" cy=".35" r=".9"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#f3d6a8" /></radialGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" /><stop offset=".5" stopColor="#9aa6b8" /><stop offset="1" stopColor="#eef2f8" /></linearGradient>
        <linearGradient id="fire" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff8c4" /><stop offset=".55" stopColor="#ffb21e" /><stop offset="1" stopColor="#ff5a1f" /></linearGradient>
        <radialGradient id="halo"><stop stopColor="#ffc44d" stopOpacity=".65" /><stop offset="1" stopColor="#ffc44d" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="200" cy="224" rx="188" ry="72" fill="#00000066" />
      <ellipse cx="200" cy="201" rx="176" ry="66" fill="#8a6a24" />
      <ellipse cx="200" cy="195" rx="176" ry="66" fill="#e9c46a" />
      <ellipse cx="200" cy="192" rx="160" ry="58" fill="#fbe7a8" />

      {whole ? (
        <g>
          <Side from={0} to={180} />
          <path d={poly(arc(0, 360), H)} fill="url(#icing)" />
        </g>
      ) : (
        <g data-testid="cut-cake">
          <CutFace a={c} b={polar(FROM)} />
          <CutFace a={c} b={polar(TO)} />
          <Side from={TO} to={FROM + 360} />
          <path d={poly([c, ...arc(TO, FROM + 360)], H)} fill="url(#icing)" />
        </g>
      )}

      {whole && line(FROM, phase(t, 900, 1250))}
      {whole && line(TO, phase(t, 1850, 2200))}
      <ellipse cx="200" cy={190 - H} rx="124" ry="44" fill="none" stroke="#e8b84b" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" opacity={whole ? 1 : 0} />
      {CANDLES.map((p, i) => <Candle key={i} p={p} i={i} lit={lit} />)}
      {!whole && <Slice tip={tip} turn={turn} whole={out === 0} />}
      <Knife t={t} />
    </svg>
  );
}
