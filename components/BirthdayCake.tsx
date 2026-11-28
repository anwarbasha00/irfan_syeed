"use client";
import { useEffect, useRef, useState } from "react";
import CakeScene, { CUT_MS } from "./CakeCuttingAnimation";
import BlowCandlesButton from "./BlowCandlesButton";
import { sfx, unlockAudio } from "@/lib/audio";
import { confetti, fireworks, sparkles } from "@/lib/fx";

type CutState = "idle" | "cutting" | "done";

export default function BirthdayCake() {
  const [lit, setLit] = useState(true);
  const [cut, setCut] = useState<CutState>("idle");
  const [t, setT] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const busy = useRef(false); // blocks double taps before React re-renders

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const at = (fy: number) => {
    const r = stage.current!.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height * fy] as const;
  };

  function blow() {
    unlockAudio();
    sfx.blow();
    setLit(false);
    sparkles(...at(0.22), 70);
    confetti(...at(0.4), 60);
    fireworks(3);
  }

  function cutCake() {
    if (busy.current) return;
    busy.current = true;
    unlockAudio();
    sfx.cut();
    setCut("cutting");
    stage.current!.scrollIntoView({ block: "center", behavior: "smooth" });
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : CUT_MS;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      setT(p * CUT_MS);
      if (p < 1) frame.current = requestAnimationFrame(step);
      else {
        setCut("done");
        confetti(...at(0.6), 150);
        sparkles(...at(0.65), 60, "#ff7ab6");
        fireworks(6);
      }
    };
    frame.current = requestAnimationFrame(step);
  }

  function replay() {
    cancelAnimationFrame(frame.current);
    busy.current = false;
    setT(0);
    setCut("idle");
    setLit(true);
  }

  return (
    <section id="cake" className="section">
      <h2 className="heading">Your Birthday Cake</h2>
      <p className="sub">First make a wish. Then cut the cake.</p>
      <div className="glass cake-card">
        <div ref={stage} className="cake-stage"><CakeScene t={t} lit={lit} /></div>
        <div className="messages" aria-live="polite">
          {!lit && <p className="reveal wish">Wish Made! May all your dreams come true.</p>}
          {cut === "done" && <p className="reveal wish">Let&apos;s Celebrate! Enjoy Your Special Day!</p>}
        </div>
        <div className="row">
          <BlowCandlesButton done={!lit} disabled={cut === "cutting"} onClick={blow} />
          <button className="btn btn-purple" onClick={cutCake} disabled={cut !== "idle"}>
            {cut === "cutting" ? "Cutting…" : cut === "done" ? "Cake Served 🍰" : "Cut the Cake 🎂"}
          </button>
          {(!lit || cut === "done") && (
            <button className="btn btn-glass" onClick={replay} disabled={cut === "cutting"}>Replay Cake ↺</button>
          )}
        </div>
      </div>
    </section>
  );
}
