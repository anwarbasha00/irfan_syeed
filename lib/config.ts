// ✏️ Edit this file to personalise the site. No other code changes are needed.

export type Photo = { src: string; caption?: string };

export const NAME = "IRFAN SYEED";
export const NICE_NAME = "Irfan Syeed";

/**
 * Put image files in public/photos/ and list them here, e.g.
 *   { src: "/photos/family-trip.jpg", caption: "Family trip" },
 * While this list is empty, placeholder cards are shown.
 */
export const PHOTOS: Photo[] = [
  { src: "/photos/photo-1.jpg", caption: "Good times" },
  { src: "/photos/photo-2.jpg", caption: "Sweet memories" },
  { src: "/photos/photo-3.jpg", caption: "Big smiles" },
  { src: "/photos/photo-4.jpg", caption: "Special moments" },
  { src: "/photos/photo-5.jpg", caption: "Always cherished" },
  { src: "/photos/photo-6.jpg", caption: "Unforgettable" },
  { src: "/photos/photo-7.jpg", caption: "Happy Brothers!" },
    { src: "/photos/photo-8.jpeg", caption: "Lovely sisters" },
  { src: "/photos/photo-9.jpeg", caption: "Happy moments!" },
];

export const PLACEHOLDER_COUNT = 6;

/**
 * Optional: put an audio file in public/audio/ and set e.g. "/audio/song.mp3".
 * Leave empty to use the built-in music-box tune.
 */
export const MUSIC_SRC = "";
