// src/store/AuthContext.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "../lib/supabaseClient";

type Lang = "fr" | "en";

type AuthContextType = {
  user: any;
  loading: boolean;
  pseudo: string;
  preferredLang: Lang;
  saveProfile: (pseudo: string, lang: Lang) => Promise<void> | void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  pseudo: "",
  preferredLang: "fr",
  saveProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // valeurs locales (pour affichage rapide)
  const [pseudo, setPseudo] = useState(
    () => localStorage.getItem("pseudo") || ""
  );
  const [preferredLang, setPreferredLang] = useState<Lang>(
    () => (localStorage.getItem("preferredLang") as Lang) || "fr"
  );

  // au montage : récupérer la session + le profil
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      const sessUser = data.session?.user ?? null;
      setUser(sessUser);
      setLoading(false);

      // si on est connecté, on va chercher le profil
      if (sessUser) {
        const { data: profileData, error } = await supabase
          .from("profiles")
          .select("username, preferred_lang")
          .eq("id", sessUser.id)
          .maybeSingle();

        if (!error && profileData) {
          const username = profileData.username ?? "";
          const lang = (profileData.preferred_lang as Lang) ?? "fr";

          setPseudo(username);
          setPreferredLang(lang);

          localStorage.setItem("pseudo", username);
          localStorage.setItem("preferredLang", lang);
        }
      }
    };

    init();

    // écouter les changements de session (login/logout)
    const { data: sub } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const sessUser = session?.user ?? null;
        setUser(sessUser);

        if (sessUser) {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("username, preferred_lang")
            .eq("id", sessUser.id)
            .maybeSingle();

          if (profileData) {
            const username = profileData.username ?? "";
            const lang = (profileData.preferred_lang as Lang) ?? "fr";

            setPseudo(username);
            setPreferredLang(lang);
            localStorage.setItem("pseudo", username);
            localStorage.setItem("preferredLang", lang);
          }
        } else {
          // déconnexion
          setPseudo("");
          setPreferredLang("fr");
          localStorage.removeItem("pseudo");
          // on garde preferredLang si tu veux, sinon tu le vires aussi
        }
      }
    );

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  // appelée depuis OnboardingPage
  const saveProfile = async (p: string, lang: Lang) => {
    setPseudo(p);
    setPreferredLang(lang);
    localStorage.setItem("pseudo", p);
    localStorage.setItem("preferredLang", lang);

    // si pas connecté (cas dev), on s’arrête là
    if (!user) return;

    // on pousse dans Supabase
    await supabase.from("profiles").upsert({
      id: user.id,
      username: p,
      preferred_lang: lang,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        pseudo,
        preferredLang,
        saveProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);