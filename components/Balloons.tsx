const COLORS = ["#f5c453", "#a855f7", "#ec4899", "#f59e0b", "#7c3aed", "#38bdf8"];
// Fixed values (not random) so server and client markup match.
const SPOTS = [[4, 0, 17], [16, 7, 22], [29, 3, 19], [68, 9, 21], [81, 2, 18], [92, 6, 23], [48, 12, 25], [58, 5, 20]];

export default function Balloons() {
  return (
    <div className="balloons" aria-hidden="true">
      {SPOTS.map(([left, delay, dur], i) => (
        <span key={i} className="balloon" style={{ left: `${left}%`, animationDelay: `-${delay}s`, animationDuration: `${dur}s`, ["--c" as string]: COLORS[i % COLORS.length] }} />
      ))}
    </div>
  );
}
