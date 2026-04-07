import { THRESHOLD, STORES } from "../constants";
import StatusBadge from "./StatusBadge";

export default function ByStoreTab({ rows, productList, allSizes }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {STORES.filter((store) => rows.some((row) => row.store === store)).map((store) => {
        const storeRows = rows.filter((row) => row.store === store);
        const storeLow = storeRows.filter((row) => row.qty < THRESHOLD);

        return (
          <div
            key={store}
            style={{
              background: "var(--color-background-primary)",
              border: "0.5px solid var(--color-border-tertiary)",
              borderRadius: "var(--border-radius-lg)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "12px 16px",
                borderBottom: "0.5px solid var(--color-border-tertiary)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontWeight: 500, fontSize: 15 }}>{store}</span>
              <div style={{ display: "flex", gap: 8 }}>
                <span
                  style={{
                    fontSize: 12,
                    background: "var(--color-background-secondary)",
                    padding: "3px 10px",
                    borderRadius: 20,
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {storeRows.length} SKUs
                </span>
                {storeLow.length > 0 && (
                  <span
                    style={{
                      fontSize: 12,
                      background: "var(--color-background-danger)",
                      padding: "3px 10px",
                      borderRadius: 20,
                      color: "var(--color-text-danger)",
                    }}
                  >
                    {storeLow.length} low
                  </span>
                )}
              </div>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "var(--color-background-secondary)" }}>
                    <th style={{ padding: "8px 14px", textAlign: "left", fontWeight: 500, color: "var(--color-text-secondary)" }}>Product</th>
                    {allSizes.filter((size) => storeRows.some((row) => row.size === size)).map((size) => (
                      <th
                        key={size}
                        style={{ padding: "8px 10px", textAlign: "center", fontWeight: 500, color: "var(--color-text-secondary)", minWidth: 50 }}
                      >
                        {size}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {productList.filter((product) => storeRows.some((row) => row.product === product)).map((product) => (
                    <tr key={`${store}-${product}`} style={{ borderTop: "0.5px solid var(--color-border-tertiary)" }}>
                      <td style={{ padding: "9px 14px", fontWeight: 400 }}>{product}</td>
                      {allSizes.filter((size) => storeRows.some((row) => row.size === size)).map((size) => {
                        const row = storeRows.find((item) => item.product === product && item.size === size);
                        return (
                          <td key={`${store}-${product}-${size}`} style={{ padding: "9px 10px", textAlign: "center" }}>
                            {row ? <StatusBadge qty={row.qty} /> : <span style={{ color: "var(--color-text-secondary)", fontSize: 12 }}>-</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
