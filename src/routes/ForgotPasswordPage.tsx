import React, { useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../lib/supabaseClient";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErr("");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/login"
    });

    if (error) {
      setErr(error.message);
    } else {
      setMsg("Mail envoyé (si le compte existe).");
    }
  };

  return (
    <div className="full-bg onboarding">
      <div className="auth-card">
        <h1>Mot de passe oublié</h1>
        <form onSubmit={onSubmit}>
          <input
            type="email"
            placeholder="Ton email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          {err && <p className="error">{err}</p>}
          {msg && <p className="success">{msg}</p>}
          <button type="submit">Envoyer</button>
        </form>
      </div>
    </div>
  );
}