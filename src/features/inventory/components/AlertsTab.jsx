import StatusBadge from "./StatusBadge";

export default function AlertsTab({ lowStock, critical }) {
  const warningRows = lowStock.filter((row) => row.qty >= 3);

  return (
    <div>
      {lowStock.length === 0 ? (
        <div
          style={{
            padding: "2rem",
            textAlign: "center",
            color: "var(--color-text-success)",
            background: "var(--color-background-success)",
            borderRadius: "var(--border-radius-lg)",
            fontSize: 14,
          }}
        >
          All inventory levels are healthy. No alerts.
        </div>
      ) : (
        <div>
          {critical.length > 0 && (
            <div style={{ marginBottom: "1.25rem" }}>
              <p style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-danger)", margin: "0 0 8px" }}>
                Critical - below 3 units ({critical.length})
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {critical.map((row, index) => (
                  <div
                    key={`${row.product}-${row.size}-${row.store}-${index}`}
                    style={{
                      background: "var(--color-background-danger)",
                      border: "0.5px solid var(--color-border-danger)",
                      borderRadius: "var(--border-radius-md)",
                      padding: "10px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 500, fontSize: 14, color: "var(--color-text-danger)" }}>{row.product}</span>
                      <span style={{ fontSize: 13, color: "var(--color-text-danger)", marginLeft: 8, opacity: 0.8 }}>
                        Size {row.size} - {row.store}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <StatusBadge qty={row.qty} />
                      <span style={{ fontSize: 12, color: "var(--color-text-danger)" }}>Raise MO now</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {warningRows.length > 0 && (
            <div>
              <p style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-warning)", margin: "0 0 8px" }}>
                Low stock - 3 to 4 units ({warningRows.length})
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {warningRows.map((row, index) => (
                  <div
                    key={`${row.product}-${row.size}-${row.store}-${index}`}
                    style={{
                      background: "var(--color-background-warning)",
                      border: "0.5px solid var(--color-border-warning)",
                      borderRadius: "var(--border-radius-md)",
                      padding: "10px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 500, fontSize: 14, color: "var(--color-text-warning)" }}>{row.product}</span>
                      <span style={{ fontSize: 13, color: "var(--color-text-warning)", marginLeft: 8, opacity: 0.8 }}>
                        Size {row.size} - {row.store}
                      </span>
                    </div>
                    <StatusBadge qty={row.qty} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
