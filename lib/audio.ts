// All sound is synthesised with the Web Audio API (output only).
// Nothing here ever records or asks for any device permission.
import { MUSIC_SRC } from "./config";

let ac: AudioContext | null = null;
let musicGain: GainNode | null = null;
let loopTimer = 0;
let fileAudio: HTMLAudioElement | null = null;

/** Call only from a user gesture the first time. */
export function unlockAudio() {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ac ??= new Ctor();
  if (ac.state === "suspended") void ac.resume();
  return ac;
}

function tone(freq: number, at: number, dur: number, vol: number, out: AudioNode, type: OscillatorType = "sine") {
  if (!ac) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + dur + 0.05);
}

function noise(at: number, dur: number, vol: number, freq: number, type: BiquadFilterType) {
  if (!ac) return;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const src = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  src.buffer = buf;
  f.type = type;
  f.frequency.value = freq;
  g.gain.value = vol;
  src.connect(f).connect(g).connect(ac.destination);
  src.start(at);
}

export const sfx = {
  gift() {
    if (!ac) return;
    const t = ac.currentTime;
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + 0.8 + i * 0.09, 0.7, 0.12, ac!.destination, "triangle"));
    [0, 0.2, 0.4].forEach((d) => noise(t + d, 0.1, 0.12, 900, "bandpass"));
  },
  cut() {
    if (!ac) return;
    const t = ac.currentTime;
    noise(t + 0.9, 0.5, 0.18, 2600, "bandpass");
    noise(t + 1.8, 0.5, 0.18, 2600, "bandpass");
    [659, 784, 1047].forEach((f, i) => tone(f, t + 3.8 + i * 0.12, 0.8, 0.12, ac!.destination, "triangle"));
  },
  blow() {
    if (ac) noise(ac.currentTime, 0.8, 0.3, 700, "lowpass");
  },
  boom() {
    if (!ac || ac.state !== "running") return;
    const t = ac.currentTime;
    noise(t, 0.6, 0.25, 500, "lowpass");
    noise(t + 0.08, 0.5, 0.05, 3500, "highpass");
  },
};

// "Happy Birthday to You" melody as [frequency in Hz, beats].
const TUNE: [number, number][] = [
  [392, 0.75], [392, 0.25], [440, 1], [392, 1], [523.25, 1], [493.88, 2],
  [392, 0.75], [392, 0.25], [440, 1], [392, 1], [587.33, 1], [523.25, 2],
  [392, 0.75], [392, 0.25], [783.99, 1], [659.25, 1], [523.25, 1], [493.88, 1], [440, 2],
  [698.46, 0.75], [698.46, 0.25], [659.25, 1], [523.25, 1], [587.33, 1], [523.25, 2],
];

function playLoop() {
  if (!ac || !musicGain) return;
  const beat = 0.52;
  let t = ac.currentTime + 0.1;
  for (const [f, b] of TUNE) {
    tone(f, t, b * beat + 0.35, 0.11, musicGain, "triangle");
    tone(f * 2, t, 0.3, 0.025, musicGain);
    t += b * beat;
  }
  loopTimer = window.setTimeout(playLoop, (t - ac.currentTime + 1.2) * 1000);
}

export function stopMusic() {
  window.clearTimeout(loopTimer);
  musicGain?.disconnect();
  musicGain = null;
  fileAudio?.pause();
}

function startSynth() {
  if (!unlockAudio() || !ac) return false;
  musicGain = ac.createGain();
  musicGain.connect(ac.destination);
  playLoop();
  return true;
}

/** Resolves to true if music is now playing. */
export async function startMusic(): Promise<boolean> {
  stopMusic();
  if (MUSIC_SRC) {
    fileAudio ??= Object.assign(new Audio(MUSIC_SRC), { loop: true, volume: 0.5 });
    try {
      await fileAudio.play();
      return true;
    } catch {
      return startSynth(); // missing or unsupported file
    }
  }
  return startSynth();
}
