import React, { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext";

export default function OnboardingPage() {
  const [pseudo, setPseudo] = useState("");
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const navigate = useNavigate();
  const { saveProfile } = useAuth();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pseudo.trim()) return;

    // on enregistre dans le contexte + localStorage
    saveProfile(pseudo.trim(), lang);

    navigate("/"); // ou "/home" selon ta route
  };

  return (
    <div className="full-bg onboarding">
      <div className="auth-card">
        <h1>Bienvenue 👋</h1>
        <p>Choisis ton pseudo et ta langue de jeu.</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Ton pseudo"
            value={pseudo}
            onChange={(e) => setPseudo(e.target.value)}
            required
          />

          <div className="lang-picker" style={{ display: "flex", gap: "10px", marginBottom: "14px" }}>
            <label>
              <input
                type="radio"
                name="lang"
                value="fr"
                checked={lang === "fr"}
                onChange={() => setLang("fr")}
              />{" "}
              Français 🇫🇷
            </label>
            <label>
              <input
                type="radio"
                name="lang"
                value="en"
                checked={lang === "en"}
                onChange={() => setLang("en")}
              />{" "}
              English 🇬🇧
            </label>
          </div>

          <button type="submit">Continuer</button>
        </form>
      </div>
    </div>
  );
}