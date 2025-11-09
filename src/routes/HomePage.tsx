import { useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext";
import { supabase } from "../lib/supabaseClient";

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pseudo = localStorage.getItem("pseudo") || "Joueur";

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="full-bg home">
      <div className="home-top">
        <h1>Wordle FR/EN</h1>
        <p>Salut, {pseudo}</p>
        <button onClick={logout} className="logout-btn">
          Déconnexion
        </button>
      </div>

      <div className="home-cards">
        <div className="home-card" onClick={() => navigate("/game?mode=casual")}>
          <h2>Casual</h2>
          <p>Entraîne-toi librement</p>
        </div>
        <div className="home-card" onClick={() => navigate("/game?mode=daily")}>
          <h2>Daily</h2>
          <p>Classement + chrono</p>
        </div>
      </div>
    </div>
  );
}