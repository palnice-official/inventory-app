export const THRESHOLD = 5;

export const STORES = ["Delhi Factory", "Delhi Store", "Gurugram", "Mumbai", "Bangalore"];

export const SAMPLE_DATA = [
  ...["XS", "S", "M", "L", "XL"].flatMap((size) => [
    { product: "Pink Kurta Set", size, store: "Delhi Factory", qty: Math.floor(Math.random() * 8) + 3 },
    { product: "Pink Kurta Set", size, store: "Delhi Store", qty: size === "S" ? 3 : Math.floor(Math.random() * 6) + 4 },
    { product: "Pink Kurta Set", size, store: "Gurugram", qty: size === "M" ? 2 : Math.floor(Math.random() * 6) + 4 },
    { product: "Pink Kurta Set", size, store: "Mumbai", qty: size === "XL" ? 1 : Math.floor(Math.random() * 6) + 4 },
    { product: "Pink Kurta Set", size, store: "Bangalore", qty: Math.floor(Math.random() * 6) + 4 },
  ]),
  ...["XS", "S", "M", "L", "XL"].flatMap((size) => [
    { product: "Blue Salwar Suit", size, store: "Delhi Factory", qty: Math.floor(Math.random() * 8) + 3 },
    { product: "Blue Salwar Suit", size, store: "Delhi Store", qty: Math.floor(Math.random() * 6) + 4 },
    { product: "Blue Salwar Suit", size, store: "Gurugram", qty: size === "L" ? 4 : Math.floor(Math.random() * 6) + 5 },
    { product: "Blue Salwar Suit", size, store: "Mumbai", qty: Math.floor(Math.random() * 6) + 4 },
    { product: "Blue Salwar Suit", size, store: "Bangalore", qty: size === "XS" ? 2 : Math.floor(Math.random() * 6) + 4 },
  ]),
  ...["S", "M", "L", "XL"].flatMap((size) => [
    { product: "Green Anarkali", size, store: "Delhi Factory", qty: Math.floor(Math.random() * 8) + 3 },
    { product: "Green Anarkali", size, store: "Delhi Store", qty: Math.floor(Math.random() * 6) + 4 },
    { product: "Green Anarkali", size, store: "Gurugram", qty: Math.floor(Math.random() * 6) + 4 },
    { product: "Green Anarkali", size, store: "Mumbai", qty: size === "M" ? 3 : Math.floor(Math.random() * 6) + 4 },
    { product: "Green Anarkali", size, store: "Bangalore", qty: size === "S" ? 4 : Math.floor(Math.random() * 6) + 5 },
  ]),
];
