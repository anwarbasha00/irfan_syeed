// A tiny 3D projection for the cake. World: x = right, z = towards viewer, h = height.
export const CX = 200;
export const CY = 190;
export const R = 140;
export const H = 96;
export const TILT = 0.36; // vertical squash from the camera angle
export const FROM = 64; // slice start angle in degrees (90 = front)
export const TO = 112; // slice end angle

export type Pt = { x: number; z: number };
export const polar = (deg: number, r = R, o: Pt = { x: 0, z: 0 }): Pt => ({
  x: o.x + r * Math.cos((deg * Math.PI) / 180),
  z: o.z + r * Math.sin((deg * Math.PI) / 180),
});
export const project = (p: Pt, h: number): [number, number] => [CX + p.x, CY + p.z * TILT - h];
const s = (p: Pt, h: number) => project(p, h).map((v) => v.toFixed(1)).join(" ");

export function arc(a: number, b: number, o?: Pt) {
  const steps = Math.max(2, Math.ceil(Math.abs(b - a) / 4));
  return Array.from({ length: steps + 1 }, (_, i) => polar(a + ((b - a) * i) / steps, R, o));
}

export const poly = (pts: Pt[], h: number) => "M" + pts.map((p) => s(p, h)).join(" L") + " Z";

/** Curved outer wall between two heights, limited to the part facing the viewer. */
export function wall(a: number, b: number, h0: number, h1: number, o?: Pt) {
  let d = "";
  for (const turn of [-360, 0, 360]) {
    const lo = Math.max(a, turn);
    const hi = Math.min(b, turn + 180);
    if (hi - lo < 0.5) continue;
    const pts = arc(lo, hi, o);
    d += "M" + pts.map((p) => s(p, h1)).join(" L") + " L" + [...pts].reverse().map((p) => s(p, h0)).join(" L") + " Z ";
  }
  return d;
}

/** Flat cut face from point a to point b between two heights. */
export const face = (a: Pt, b: Pt, h0: number, h1: number) => `M${s(a, h1)} L${s(b, h1)} L${s(b, h0)} L${s(a, h0)} Z`;
