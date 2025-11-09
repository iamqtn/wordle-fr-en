// src/store/useAuthStore.ts
import { useState } from "react";

export function useAuthStore() {
  const [pseudo, setPseudo] = useState(
    () => localStorage.getItem("pseudo") || ""
  );
  const [preferredLang, setPreferredLang] = useState<
    "fr" | "en" | ""
  >(() => (localStorage.getItem("preferredLang") as "fr" | "en") || "fr");

  const save = (p: string, lang: "fr" | "en") => {
    setPseudo(p);
    setPreferredLang(lang);
    localStorage.setItem("pseudo", p);
    localStorage.setItem("preferredLang", lang);
  };

  return {
    pseudo,
    preferredLang,
    save
  };
}