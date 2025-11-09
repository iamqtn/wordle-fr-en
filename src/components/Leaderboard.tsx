import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../store/AuthContext";

type LeaderboardRow = {
  id: string;
  user_id: string;
  score: number;
  attempts: number;
  time_ms: number;
  day: string;
  profiles?: {
    username: string | null;
  } | null;
};

export default function Leaderboard({ day }: { day: string }) {
  const { user } = useAuth();
  const [top, setTop] = useState<LeaderboardRow[]>([]);
  const [me, setMe] = useState<LeaderboardRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      // 1. récupérer le top 10
      const { data: topData } = await supabase
        .from("leaderboard")
        .select(
          "id, user_id, score, attempts, time_ms, day, profiles ( username )"
        )
        .eq("day", day)
        .order("score", { ascending: true })
        .limit(10);

      // normalisation : parfois Supabase renvoie profiles comme array
      const normalizedTop: LeaderboardRow[] =
        (topData || []).map((row: any) => {
          let profileObj: { username: string | null } | null = null;
          if (row.profiles) {
            // si c'est un tableau
            if (Array.isArray(row.profiles)) {
              profileObj = row.profiles[0] ?? null;
            } else {
              profileObj = row.profiles;
            }
          }
          return {
            id: row.id,
            user_id: row.user_id,
            score: row.score,
            attempts: row.attempts,
            time_ms: row.time_ms,
            day: row.day,
            profiles: profileObj
          };
        });

      setTop(normalizedTop);

      // 2. ma ligne à moi
      if (user) {
        const { data: myData } = await supabase
          .from("leaderboard")
          .select(
            "id, user_id, score, attempts, time_ms, day, profiles ( username )"
          )
          .eq("day", day)
          .eq("user_id", user.id)
          .maybeSingle();

        if (myData) {
          let profileObj: { username: string | null } | null = null;
          if (myData.profiles) {
            if (Array.isArray(myData.profiles)) {
              profileObj = myData.profiles[0] ?? null;
            } else {
              profileObj = myData.profiles;
            }
          }

          setMe({
            id: myData.id,
            user_id: myData.user_id,
            score: myData.score,
            attempts: myData.attempts,
            time_ms: myData.time_ms,
            day: myData.day,
            profiles: profileObj
          });
        } else {
          setMe(null);
        }
      } else {
        setMe(null);
      }

      setLoading(false);
    };

    load();
  }, [day, user]);

  return (
    <div
      style={{
        background: "rgba(0,0,0,0.35)",
        backdropFilter: "blur(12px)",
        borderRadius: 16,
        padding: 14,
        width: "100%",
        maxWidth: 360
      }}
    >
      <h3 style={{ marginTop: 0, color: "white" }}>Classement du jour</h3>
      <p style={{ marginTop: 0, color: "rgba(255,255,255,0.6)" }}>{day}</p>

      {loading ? (
        <p style={{ color: "white" }}>Chargement…</p>
      ) : top.length === 0 ? (
        <p style={{ opacity: 0.7, color: "white" }}>Pas encore de parties.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {top.map((e, i) => (
            <div
              key={e.id}
              style={{
                display: "flex",
                gap: 8,
                alignItems: "center",
                fontSize: "0.9rem",
                color: "white"
              }}
            >
              <span style={{ width: 20, opacity: 0.7 }}>{i + 1}.</span>
              <span style={{ flex: 1 }}>
                {e.profiles?.username ?? "Joueur"}
              </span>
              <span>{e.attempts} essais</span>
              <span style={{ opacity: 0.7 }}>
                {(e.time_ms / 1000).toFixed(1)}s
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ta ligne si tu n'es pas dans le top */}
      {!loading && me && !top.find(t => t.user_id === me.user_id) && (
        <>
          <hr style={{ borderColor: "rgba(255,255,255,0.12)" }} />
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              fontSize: "0.9rem",
              color: "white",
              background: "rgba(255,255,255,0.08)",
              borderRadius: 10,
              padding: "4px 6px"
            }}
          >
            <span style={{ width: 20, opacity: 0.7 }}>…</span>
            <span style={{ flex: 1 }}>
              {me.profiles?.username ?? "Toi"}
            </span>
            <span>{me.attempts} essais</span>
            <span style={{ opacity: 0.7 }}>
              {(me.time_ms / 1000).toFixed(1)}s
            </span>
          </div>
        </>
      )}
    </div>
  );
}