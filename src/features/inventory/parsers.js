import * as XLSX from "xlsx";

function normalizeHeader(value) {
  return String(value || "").toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
}

function normalizeCell(value) {
  return String(value || "").trim();
}

function parseQty(value) {
  const numeric = Number(String(value ?? "").replace(/,/g, "").trim());
  return Number.isFinite(numeric) ? numeric : NaN;
}

function includesAny(value, keys) {
  return keys.some((key) => value.includes(normalizeHeader(key)));
}

export function parseXLSX(data) {
  const workbook = XLSX.read(data, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });

  if (matrix.length === 0) return { error: "The Excel file is empty." };

  const headerGroups = {
    product: ["product_name", "product", "name", "style_code", "style", "item", "sku_code"],
    size: ["size", "variant"],
    store: ["store", "location_name", "location", "warehouse", "branch"],
    qty: ["qty", "quantity", "stock", "count", "pieces", "closing_stock"],
  };

  const scoreHeaderRow = (row) => {
    const normalized = row.map(normalizeHeader);
    return Object.values(headerGroups).reduce(
      (score, keys) => score + (normalized.some((cell) => includesAny(cell, keys)) ? 1 : 0),
      0
    );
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
  const findIndex = (...keys) => headers.findIndex((header) => includesAny(header, keys));

  const productIndex = findIndex(...headerGroups.product);
  const styleIndex = findIndex("style_code", "style");
  const skuIndex = findIndex("sku_code", "sku");
  const sizeIndex = findIndex(...headerGroups.size);
  const storeIndex = findIndex(...headerGroups.store);
  const qtyIndex = findIndex(...headerGroups.qty);

  if (
    [sizeIndex, storeIndex, qtyIndex].some((index) => index === -1) ||
    (productIndex === -1 && styleIndex === -1 && skuIndex === -1)
  ) {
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

export function parseCSV(text) {
  const lines = text.trim().split("\n").filter((line) => line.trim());
  if (lines.length < 2) return null;

  const headers = lines[0]
    .split(",")
    .map((header) => header.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z_]/g, ""));
  const find = (...keys) => headers.findIndex((header) => keys.some((key) => header.includes(key)));

  const productIndex = find("product", "name", "style", "item", "style_code");
  const sizeIndex = find("size", "variant");
  const storeIndex = find("store", "location", "warehouse", "branch", "location_name");
  const qtyIndex = find("qty", "quantity", "stock", "count", "pieces", "closing_stock");

  if ([productIndex, sizeIndex, storeIndex, qtyIndex].some((index) => index === -1)) {
    return { error: "Could not find required columns (Product, Size, Store, Quantity). Please use the template." };
  }

  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const columns = lines[i].split(",").map((column) => column.trim().replace(/^"|"$/g, ""));
    const qty = parseInt(columns[qtyIndex], 10);
    if (Number.isNaN(qty)) continue;

    rows.push({
      product: columns[productIndex],
      size: columns[sizeIndex],
      store: columns[storeIndex],
      qty,
    });
  }

  return rows.length > 0 ? rows : { error: "No valid rows found in CSV." };
}

export function generateTemplate() {
  const data = [
    { "Product Name": "Pink Kurta Set", Size: "S", Store: "Mumbai", Quantity: 3 },
    { "Product Name": "Pink Kurta Set", Size: "M", Store: "Mumbai", Quantity: 7 },
    { "Product Name": "Blue Salwar Suit", Size: "L", Store: "Bangalore", Quantity: 2 },
  ];

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Inventory");
  return XLSX.write(workbook, { bookType: "xlsx", type: "array" });
}
