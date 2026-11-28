"use client";
import { useEffect, useRef, useState } from "react";
import { NICE_NAME } from "@/lib/config";

const LINES = [
  "Another year, another chapter, and countless opportunities ahead.",
  "May this new chapter bring you happiness, success, strength, unforgettable adventures, and everything your heart wishes for.",
  `Happy Birthday, ${NICE_NAME}!`,
];

export default function BirthdayWishes() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <section id="wishes" className="section">
      <h2 className="heading">Birthday Wishes</h2>
      <div ref={ref} className={`glass wishes ${seen ? "wishes-in" : ""}`}>
        {LINES.map((l, i) => <p key={i} style={{ transitionDelay: `${i * 600}ms` }}>{l}</p>)}
      </div>
    </section>
  );
}
