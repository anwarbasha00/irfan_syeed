"use client";
import { useEffect, useRef, useState } from "react";
import Balloons from "./Balloons";
import BirthdayIntro from "./BirthdayIntro";
import BirthdayHero from "./BirthdayHero";
import BirthdayCake from "./BirthdayCake";
import SurpriseGift from "./SurpriseGift";
import Fireworks, { FxLayer, launchShow } from "./Fireworks";
import PhotoGallery from "./PhotoGallery";
import BirthdayWishes from "./BirthdayWishes";
import MusicControls from "./MusicControls";
import Footer from "./Footer";
import { startMusic, stopMusic, unlockAudio } from "@/lib/audio";
import { clearFx, confetti, fireworks } from "@/lib/fx";

export default function BirthdayExperience() {
  const [view, setView] = useState<"intro" | "leaving" | "party">("intro");
  const [music, setMusic] = useState(false);
  const [round, setRound] = useState(0); // changing this remounts the interactive sections
  const timer = useRef(0);

  useEffect(() => () => { window.clearTimeout(timer.current); stopMusic(); }, []);

  function enter() {
    unlockAudio();
    setView("leaving");
    timer.current = window.setTimeout(() => {
      setView("party");
      window.scrollTo(0, 0);
      confetti(window.innerWidth / 2, window.innerHeight * 0.7, 140);
      fireworks(4);
    }, 600);
  }

  async function toggleMusic() {
    if (music) { stopMusic(); setMusic(false); }
    else setMusic(await startMusic());
  }

  function reset() {
    clearFx();
    setRound((r) => r + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="app">
      <Balloons />
      <FxLayer />
      {view !== "party" ? (
        <BirthdayIntro leaving={view === "leaving"} onStart={enter} />
      ) : (
        <main className="party">
          <BirthdayHero onFireworks={launchShow} />
          <BirthdayCake key={`cake-${round}`} />
          <SurpriseGift key={`gift-${round}`} />
          <Fireworks />
          <PhotoGallery />
          <BirthdayWishes />
          <Footer />
        </main>
      )}
      <MusicControls playing={music} onToggle={toggleMusic} onReset={reset} />
    </div>
  );
}
