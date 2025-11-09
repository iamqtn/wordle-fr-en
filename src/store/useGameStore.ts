// src/store/useGameStore.ts
import { useState } from "react";

export type CellState = "empty" | "correct" | "present" | "absent";
export type Cell = { char: string; state: CellState };

const EMPTY_ROW: Cell[] = Array.from({ length: 5 }, () => ({
  char: "",
  state: "empty"
}));

export function useGameStore(target: string) {
  const [board, setBoard] = useState<Cell[][]>(
    Array.from({ length: 6 }, () => [...EMPTY_ROW])
  );
  const [currentRow, setCurrentRow] = useState(0);
  const [currentCol, setCurrentCol] = useState(0);
  const [status, setStatus] = useState("");
  const [keyStates, setKeyStates] = useState<Record<string, CellState>>({});

  const addLetter = (letter: string) => {
    if (currentCol >= 5) return;
    const copy = board.map(r => r.map(c => ({ ...c })));
    copy[currentRow][currentCol].char = letter.toUpperCase();
    setBoard(copy);
    setCurrentCol(currentCol + 1);
  };

  const deleteLetter = () => {
    if (currentCol === 0) return;
    const copy = board.map(r => r.map(c => ({ ...c })));
    copy[currentRow][currentCol - 1].char = "";
    setBoard(copy);
    setCurrentCol(currentCol - 1);
  };

  const submitRow = () => {
    if (currentCol < 5) {
      setStatus("Mot incomplet");
      return;
    }

    const guess = board[currentRow].map(c => c.char).join("");
    const guessArr = guess.split("");
    const targetArr = target.toUpperCase().split("");

    const copy = board.map(r => r.map(c => ({ ...c })));
    const keys = { ...keyStates };

    for (let i = 0; i < 5; i++) {
      const letter = guessArr[i];
      if (letter === targetArr[i]) {
        copy[currentRow][i].state = "correct";
        keys[letter] = "correct";
      } else if (targetArr.includes(letter)) {
        copy[currentRow][i].state = "present";
        if (keys[letter] !== "correct") {
          keys[letter] = "present";
        }
      } else {
        copy[currentRow][i].state = "absent";
        if (!keys[letter]) {
          keys[letter] = "absent";
        }
      }
    }

    setBoard(copy);
    setKeyStates(keys);

    if (guess.toUpperCase() === target.toUpperCase()) {
      setStatus("Bravo 🎉");
      return;
    }

    if (currentRow === 5) {
      setStatus("Perdu. Mot: " + target.toUpperCase());
      return;
    }

    setCurrentRow(currentRow + 1);
    setCurrentCol(0);
  };

  const handleKey = (key: string) => {
    if (key === "DEL") deleteLetter();
    else if (key === "RET") submitRow();
    else addLetter(key);
  };

  return {
    board,
    currentRow,
    currentCol,
    status,
    keyStates,
    handleKey
  };
}