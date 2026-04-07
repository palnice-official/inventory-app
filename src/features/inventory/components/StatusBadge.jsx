import { THRESHOLD } from "../constants";

export default function StatusBadge({ qty }) {
  const ok = qty >= THRESHOLD;
  const warn = qty >= 3 && qty < THRESHOLD;
  const background = ok
    ? "var(--color-background-success)"
    : warn
      ? "var(--color-background-warning)"
      : "var(--color-background-danger)";
  const color = ok ? "var(--color-text-success)" : warn ? "var(--color-text-warning)" : "var(--color-text-danger)";

  return (
    <span
      style={{
        background,
        color,
        borderRadius: 6,
        padding: "2px 8px",
        fontSize: 13,
        fontWeight: 500,
        minWidth: 28,
        display: "inline-block",
        textAlign: "center",
      }}
    >
      {qty}
    </span>
  );
}
