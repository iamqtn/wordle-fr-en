export default function ModeCard({
  title,
  subtitle,
  icon,
  onClick
}: {
  title: string;
  subtitle?: string;
  icon?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background: "rgba(255,255,255,0.95)",
        borderRadius: 18,
        padding: 16,
        display: "flex",
        gap: 14,
        alignItems: "center",
        cursor: "pointer",
        boxShadow: "0 6px 20px rgba(0,0,0,0.08)"
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: "50%",
          background: "rgba(14,165,233,0.15)",
          display: "grid",
          placeItems: "center",
          fontSize: 22
        }}
      >
        {icon ? icon : "🎮"}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, color: "#020617" }}>{title}</div>
        {subtitle ? (
          <div style={{ fontSize: 12, opacity: 0.6 }}>{subtitle}</div>
        ) : null}
      </div>
      <div style={{ opacity: 0.4 }}>{">"}</div>
    </div>
  );
}