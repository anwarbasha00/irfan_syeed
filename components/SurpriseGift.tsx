"use client";
import { useEffect, useRef, useState } from "react";
import { NICE_NAME } from "@/lib/config";
import { sfx, unlockAudio } from "@/lib/audio";
import { confetti, fireworks, sparkles } from "@/lib/fx";

type Stage = "closed" | "shaking" | "open";

export default function SurpriseGift() {
  const [stage, setStage] = useState<Stage>("closed");
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function open() {
    if (stage !== "closed") return;
    unlockAudio();
    sfx.gift();
    setStage("shaking");
    timer.current = window.setTimeout(() => {
      setStage("open");
      const r = box.current!.getBoundingClientRect();
      const x = r.left + r.width / 2;
      confetti(x, r.top + 40, 130);
      sparkles(x, r.top + 40, 80);
      fireworks(4);
    }, 900);
  }

  return (
    <section id="gift" className="section">
      <h2 className="heading">A Surprise For You</h2>
      <div className="glass gift-card">
        <div ref={box} className={`gift gift-${stage}`} aria-hidden="true">
          <div className="gift-light" />
          <div className="gift-lid"><span className="bow bow-l" /><span className="bow bow-r" /></div>
          <div className="gift-body" />
        </div>
        <div aria-live="polite">
          {stage === "open" && (
            <div className="letter reveal">
              <p>Dear {NICE_NAME},</p>
              <p>May your life be filled with happiness, success, good health, unforgettable memories, and countless blessings.</p>
              <p>Keep smiling, keep growing, and make every moment count.</p>
              <p>Wishing you an amazing birthday!</p>
            </div>
          )}
        </div>
        {stage === "open" ? (
          <button className="btn btn-glass" onClick={() => setStage("closed")}>Wrap It Again ↺</button>
        ) : (
          <button className="btn btn-gold" onClick={open} disabled={stage !== "closed"}>Open Your Surprise 🎁</button>
        )}
      </div>
    </section>
  );
}
