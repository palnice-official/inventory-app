import prettureSourceFile from "../../pretture_data.xlsx";
import { SAMPLE_DATA } from "./constants";
import { parseXLSX } from "./parsers";

export async function loadInitialInventory() {
  try {
    const result = await window.storage.get("inventory_data");
    if (result?.value) {
      return JSON.parse(result.value);
    }

    const response = await fetch(prettureSourceFile);
    const buffer = await response.arrayBuffer();
    const parsed = parseXLSX(buffer);
    return parsed?.error ? SAMPLE_DATA : parsed;
  } catch {
    return SAMPLE_DATA;
  }
}

export async function persistInventory(rows) {
  try {
    await window.storage.set("inventory_data", JSON.stringify(rows));
  } catch {}
}
