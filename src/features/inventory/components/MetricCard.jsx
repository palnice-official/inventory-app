export default function MetricCard({ label, value, sub, accent }) {
  return (
    <div
      style={{
        background: "var(--color-background-secondary)",
        borderRadius: "var(--border-radius-lg)",
        padding: "1rem 1.25rem",
        flex: 1,
        minWidth: 120,
      }}
    >
      <p
        style={{
          fontSize: 12,
          color: "var(--color-text-secondary)",
          margin: "0 0 6px",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {label}
      </p>
      <p style={{ fontSize: 28, fontWeight: 500, margin: 0, color: accent || "var(--color-text-primary)" }}>{value}</p>
      {sub && <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>{sub}</p>}
    </div>
  );
}
