import React from "react";
import "./Background.css"; // optionnel si tu veux séparer

type BackgroundVariant = "onboarding" | "home" | "game";

export default function Background({
  variant = "home",
  children
}: {
  variant?: BackgroundVariant;
  children?: React.ReactNode;
}) {
  const bgMap: Record<BackgroundVariant, string> = {
    onboarding: "/bg_onboarding.png",
    home: "/bg_home.png",
    game: "/bg_game.png"
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: `url(${bgMap[variant]})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
      {/* voile léger pour lisibilité */}
      <div
        style={{
          minHeight: "100vh",
          background: "rgba(0,0,0,0.15)"
        }}
      >
        {children}
      </div>
    </div>
  );
}