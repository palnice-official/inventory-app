import { Fragment } from "react";
import { THRESHOLD } from "../constants";
import StatusBadge from "./StatusBadge";

export default function DashboardTab({
  filterStore,
  filterProduct,
  stores,
  products,
  productSummaries,
  expandedProduct,
  setExpandedProduct,
  selectStyle,
  setFilterStore,
  setFilterProduct,
}) {
  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: "1rem", flexWrap: "wrap", alignItems: "center" }}>
        <select style={selectStyle()} value={filterStore} onChange={(event) => setFilterStore(event.target.value)}>
          {stores.map((store) => (
            <option key={store}>{store}</option>
          ))}
        </select>
        <select style={selectStyle()} value={filterProduct} onChange={(event) => setFilterProduct(event.target.value)}>
          {products.map((product) => (
            <option key={product}>{product}</option>
          ))}
        </select>
        <span style={{ fontSize: 13, color: "var(--color-text-secondary)", marginLeft: "auto" }}>{productSummaries.length} products</span>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "0.5px solid var(--color-border-secondary)" }}>
              {["Product", "Sizes", "Total Stock", "Status"].map((header) => (
                <th
                  key={header}
                  style={{ textAlign: "left", padding: "8px 12px", color: "var(--color-text-secondary)", fontWeight: 500, whiteSpace: "nowrap" }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {productSummaries.length === 0 && (
              <tr>
                <td colSpan={4} style={{ padding: "2rem", textAlign: "center", color: "var(--color-text-secondary)" }}>
                  No records match the filters.
                </td>
              </tr>
            )}
            {productSummaries.map((item) => {
              const isExpanded = expandedProduct === item.product;
              const background =
                item.qty < 3
                  ? "var(--color-background-danger)"
                  : item.qty < THRESHOLD
                    ? "var(--color-background-warning)"
                    : "transparent";

              return (
                <Fragment key={item.product}>
                  <tr
                    onClick={() => setExpandedProduct(isExpanded ? null : item.product)}
                    style={{ borderBottom: "0.5px solid var(--color-border-tertiary)", background, cursor: "pointer" }}
                  >
                    <td style={{ padding: "9px 12px", fontWeight: 400 }}>
                      <span style={{ marginRight: 8, color: "var(--color-text-secondary)" }}>{isExpanded ? "v" : ">"}</span>
                      {item.product}
                    </td>
                    <td style={{ padding: "9px 12px", color: "var(--color-text-secondary)" }}>{item.sizeEntries.length} sizes</td>
                    <td style={{ padding: "9px 12px" }}>
                      <StatusBadge qty={item.qty} />
                    </td>
                    <td
                      style={{
                        padding: "9px 12px",
                        color:
                          item.qty < 3
                            ? "var(--color-text-danger)"
                            : item.qty < THRESHOLD
                              ? "var(--color-text-warning)"
                              : "var(--color-text-success)",
                        fontSize: 12,
                      }}
                    >
                      {item.qty < 3 ? "Critical total stock" : item.qty < THRESHOLD ? "Low total stock" : "Healthy"}
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr style={{ borderBottom: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                      <td colSpan={4} style={{ padding: "12px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {item.sizeEntries.map(({ size, qty }) => (
                            <div
                              key={`${item.product}-${size}`}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "8px 10px",
                                borderRadius: "var(--border-radius-md)",
                                background: "var(--color-background-primary)",
                              }}
                            >
                              <span style={{ fontSize: 13 }}>
                                {item.product} - {size} has {qty}
                              </span>
                              <StatusBadge qty={qty} />
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
