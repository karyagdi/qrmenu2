export type OrderStatus = "bekliyor" | "hazirlaniyor" | "servis" | "odendi";

export type CafeOrder = {
  id: string;
  table: number;
  items: { name: string; qty: number }[];
  total: number;
  minutesAgo: number;
  status: OrderStatus;
};

export type CafeTable = {
  no: number;
  name: string;
  seats: number;
  /** dakika cinsinden masanın açık kalma süresi, 0 = boş */
  openFor: number;
  tab: number;
  x: number;
  y: number;
};

export const statusMeta: Record<OrderStatus, { label: string; token: string }> = {
  bekliyor: { label: "Bekliyor", token: "--chart-5" },
  hazirlaniyor: { label: "Hazırlanıyor", token: "--chart-1" },
  servis: { label: "Serviste", token: "--chart-2" },
  odendi: { label: "Ödendi", token: "--chart-4" },
};

export const orders: CafeOrder[] = [
  {
    id: "S-1042",
    table: 7,
    items: [
      { name: "Flat White", qty: 2 },
      { name: "Cheesecake", qty: 1 },
    ],
    total: 385,
    minutesAgo: 2,
    status: "bekliyor",
  },
  {
    id: "S-1041",
    table: 3,
    items: [
      { name: "Türk Kahvesi (orta)", qty: 3 },
      { name: "Lokum", qty: 3 },
    ],
    total: 240,
    minutesAgo: 6,
    status: "hazirlaniyor",
  },
  {
    id: "S-1040",
    table: 12,
    items: [
      { name: "Filtre Kahve", qty: 1 },
      { name: "Avokado Tost", qty: 2 },
    ],
    total: 470,
    minutesAgo: 11,
    status: "hazirlaniyor",
  },
  {
    id: "S-1039",
    table: 5,
    items: [{ name: "Iced Latte", qty: 4 }],
    total: 520,
    minutesAgo: 18,
    status: "servis",
  },
  {
    id: "S-1038",
    table: 9,
    items: [
      { name: "Espresso", qty: 2 },
      { name: "Su", qty: 2 },
    ],
    total: 150,
    minutesAgo: 26,
    status: "servis",
  },
  {
    id: "S-1037",
    table: 2,
    items: [
      { name: "Cortado", qty: 1 },
      { name: "Brownie", qty: 1 },
    ],
    total: 205,
    minutesAgo: 34,
    status: "odendi",
  },
  {
    id: "S-1036",
    table: 14,
    items: [{ name: "Matcha Latte", qty: 2 }],
    total: 300,
    minutesAgo: 47,
    status: "odendi",
  },
  {
    id: "S-1035",
    table: 6,
    items: [
      { name: "Americano", qty: 3 },
      { name: "Simit", qty: 2 },
    ],
    total: 330,
    minutesAgo: 55,
    status: "odendi",
  },
];

export const tables: CafeTable[] = [
  { no: 1, name: "Vitrin", seats: 2, openFor: 0, tab: 0, x: 8, y: 12 },
  { no: 2, name: "Vitrin", seats: 2, openFor: 41, tab: 205, x: 26, y: 10 },
  { no: 3, name: "Orta Salon", seats: 4, openFor: 8, tab: 240, x: 46, y: 16 },
  { no: 5, name: "Orta Salon", seats: 4, openFor: 22, tab: 520, x: 66, y: 12 },
  { no: 6, name: "Bar", seats: 1, openFor: 58, tab: 330, x: 86, y: 18 },
  { no: 7, name: "Pencere", seats: 2, openFor: 3, tab: 385, x: 12, y: 44 },
  { no: 8, name: "Pencere", seats: 2, openFor: 0, tab: 0, x: 32, y: 48 },
  { no: 9, name: "Orta Salon", seats: 6, openFor: 29, tab: 150, x: 54, y: 46 },
  { no: 10, name: "Teras", seats: 4, openFor: 0, tab: 0, x: 74, y: 44 },
  { no: 11, name: "Teras", seats: 4, openFor: 14, tab: 90, x: 90, y: 52 },
  { no: 12, name: "Teras", seats: 2, openFor: 12, tab: 470, x: 20, y: 76 },
  { no: 13, name: "Bahçe", seats: 6, openFor: 0, tab: 0, x: 42, y: 80 },
  { no: 14, name: "Bahçe", seats: 4, openFor: 49, tab: 300, x: 64, y: 78 },
  { no: 15, name: "Bahçe", seats: 2, openFor: 0, tab: 0, x: 84, y: 82 },
];

export const stations = [
  { name: "Espresso Bar", load: 82, queue: 5 },
  { name: "Filtre / Demleme", load: 46, queue: 2 },
  { name: "Mutfak", load: 67, queue: 4 },
  { name: "Pastane", load: 24, queue: 1 },
];

export const hourly = [
  { h: "08", v: 12 },
  { h: "09", v: 26 },
  { h: "10", v: 34 },
  { h: "11", v: 41 },
  { h: "12", v: 58 },
  { h: "13", v: 63 },
  { h: "14", v: 47 },
  { h: "15", v: 52 },
  { h: "16", v: 71 },
  { h: "17", v: 64 },
  { h: "18", v: 38 },
  { h: "19", v: 22 },
];

export const topItems = [
  { name: "Flat White", sold: 64, share: 100 },
  { name: "Türk Kahvesi", sold: 51, share: 80 },
  { name: "Avokado Tost", sold: 33, share: 52 },
  { name: "Cheesecake", sold: 28, share: 44 },
  { name: "Matcha Latte", sold: 19, share: 30 },
];