import { STORES, THRESHOLD } from "./constants";

export function getProducts(rows) {
  return ["All", ...new Set(rows.map((row) => row.product))];
}

export function getStores(rows) {
  return ["All", ...STORES.filter((store) => rows.some((row) => row.store === store))];
}

export function getFilteredRows(rows, filterStore, filterProduct) {
  return rows.filter(
    (row) =>
      (filterStore === "All" || row.store === filterStore) &&
      (filterProduct === "All" || row.product === filterProduct)
  );
}

export function getProductSummaries(rows) {
  return Object.values(
    rows.reduce((acc, row) => {
      if (!acc[row.product]) {
        acc[row.product] = { product: row.product, qty: 0, sizes: {}, stores: new Set() };
      }

      acc[row.product].qty += row.qty;
      acc[row.product].sizes[row.size] = (acc[row.product].sizes[row.size] || 0) + row.qty;
      acc[row.product].stores.add(row.store);
      return acc;
    }, {})
  )
    .map((item) => ({
      ...item,
      storeCount: item.stores.size,
      sizeEntries: Object.entries(item.sizes)
        .map(([size, qty]) => ({ size, qty }))
        .sort((a, b) => String(a.size).localeCompare(String(b.size), undefined, { numeric: true })),
    }))
    .sort((a, b) => b.qty - a.qty || a.product.localeCompare(b.product));
}

export function getLowStockRows(rows) {
  return rows.filter((row) => row.qty < THRESHOLD);
}

export function getCriticalRows(rows) {
  return rows.filter((row) => row.qty < 3);
}

export function getLowStockProducts(productSummaries) {
  return productSummaries.filter((item) => item.qty < THRESHOLD);
}

export function getCriticalProducts(productSummaries) {
  return productSummaries.filter((item) => item.qty < 3);
}

export function getProductList(rows) {
  return [...new Set(rows.map((row) => row.product))];
}

export function getAllSizes(rows) {
  return [...new Set(rows.map((row) => row.size))];
}
