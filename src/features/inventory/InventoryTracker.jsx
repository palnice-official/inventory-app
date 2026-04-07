import { useCallback, useEffect, useRef, useState } from "react";
import { THRESHOLD } from "./constants";
import { generateTemplate, parseCSV, parseXLSX } from "./parsers";
import {
  getAllSizes,
  getCriticalProducts,
  getCriticalRows,
  getFilteredRows,
  getLowStockProducts,
  getLowStockRows,
  getProductList,
  getProducts,
  getProductSummaries,
  getStores,
} from "./selectors";
import { loadInitialInventory, persistInventory } from "./storage";
import AlertsTab from "./components/AlertsTab";
import ByStoreTab from "./components/ByStoreTab";
import DashboardTab from "./components/DashboardTab";
import MetricCard from "./components/MetricCard";

export default function InventoryTracker() {
  const [data, setData] = useState(null);
  const [filterStore, setFilterStore] = useState("All");
  const [filterProduct, setFilterProduct] = useState("All");
  const [expandedProduct, setExpandedProduct] = useState(null);
  const [tab, setTab] = useState("dashboard");
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    (async () => {
      setData(await loadInitialInventory());
      setLoaded(true);
    })();
  }, []);

  const saveData = useCallback(async (rows) => {
    setData(rows);
    setExpandedProduct(null);
    await persistInventory(rows);
  }, []);

  const handleFile = useCallback(
    (file) => {
      if (!file) return;

      const reader = new FileReader();
      const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls");

      reader.onload = (event) => {
        const result = isExcel ? parseXLSX(event.target.result) : parseCSV(event.target.result);

        if (result?.error) {
          setError(result.error);
          return;
        }

        setError(null);
        saveData(result);
      };

      if (isExcel) {
        reader.readAsArrayBuffer(file);
      } else {
        reader.readAsText(file);
      }
    },
    [saveData]
  );

  const handleDrop = (event) => {
    event.preventDefault();
    setDragOver(false);
    handleFile(event.dataTransfer.files[0]);
  };

  const downloadTemplate = () => {
    const data = generateTemplate();
    const blob = new Blob([data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = "pretture_inventory_template.xlsx";
    anchor.click();
  };

  const selectStyle = () => ({
    border: "none",
    background: "var(--color-background-secondary)",
    borderRadius: "var(--border-radius-md)",
    padding: "6px 10px",
    fontSize: 13,
    color: "var(--color-text-primary)",
    cursor: "pointer",
  });

  const tabStyle = (active) => ({
    padding: "8px 16px",
    fontSize: 13,
    fontWeight: active ? 500 : 400,
    color: active ? "var(--color-text-primary)" : "var(--color-text-secondary)",
    background: active ? "var(--color-background-primary)" : "transparent",
    border: active ? "0.5px solid var(--color-border-tertiary)" : "0.5px solid transparent",
    borderRadius: "var(--border-radius-md)",
    cursor: "pointer",
  });

  if (!loaded) {
    return <div style={{ padding: "2rem", color: "var(--color-text-secondary)" }}>Loading...</div>;
  }

  const rows = data || [];
  const products = getProducts(rows);
  const stores = getStores(rows);
  const filteredRows = getFilteredRows(rows, filterStore, filterProduct);
  const productSummaries = getProductSummaries(filteredRows);
  const lowStockProducts = getLowStockProducts(productSummaries);
  const criticalProducts = getCriticalProducts(productSummaries);
  const lowStock = getLowStockRows(rows);
  const critical = getCriticalRows(rows);
  const productList = getProductList(rows);
  const allSizes = getAllSizes(rows);

  return (
    <div style={{ fontFamily: "var(--font-sans)", padding: "1.25rem", maxWidth: 960, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 500, margin: 0 }}>Inventory Tracker</h1>
          <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>
            Min. stock: {THRESHOLD} units per SKU per store
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={downloadTemplate}
            style={{
              fontSize: 13,
              padding: "7px 14px",
              borderRadius: "var(--border-radius-md)",
              border: "0.5px solid var(--color-border-secondary)",
              background: "var(--color-background-primary)",
              color: "var(--color-text-secondary)",
              cursor: "pointer",
            }}
          >
            Download template
          </button>
          <button
            onClick={() => fileRef.current.click()}
            style={{
              fontSize: 13,
              padding: "7px 14px",
              borderRadius: "var(--border-radius-md)",
              border: "0.5px solid var(--color-border-secondary)",
              background: "var(--color-background-primary)",
              color: "var(--color-text-primary)",
              cursor: "pointer",
            }}
          >
            Upload Excel/CSV
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: "none" }} onChange={(event) => handleFile(event.target.files[0])} />
        </div>
      </div>

      {error && (
        <div
          style={{
            background: "var(--color-background-danger)",
            color: "var(--color-text-danger)",
            borderRadius: "var(--border-radius-md)",
            padding: "10px 14px",
            fontSize: 13,
            marginBottom: "1rem",
          }}
        >
          {error}
        </div>
      )}

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        style={{
          border: `0.5px dashed ${dragOver ? "var(--color-border-info)" : "var(--color-border-secondary)"}`,
          borderRadius: "var(--border-radius-lg)",
          padding: "1rem",
          textAlign: "center",
          fontSize: 13,
          color: "var(--color-text-secondary)",
          marginBottom: "1.5rem",
          background: dragOver ? "var(--color-background-info)" : "transparent",
          transition: "all 0.15s",
        }}
      >
        Drop your Pretture export (XLSX or CSV) here, or use the Upload button above
        {rows.length > 0 && <span style={{ marginLeft: 8, color: "var(--color-text-success)" }}>- {rows.length} records loaded</span>}
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <MetricCard label="Products" value={productSummaries.length} sub={`across ${new Set(filteredRows.map((row) => row.store)).size} stores`} />
        <MetricCard
          label="Low stock"
          value={lowStockProducts.length}
          sub="product totals below 5"
          accent={lowStockProducts.length > 0 ? "var(--color-text-warning)" : undefined}
        />
        <MetricCard
          label="Critical"
          value={criticalProducts.length}
          sub="product totals below 3"
          accent={criticalProducts.length > 0 ? "var(--color-text-danger)" : undefined}
        />
        <MetricCard label="Healthy" value={productSummaries.length - lowStockProducts.length} sub="product totals at or above 5" accent="var(--color-text-success)" />
      </div>

      <div
        style={{
          display: "flex",
          gap: 6,
          marginBottom: "1.25rem",
          background: "var(--color-background-secondary)",
          padding: 4,
          borderRadius: "var(--border-radius-md)",
          width: "fit-content",
        }}
      >
        {["dashboard", "alerts", "by store"].map((item) => (
          <button key={item} style={tabStyle(tab === item)} onClick={() => setTab(item)}>
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>

      {tab === "dashboard" && (
        <DashboardTab
          filterStore={filterStore}
          filterProduct={filterProduct}
          stores={stores}
          products={products}
          productSummaries={productSummaries}
          expandedProduct={expandedProduct}
          setExpandedProduct={setExpandedProduct}
          selectStyle={selectStyle}
          setFilterStore={setFilterStore}
          setFilterProduct={setFilterProduct}
        />
      )}

      {tab === "alerts" && <AlertsTab lowStock={lowStock} critical={critical} />}

      {tab === "by store" && <ByStoreTab rows={rows} productList={productList} allSizes={allSizes} />}

      <p style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: "2rem", textAlign: "center" }}>
        Pretture data loaded from your source file or uploaded export
      </p>
    </div>
  );
}
