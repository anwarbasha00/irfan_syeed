import { MusicIcon, MuteIcon, ResetIcon } from "./Icons";

export default function MusicControls({ playing, onToggle, onReset }: { playing: boolean; onToggle: () => void; onReset: () => void }) {
  return (
    <div className="controls">
      <button className="control" onClick={onToggle} aria-pressed={playing}>
        {playing ? <MusicIcon /> : <MuteIcon />} Music {playing ? "ON" : "OFF"}
      </button>
      <button className="control" onClick={onReset}><ResetIcon /> Reset</button>
    </div>
  );
}
