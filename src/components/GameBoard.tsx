type CellState = "empty" | "correct" | "present" | "absent";

type Cell = {
  char: string;
  state: CellState;
};

export default function GameBoard({ board }: { board: Cell[][] }) {
  return (
    <div className="board-wrapper">
      <div className="board-glass">
        {board.map((row, rIdx) => (
          <div className="board-row" key={rIdx}>
            {row.map((cell, cIdx) => (
              <LetterTile key={cIdx} cell={cell} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function LetterTile({ cell }: { cell: Cell }) {
  const { char, state } = cell;
  let bg = "var(--tile-empty)";
  if (state === "correct") bg = "var(--tile-correct)";
  else if (state === "present") bg = "var(--tile-present)";
  else if (state === "absent") bg = "var(--tile-absent)";

  return (
    <div className="tile" style={{ background: bg }}>
      {char}
    </div>
  );
}