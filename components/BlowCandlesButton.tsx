export default function BlowCandlesButton({ done, disabled, onClick }: { done: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <button className="btn btn-gold" onClick={onClick} disabled={done || disabled}>
      {done ? "Candles Blown ✨" : "Blow Candles 🕯️"}
    </button>
  );
}
