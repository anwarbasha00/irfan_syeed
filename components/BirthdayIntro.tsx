import { NAME } from "@/lib/config";

export default function BirthdayIntro({ leaving, onStart }: { leaving: boolean; onStart: () => void }) {
  return (
    <section className={`intro ${leaving ? "intro-leaving" : ""}`}>
      <p className="eyebrow glow">A Special Day for Someone Special</p>
      <h1 className="title">HAPPY BIRTHDAY <span>{NAME}!</span></h1>
      <p className="lead">Today is all about you. A cake, a surprise and a sky full of fireworks are waiting.</p>
      <button className="btn btn-gold btn-pulse" onClick={onStart} disabled={leaving}>Let&apos;s Celebrate 🎉</button>
    </section>
  );
}
