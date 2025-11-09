// src/lib/api.ts
export const API_BASE =
  import.meta.env.VITE_API_BASE || "https://example.com/api";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Erreur API");
  }
  return res.json() as Promise<T>;
}

export async function getToday(lang: string) {
  const res = await fetch(`${API_BASE}/today?lang=${lang}`);
  return handle<{ word: string }>(res);
}

export async function submitScore(payload: {
  lang: string;
  tries: number;
  duration_ms: number;
  token?: string;
}) {
  const res = await fetch(`${API_BASE}/submit-score`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(payload.token ? { Authorization: `Bearer ${payload.token}` } : {})
    },
    body: JSON.stringify(payload)
  });
  return handle<{ ok: boolean }>(res);
}

export async function getLeaderboard(lang: string) {
  const res = await fetch(`${API_BASE}/leaderboard?lang=${lang}`);
  return handle<
    Array<{ id: string; pseudo?: string; tries: number; duration_ms: number }>
  >(res);
}