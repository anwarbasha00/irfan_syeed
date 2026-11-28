"use client";
import { useEffect, useRef } from "react";
import { fireworks, mountFx } from "@/lib/fx";
import { sfx, unlockAudio } from "@/lib/audio";

/** Full-screen effects layer. It never blocks taps. */
export function FxLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => mountFx(ref.current!, sfx.boom), []);
  return <canvas ref={ref} className="fx-canvas" aria-hidden="true" />;
}

export function launchShow() {
  unlockAudio();
  fireworks(9);
}

export default function Fireworks() {
  return (
    <section id="fireworks" className="section sky">
      <h2 className="heading">Light Up The Sky</h2>
      <p className="sub">Tap as often as you like.</p>
      <button className="btn btn-purple btn-pulse" onClick={launchShow}>Launch Fireworks 🎆</button>
    </section>
  );
}
