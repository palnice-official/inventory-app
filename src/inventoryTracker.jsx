import { Fragment, useState, useEffect, useRef, useCallback } from "react";
import * as XLSX from "xlsx";
import prettureSourceFile from "./pretture_data.xlsx";

const THRESHOLD = 5;
const STORES = ["Delhi Factory", "Delhi Store", "Gurugram", "Mumbai", "Bangalore"];

const SAMPLE_DATA = [
  ...["XS","S","M","L","XL"].flatMap(size => [
    { product: "Pink Kurta Set", size, store: "Delhi Factory", qty: Math.floor(Math.random()*8)+3 },
    { product: "Pink Kurta Set", size, store: "Delhi Store",   qty: size === "S" ? 3 : Math.floor(Math.random()*6)+4 },
    { product: "Pink Kurta Set", size, store: "Gurugram",      qty: size === "M" ? 2 : Math.floor(Math.random()*6)+4 },
    { product: "Pink Kurta Set", size, store: "Mumbai",        qty: size === "XL"? 1 : Math.floor(Math.random()*6)+4 },
    { product: "Pink Kurta Set", size, store: "Bangalore",     qty: Math.floor(Math.random()*6)+4 },
  ]),
  ...["XS","S","M","L","XL"].flatMap(size => [
    { product: "Blue Salwar Suit", size, store: "Delhi Factory", qty: Math.floor(Math.random()*8)+3 },
    { product: "Blue Salwar Suit", size, store: "Delhi Store",   qty: Math.floor(Math.random()*6)+4 },
    { product: "Blue Salwar Suit", size, store: "Gurugram",      qty: size === "L" ? 4 : Math.floor(Math.random()*6)+5 },
    { product: "Blue Salwar Suit", size, store: "Mumbai",        qty: Math.floor(Math.random()*6)+4 },
    { product: "Blue Salwar Suit", size, store: "Bangalore",     qty: size === "XS"? 2 : Math.floor(Math.random()*6)+4 },
  ]),
  ...["S","M","L","XL"].flatMap(size => [
    { product: "Green Anarkali", size, store: "Delhi Factory", qty: Math.floor(Math.random()*8)+3 },
    { product: "Green Anarkali", size, store: "Delhi Store",   qty: Math.floor(Math.random()*6)+4 },
    { product: "Green Anarkali", size, store: "Gurugram",      qty: Math.floor(Math.random()*6)+4 },
    { product: "Green Anarkali", size, store: "Mumbai",        qty: size === "M" ? 3 : Math.floor(Math.random()*6)+4 },
    { product: "Green Anarkali", size, store: "Bangalore",     qty: size === "S" ? 4 : Math.floor(Math.random()*6)+5 },
  ]),
];

function parseXLSX(data) {
  const workbook = XLSX.read(data, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });

  if (matrix.length === 0) return { error: "The Excel file is empty." };

  const normalizeHeader = (value) =>
    String(value || "").toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
  const normalizeCell = (value) => String(value || "").trim();
  const parseQty = (value) => {
    const numeric = Number(String(value ?? "").replace(/,/g, "").trim());
    return Number.isFinite(numeric) ? numeric : NaN;
  };
  const includesAny = (value, keys) => keys.some(key => value.includes(normalizeHeader(key)));

  const headerGroups = {
    product: ["product_name", "product", "name", "style_code", "style", "item", "sku_code"],
    size: ["size", "variant"],
    store: ["store", "location_name", "location", "warehouse", "branch"],
    qty: ["qty", "quantity", "stock", "count", "pieces", "closing_stock"],
  };

  const scoreHeaderRow = (row) => {
    const normalized = row.map(normalizeHeader);
    return Object.values(headerGroups).reduce((score, keys) => (
      score + (normalized.some(cell => includesAny(cell, keys)) ? 1 : 0)
    ), 0);
  };

  let headerIndex = -1;
  let bestScore = -1;

  for (let i = 0; i < Math.min(matrix.length, 25); i++) {
    const score = scoreHeaderRow(matrix[i]);
    if (score > bestScore) {
      bestScore = score;
      headerIndex = i;
    }
  }

  if (bestScore < 4) {
    return { error: "Could not find required columns (Product, Size, Store, Quantity). Please check headers." };
  }

  const headers = matrix[headerIndex].map(normalizeHeader);
  const findIndex = (...keys) => headers.findIndex(h => includesAny(h, keys));

  const productIndex = findIndex(...headerGroups.product);
  const styleIndex = findIndex("style_code", "style");
  const skuIndex = findIndex("sku_code", "sku");
  const sizeIndex = findIndex(...headerGroups.size);
  const storeIndex = findIndex(...headerGroups.store);
  const qtyIndex = findIndex(...headerGroups.qty);

  if ([sizeIndex, storeIndex, qtyIndex].some(index => index === -1) || (productIndex === -1 && styleIndex === -1 && skuIndex === -1)) {
    return { error: "Could not find required columns (Product, Size, Store, Quantity). Please check headers." };
  }

  const rows = matrix
    .slice(headerIndex + 1)
    .map((row) => {
      const product = normalizeCell(row[styleIndex]) || normalizeCell(row[productIndex]) || normalizeCell(row[skuIndex]);
      const size = normalizeCell(row[sizeIndex]);
      const store = normalizeCell(row[storeIndex]);
      const qty = parseQty(row[qtyIndex]);

      if (!product || !size || !store || Number.isNaN(qty)) return null;

      return { product, size, store, qty };
    })
    .filter(Boolean);

  return rows.length > 0 ? rows : { error: "No valid data found in Excel." };
}

function parseCSV(text) {
  const lines = text.trim().split("\n").filter(l => l.trim());
  if (lines.length < 2) return null;
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/\s+/g,"_").replace(/[^a-z_]/g,""));
  const find = (...keys) => headers.findIndex(h => keys.some(k => h.includes(k)));
  const pi = find("product","name","style","item", "style_code");
  const si = find("size","variant");
  const li = find("store","location","warehouse","branch", "location_name");
  const qi = find("qty","quantity","stock","count","pieces", "closing_stock");
  if ([pi,si,li,qi].some(i => i === -1)) return { error: "Could not find required columns (Product, Size, Store, Quantity). Please use the template." };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map(c => c.trim().replace(/^"|"$/g,""));
    const qty = parseInt(cols[qi]);
    if (isNaN(qty)) continue;
    rows.push({ product: cols[pi], size: cols[si], store: cols[li], qty });
  }
  return rows.length > 0 ? rows : { error: "No valid rows found in CSV." };
}

function generateTemplate() {
  const data = [
    { "Product Name": "Pink Kurta Set", "Size": "S", "Store": "Mumbai", "Quantity": 3 },
    { "Product Name": "Pink Kurta Set", "Size": "M", "Store": "Mumbai", "Quantity": 7 },
    { "Product Name": "Blue Salwar Suit", "Size": "L", "Store": "Bangalore", "Quantity": 2 },
  ];
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Inventory");
  return XLSX.write(workbook, { bookType: "xlsx", type: "array" });
}

function StatusBadge({ qty }) {
  const ok = qty >= THRESHOLD;
  const warn = qty >= 3 && qty < THRESHOLD;
  const bg = ok ? "var(--color-background-success)" : warn ? "var(--color-background-warning)" : "var(--color-background-danger)";
  const col = ok ? "var(--color-text-success)" : warn ? "var(--color-text-warning)" : "var(--color-text-danger)";
  return (
    <span style={{ background: bg, color: col, borderRadius: 6, padding: "2px 8px", fontSize: 13, fontWeight: 500, minWidth: 28, display:"inline-block", textAlign:"center" }}>
      {qty}
    </span>
  );
}

function MetricCard({ label, value, sub, accent }) {
  return (
    <div style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-lg)", padding: "1rem 1.25rem", flex: 1, minWidth: 120 }}>
      <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
      <p style={{ fontSize: 28, fontWeight: 500, margin: 0, color: accent || "var(--color-text-primary)" }}>{value}</p>
      {sub && <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "4px 0 0" }}>{sub}</p>}
    </div>
  );
}

export default function App() {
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
      try {
        const res = await window.storage.get("inventory_data");
        if (res && res.value) setData(JSON.parse(res.value));
        else {
          const response = await fetch(prettureSourceFile);
          const buffer = await response.arrayBuffer();
          const parsed = parseXLSX(buffer);
          setData(parsed?.error ? SAMPLE_DATA : parsed);
        }
      } catch { setData(SAMPLE_DATA); }
      setLoaded(true);
    })();
  }, []);

  const saveData = useCallback(async (rows) => {
    setData(rows);
    try { await window.storage.set("inventory_data", JSON.stringify(rows)); } catch {}
  }, []);

  const handleFile = useCallback((file) => {
    if (!file) return;
    const reader = new FileReader();
    const isExcel = file.name.endsWith(".xlsx") || file.name.endsWith(".xls");
    
    reader.onload = (e) => {
      let result;
      if (isExcel) {
        result = parseXLSX(e.target.result);
      } else {
        result = parseCSV(e.target.result);
      }

      if (result?.error) { setError(result.error); return; }
      setError(null);
      saveData(result);
    };

    if (isExcel) {
      reader.readAsArrayBuffer(file);
    } else {
      reader.readAsText(file);
    }
  }, [saveData]);

  const handleDrop = (e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); };

  const downloadTemplate = () => {
    const data = generateTemplate();
    const blob = new Blob([data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "pretture_inventory_template.xlsx"; a.click();
  };

  if (!loaded) return <div style={{ padding: "2rem", color: "var(--color-text-secondary)" }}>Loading...</div>;

  const rows = data || [];
  const products = ["All", ...new Set(rows.map(r => r.product))];
  const stores = ["All", ...STORES.filter(s => rows.some(r => r.store === s))];

  const filteredRows = rows.filter(r =>
    (filterStore === "All" || r.store === filterStore) &&
    (filterProduct === "All" || r.product === filterProduct)
  );

  const productSummaries = Object.values(filteredRows.reduce((acc, row) => {
    if (!acc[row.product]) {
      acc[row.product] = { product: row.product, qty: 0, sizes: {}, stores: new Set() };
    }

    acc[row.product].qty += row.qty;
    acc[row.product].sizes[row.size] = (acc[row.product].sizes[row.size] || 0) + row.qty;
    acc[row.product].stores.add(row.store);
    return acc;
  }, {})).map((item) => ({
    ...item,
    storeCount: item.stores.size,
    sizeEntries: Object.entries(item.sizes)
      .map(([size, qty]) => ({ size, qty }))
      .sort((a, b) => String(a.size).localeCompare(String(b.size), undefined, { numeric: true })),
  })).sort((a, b) => b.qty - a.qty || a.product.localeCompare(b.product));

  const lowStockProducts = productSummaries.filter(item => item.qty < THRESHOLD);
  const criticalProducts = productSummaries.filter(item => item.qty < 3);
  const lowStock = rows.filter(r => r.qty < THRESHOLD);
  const critical = rows.filter(r => r.qty < 3);

  const productList = [...new Set(rows.map(r => r.product))];
  const allSizes = [...new Set(rows.map(r => r.size))];

  const sel = s => ({ border: "none", background:"var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding:"6px 10px", fontSize:13, color:"var(--color-text-primary)", cursor:"pointer" });

  const tabStyle = (active) => ({
    padding: "8px 16px", fontSize: 13, fontWeight: active ? 500 : 400,
    color: active ? "var(--color-text-primary)" : "var(--color-text-secondary)",
    background: active ? "var(--color-background-primary)" : "transparent",
    border: active ? "0.5px solid var(--color-border-tertiary)" : "0.5px solid transparent",
    borderRadius: "var(--border-radius-md)", cursor: "pointer",
  });

  return (
    <div style={{ fontFamily: "var(--font-sans)", padding: "1.25rem", maxWidth: 960, margin: "0 auto" }}>

      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.5rem" }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 500, margin:0 }}>Inventory Tracker</h1>
          <p style={{ fontSize:13, color:"var(--color-text-secondary)", margin:"4px 0 0" }}>Min. stock: {THRESHOLD} units per SKU per store</p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={downloadTemplate} style={{ fontSize:13, padding:"7px 14px", borderRadius:"var(--border-radius-md)", border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-primary)", color:"var(--color-text-secondary)", cursor:"pointer" }}>
            Download template
          </button>
          <button onClick={() => fileRef.current.click()} style={{ fontSize:13, padding:"7px 14px", borderRadius:"var(--border-radius-md)", border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-primary)", color:"var(--color-text-primary)", cursor:"pointer" }}>
            Upload Excel/CSV
          </button>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" style={{ display:"none" }} onChange={e => handleFile(e.target.files[0])} />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{ background:"var(--color-background-danger)", color:"var(--color-text-danger)", borderRadius:"var(--border-radius-md)", padding:"10px 14px", fontSize:13, marginBottom:"1rem" }}>
          {error}
        </div>
      )}

      {/* Drop Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        style={{ border: `0.5px dashed ${dragOver ? "var(--color-border-info)" : "var(--color-border-secondary)"}`, borderRadius:"var(--border-radius-lg)", padding:"1rem", textAlign:"center", fontSize:13, color:"var(--color-text-secondary)", marginBottom:"1.5rem", background: dragOver ? "var(--color-background-info)" : "transparent", transition:"all 0.15s" }}
      >
        Drop your Pretture export (XLSX or CSV) here, or use the Upload button above
        {rows.length > 0 && <span style={{ marginLeft:8, color:"var(--color-text-success)" }}>— {rows.length} records loaded</span>}
      </div>

      {/* Metric Cards */}
      <div style={{ display:"flex", gap:12, marginBottom:"1.5rem", flexWrap:"wrap" }}>
        <MetricCard label="Products" value={productSummaries.length} sub={`across ${new Set(filteredRows.map(r => r.store)).size} stores`} />
        <MetricCard label="Low stock" value={lowStockProducts.length} sub="product totals below 5" accent={lowStockProducts.length > 0 ? "var(--color-text-warning)" : undefined} />
        <MetricCard label="Critical" value={criticalProducts.length} sub="product totals below 3" accent={criticalProducts.length > 0 ? "var(--color-text-danger)" : undefined} />
        <MetricCard label="Healthy" value={productSummaries.length - lowStockProducts.length} sub="product totals at or above 5" accent="var(--color-text-success)" />
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:6, marginBottom:"1.25rem", background:"var(--color-background-secondary)", padding:4, borderRadius:"var(--border-radius-md)", width:"fit-content" }}>
        {["dashboard","alerts","by store"].map(t => (
          <button key={t} style={tabStyle(tab===t)} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase()+t.slice(1)}</button>
        ))}
      </div>

      {/* DASHBOARD TAB */}
      {tab === "dashboard" && (
        <div>
          <div style={{ display:"flex", gap:12, marginBottom:"1rem", flexWrap:"wrap", alignItems:"center" }}>
            <select style={sel()} value={filterStore} onChange={e => setFilterStore(e.target.value)}>
              {stores.map(s => <option key={s}>{s}</option>)}
            </select>
            <select style={sel()} value={filterProduct} onChange={e => setFilterProduct(e.target.value)}>
              {products.map(p => <option key={p}>{p}</option>)}
            </select>
            <span style={{ fontSize:13, color:"var(--color-text-secondary)", marginLeft:"auto" }}>{productSummaries.length} products</span>
          </div>

          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ borderBottom:"0.5px solid var(--color-border-secondary)" }}>
                  {["Product","Sizes","Total Stock","Status"].map(h => (
                    <th key={h} style={{ textAlign:"left", padding:"8px 12px", color:"var(--color-text-secondary)", fontWeight:500, whiteSpace:"nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {productSummaries.length === 0 && (
                  <tr><td colSpan={4} style={{ padding:"2rem", textAlign:"center", color:"var(--color-text-secondary)" }}>No records match the filters.</td></tr>
                )}
                {productSummaries.map((item) => {
                  const isExpanded = expandedProduct === item.product;
                  const background = item.qty < 3 ? "var(--color-background-danger)" : item.qty < THRESHOLD ? "var(--color-background-warning)" : "transparent";
                  return (
                    <Fragment key={item.product}>
                      <tr onClick={() => setExpandedProduct(isExpanded ? null : item.product)} style={{ borderBottom:"0.5px solid var(--color-border-tertiary)", background, cursor:"pointer" }}>
                        <td style={{ padding:"9px 12px", fontWeight:400 }}><span style={{ marginRight:8, color:"var(--color-text-secondary)" }}>{isExpanded ? "v" : ">"}</span>{item.product}</td>
                        <td style={{ padding:"9px 12px", color:"var(--color-text-secondary)" }}>{item.sizeEntries.length} sizes</td>
                        <td style={{ padding:"9px 12px" }}><StatusBadge qty={item.qty} /></td>
                        <td style={{ padding:"9px 12px", color: item.qty < 3 ? "var(--color-text-danger)" : item.qty < THRESHOLD ? "var(--color-text-warning)" : "var(--color-text-success)", fontSize:12 }}>{item.qty < 3 ? "Critical total stock" : item.qty < THRESHOLD ? "Low total stock" : "Healthy"}</td>
                      </tr>
                      {isExpanded && <tr style={{ borderBottom:"0.5px solid var(--color-border-tertiary)", background:"var(--color-background-secondary)" }}><td colSpan={4} style={{ padding:"12px" }}><div style={{ display:"flex", flexDirection:"column", gap:8 }}>{item.sizeEntries.map(({ size, qty }) => (
                        <div key={`${item.product}-${size}`} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 10px", borderRadius:"var(--border-radius-md)", background:"var(--color-background-primary)" }}><span style={{ fontSize:13 }}>{item.product} - {size} has {qty}</span><StatusBadge qty={qty} /></div>
                      ))}</div></td></tr>}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ALERTS TAB */}
      {tab === "alerts" && (
        <div>
          {lowStock.length === 0 ? (
            <div style={{ padding:"2rem", textAlign:"center", color:"var(--color-text-success)", background:"var(--color-background-success)", borderRadius:"var(--border-radius-lg)", fontSize:14 }}>
              All inventory levels are healthy. No alerts.
            </div>
          ) : (
            <div>
              {critical.length > 0 && (
                <div style={{ marginBottom:"1.25rem" }}>
                  <p style={{ fontSize:13, fontWeight:500, color:"var(--color-text-danger)", margin:"0 0 8px" }}>Critical — below 3 units ({critical.length})</p>
                  <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                    {critical.map((r,i) => (
                      <div key={i} style={{ background:"var(--color-background-danger)", border:"0.5px solid var(--color-border-danger)", borderRadius:"var(--border-radius-md)", padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div>
                          <span style={{ fontWeight:500, fontSize:14, color:"var(--color-text-danger)" }}>{r.product}</span>
                          <span style={{ fontSize:13, color:"var(--color-text-danger)", marginLeft:8, opacity:0.8 }}>Size {r.size} · {r.store}</span>
                        </div>
                        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                          <StatusBadge qty={r.qty} />
                          <span style={{ fontSize:12, color:"var(--color-text-danger)" }}>Raise MO now</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {lowStock.filter(r => r.qty >= 3).length > 0 && (
                <div>
                  <p style={{ fontSize:13, fontWeight:500, color:"var(--color-text-warning)", margin:"0 0 8px" }}>Low stock — 3–4 units ({lowStock.filter(r=>r.qty>=3).length})</p>
                  <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                    {lowStock.filter(r => r.qty >= 3).map((r,i) => (
                      <div key={i} style={{ background:"var(--color-background-warning)", border:"0.5px solid var(--color-border-warning)", borderRadius:"var(--border-radius-md)", padding:"10px 14px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div>
                          <span style={{ fontWeight:500, fontSize:14, color:"var(--color-text-warning)" }}>{r.product}</span>
                          <span style={{ fontSize:13, color:"var(--color-text-warning)", marginLeft:8, opacity:0.8 }}>Size {r.size} · {r.store}</span>
                        </div>
                        <StatusBadge qty={r.qty} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* BY STORE TAB */}
      {tab === "by store" && (
        <div style={{ display:"flex", flexDirection:"column", gap:"1.5rem" }}>
          {STORES.filter(s => rows.some(r => r.store === s)).map(store => {
            const storeRows = rows.filter(r => r.store === store);
            const storeLow = storeRows.filter(r => r.qty < THRESHOLD);
            return (
              <div key={store} style={{ background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", overflow:"hidden" }}>
                <div style={{ padding:"12px 16px", borderBottom:"0.5px solid var(--color-border-tertiary)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontWeight:500, fontSize:15 }}>{store}</span>
                  <div style={{ display:"flex", gap:8 }}>
                    <span style={{ fontSize:12, background:"var(--color-background-secondary)", padding:"3px 10px", borderRadius:20, color:"var(--color-text-secondary)" }}>{storeRows.length} SKUs</span>
                    {storeLow.length > 0 && <span style={{ fontSize:12, background:"var(--color-background-danger)", padding:"3px 10px", borderRadius:20, color:"var(--color-text-danger)" }}>{storeLow.length} low</span>}
                  </div>
                </div>
                <div style={{ overflowX:"auto" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                    <thead>
                      <tr style={{ background:"var(--color-background-secondary)" }}>
                        <th style={{ padding:"8px 14px", textAlign:"left", fontWeight:500, color:"var(--color-text-secondary)" }}>Product</th>
                        {allSizes.filter(sz => storeRows.some(r => r.size === sz)).map(sz => (
                          <th key={sz} style={{ padding:"8px 10px", textAlign:"center", fontWeight:500, color:"var(--color-text-secondary)", minWidth:50 }}>{sz}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {productList.filter(p => storeRows.some(r => r.product === p)).map(product => (
                        <tr key={product} style={{ borderTop:"0.5px solid var(--color-border-tertiary)" }}>
                          <td style={{ padding:"9px 14px", fontWeight:400 }}>{product}</td>
                          {allSizes.filter(sz => storeRows.some(r => r.size === sz)).map(sz => {
                            const row = storeRows.find(r => r.product === product && r.size === sz);
                            return (
                              <td key={sz} style={{ padding:"9px 10px", textAlign:"center" }}>
                                {row ? <StatusBadge qty={row.qty} /> : <span style={{ color:"var(--color-text-secondary)", fontSize:12 }}>—</span>}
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
      )}

      <p style={{ fontSize:11, color:"var(--color-text-secondary)", marginTop:"2rem", textAlign:"center" }}>
        Sample data shown · Upload your Pretture export to replace with live inventory
      </p>
    </div>
  );
}
