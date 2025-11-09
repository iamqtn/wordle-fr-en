const ROWS = [
  ["A", "Z", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["Q", "S", "D", "F", "G", "H", "J", "K", "L", "M"],
  ["RET", "W", "X", "C", "V", "B", "N", "DEL"]
];

export default function Keyboard({
  onKey,
  keyStates
}: {
  onKey: (k: string) => void;
  keyStates: Record<string, string>;
}) {
  return (
    <div className="keyboard">
      {ROWS.map((row, i) => (
        <div className="keyboard-row" key={i}>
          {row.map(key => {
            const state = keyStates[key];
            let bg = "rgba(0,0,0,0.45)";
            let color = "#fff";
            if (state === "correct") {
              bg = "#2da854";
              color = "#000";
            } else if (state === "present") {
              bg = "#e2b53a";
              color = "#000";
            } else if (state === "absent") {
              bg = "rgba(0,0,0,0.85)";
            }
            return (
              <button
                key={key}
                className="key"
                style={{ background: bg, color }}
                onClick={() => onKey(key)}
              >
                {key === "RET" ? "OK" : key === "DEL" ? "⌫" : key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}