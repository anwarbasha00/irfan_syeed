"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> serves your original files unaltered */
import { useCallback, useEffect, useRef, useState } from "react";
import { PHOTOS, PLACEHOLDER_COUNT, type Photo } from "@/lib/config";
import { CloseIcon, NextIcon, PrevIcon } from "./Icons";

const placeholders: Photo[] = Array.from({ length: PLACEHOLDER_COUNT }, (_, i) => ({ src: "", caption: `Memory ${i + 1}` }));

function Picture({ photo, full }: { photo: Photo; full?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!photo.src || failed) {
    return (<span className="placeholder"><span className="placeholder-icon">📷</span><span>{failed ? "Photo not found" : "Your photo goes here"}</span></span>);
  }
  return <img src={photo.src} alt={photo.caption ?? "Birthday photo"} loading={full ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} />;
}

export default function PhotoGallery({ photos = PHOTOS }: { photos?: Photo[] }) {
  const items = photos.length ? photos : placeholders;
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef(0);
  const isOpen = index !== null;
  const move = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);

  // A native modal <dialog> handles focus trapping, focus return and Escape.
  useEffect(() => {
    const el = dialog.current;
    if (!el || !isOpen) return;
    if (!el.open) el.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <section id="gallery" className="section">
      <h2 className="heading">Photo Gallery</h2>
      <p className="sub">Tap a card to view it larger.</p>
      <div className="grid w-full grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
        {items.map((p, i) => (
          <button key={i} className="photo-card" onClick={() => setIndex(i)} aria-label={`Open ${p.caption ?? `photo ${i + 1}`}`}>
            <Picture photo={p} />
            {p.caption && <span className="caption">{p.caption}</span>}
          </button>
        ))}
      </div>
      {index !== null && (
        <dialog
          ref={dialog}
          className="lightbox"
          aria-label="Photo viewer"
          onClose={() => setIndex(null)}
          onClick={(e) => { if (e.target === e.currentTarget) setIndex(null); }}
          onKeyDown={(e) => { if (e.key === "ArrowLeft") move(-1); if (e.key === "ArrowRight") move(1); }}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touchX.current; if (Math.abs(d) > 50) move(d > 0 ? -1 : 1); }}
        >
          <button className="icon-btn lb-close" onClick={() => setIndex(null)} aria-label="Close"><CloseIcon /></button>
          <figure key={index} className="reveal">
            <Picture key={index} photo={items[index]} full />
            <figcaption>{items[index].caption} <small>{index + 1} / {items.length}</small></figcaption>
          </figure>
          <div className="lb-nav">
            <button className="icon-btn" onClick={() => move(-1)} aria-label="Previous photo"><PrevIcon /></button>
            <button className="icon-btn" onClick={() => move(1)} aria-label="Next photo"><NextIcon /></button>
          </div>
        </dialog>
      )}
    </section>
  );
}
