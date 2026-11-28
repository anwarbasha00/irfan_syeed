import { NICE_NAME } from "@/lib/config";

export default function BirthdayHero({ onFireworks }: { onFireworks: () => void }) {
  return (
    <header className="section hero">
      <p className="eyebrow">The celebration begins</p>
      <h1 className="title">Happy Birthday, <span>{NICE_NAME}!</span></h1>
      <p className="lead">Make a wish, cut your cake and open your surprise.</p>
      <div className="row">
        <a className="btn btn-gold" href="#cake">Go to your cake 🎂</a>
        <button className="btn btn-glass" onClick={onFireworks}>Launch Fireworks 🎆</button>
      </div>
    </header>
  );
}
