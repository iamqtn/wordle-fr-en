import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import GameBoard from "../components/GameBoard";
import Keyboard from "../components/Keyboard";
import Leaderboard from "../components/Leaderboard";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../store/AuthContext";

// types de la grille
type CellState = "empty" | "correct" | "present" | "absent";

type Cell = {
  char: string;
  state: CellState;
};

// mots temporaires
const FR_TARGET = "HEURE";
const EN_TARGET = "APPLE";

export default function GamePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const params = new URLSearchParams(location.search);
  const mode = params.get("mode") === "daily" ? "daily" : "casual";

  const lang = (localStorage.getItem("preferredLang") as "fr" | "en") || "fr";
  const target = lang === "fr" ? FR_TARGET : EN_TARGET;

  const makeEmptyRow = (): Cell[] =>
    Array.from({ length: 5 }, () => ({ char: "", state: "empty" as CellState }));

  const [board, setBoard] = useState<Cell[][]>(
    Array.from({ length: 6 }, () => makeEmptyRow())
  );
  const [curRow, setCurRow] = useState(0);
  const [curCol, setCurCol] = useState(0);
  const [status, setStatus] = useState("");
  const [keyStates, setKeyStates] = useState<Record<string, CellState>>({});

  // chrono (daily seulement)
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  // overlay leaderboard
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // démarrer le chrono
  useEffect(() => {
    if (mode !== "daily") return;
    const start = Date.now();
    setStartTime(start);
    const timer = setInterval(() => {
      setElapsed(Date.now() - start);
    }, 1000);
    return () => clearInterval(timer);
  }, [mode]);

  const elapsedStr = useMemo(() => {
    const s = Math.floor(elapsed / 1000);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  }, [elapsed]);

  // jour du leaderboard (yyyy-mm-dd)
  const today = new Date().toISOString().slice(0, 10);

  // envoi du score quand on gagne le daily
  const submitDailyScore = async (attempts: number, timeMs: number) => {
    if (!user) return; // pas connecté => on ne pousse pas
    // score simple : moins c'est petit, mieux c'est
    const score = attempts * 1000 + timeMs;

    await supabase.from("leaderboard").upsert({
      user_id: user.id,
      score,
      attempts,
      time_ms: timeMs,
      won: true,
      day: today
    });
  };

  const handleKey = async (key: string) => {
    // suppression
    if (key === "DEL") {
      if (curCol > 0) {
        const next = board.map(row => row.map(cell => ({ ...cell })));
        next[curRow][curCol - 1].char = "";
        setBoard(next);
        setCurCol(curCol - 1);
      }
      return;
    }

    // validation
    if (key === "RET") {
      if (curCol < 5) {
        setStatus("Mot incomplet");
        return;
      }

      const guess = board[curRow].map(c => c.char).join("").toUpperCase();
      const targetArr = target.toUpperCase().split("");
      const guessArr = guess.split("");

      const next = board.map(row => row.map(cell => ({ ...cell })));
      const nextKeyStates: Record<string, CellState> = { ...keyStates };

      for (let i = 0; i < 5; i++) {
        const letter = guessArr[i];
        if (letter === targetArr[i]) {
          next[curRow][i].state = "correct";
          nextKeyStates[letter] = "correct";
        } else if (targetArr.includes(letter)) {
          next[curRow][i].state = "present";
          if (nextKeyStates[letter] !== "correct") {
            nextKeyStates[letter] = "present";
          }
        } else {
          next[curRow][i].state = "absent";
          if (!nextKeyStates[letter]) {
            nextKeyStates[letter] = "absent";
          }
        }
      }

      setBoard(next);
      setKeyStates(nextKeyStates);

      // victoire
      if (guess === target.toUpperCase()) {
        setStatus("Bravo 🎉");
        // daily => on enregistre le score
        if (mode === "daily") {
          const timeMs = startTime ? Date.now() - startTime : 0;
          const attempts = curRow + 1;
          await submitDailyScore(attempts, timeMs);
          // on peut même ouvrir le leaderboard direct
          setShowLeaderboard(true);
        }
      } else if (curRow === 5) {
        setStatus("Perdu. Mot: " + target.toUpperCase());
      } else {
        setCurRow(curRow + 1);
        setCurCol(0);
      }

      return;
    }

    // lettre
    if (curCol >= 5) return;
    const next = board.map(row => row.map(cell => ({ ...cell })));
    next[curRow][curCol].char = key.toUpperCase();
    setBoard(next);
    setCurCol(curCol + 1);
  };

  return (
    <div className="full-bg game">
      <div className="game-header">
        <button onClick={() => navigate(-1)} className="back-btn">
          ←
        </button>
        <h2>{mode === "daily" ? "Daily" : "Casual"}</h2>
        {mode === "daily" ? (
          <div className="right-actions">
            <span className="timer">⏱ {elapsedStr}</span>
            <button
              onClick={() => setShowLeaderboard(true)}
              className="lb-btn"
            >
              Classement
            </button>
          </div>
        ) : (
          <span />
        )}
      </div>

      <GameBoard board={board} />
      <Keyboard onKey={handleKey} keyStates={keyStates} />

      {status && <p className="status">{status}</p>}

      {showLeaderboard && (
        <div className="lb-overlay">
          <Leaderboard day={today} />
          <button onClick={() => setShowLeaderboard(false)} className="lb-close">
            Fermer
          </button>
        </div>
      )}
    </div>
  );
}