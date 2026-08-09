export type MenuVariant = { name: string; extra: number };

export type MenuProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  variants?: MenuVariant[];
};

export const menuCategories = ["Kahveler", "Soğuk İçecekler", "Tatlılar", "Atıştırmalık"] as const;

export const menuProducts: MenuProduct[] = [
  {
    id: "p1",
    name: "Flat White",
    description: "Çift shot espresso, ipeksi süt köpüğü",
    price: 145,
    category: "Kahveler",
    variants: [
      { name: "Küçük", extra: 0 },
      { name: "Büyük", extra: 25 },
    ],
  },
  {
    id: "p2",
    name: "Türk Kahvesi",
    description: "Geleneksel, yanında lokum ile",
    price: 80,
    category: "Kahveler",
    variants: [
      { name: "Sade", extra: 0 },
      { name: "Orta", extra: 0 },
      { name: "Şekerli", extra: 0 },
    ],
  },
  {
    id: "p3",
    name: "Filtre Kahve",
    description: "Günün demlemesi, sınırsız aroma",
    price: 95,
    category: "Kahveler",
  },
  {
    id: "p4",
    name: "Espresso",
    description: "Tek shot, yoğun ve dengeli",
    price: 75,
    category: "Kahveler",
  },
  {
    id: "p5",
    name: "Iced Latte",
    description: "Buzlu süt ve espresso",
    price: 130,
    category: "Soğuk İçecekler",
    variants: [
      { name: "Sade", extra: 0 },
      { name: "Vanilyalı", extra: 15 },
      { name: "Karamelli", extra: 15 },
    ],
  },
  {
    id: "p6",
    name: "Matcha Latte",
    description: "Tören sınıfı matcha, soğuk süt",
    price: 150,
    category: "Soğuk İçecekler",
  },
  {
    id: "p7",
    name: "Limonata",
    description: "Taze sıkım, nane yapraklı",
    price: 90,
    category: "Soğuk İçecekler",
  },
  {
    id: "p8",
    name: "Cheesecake",
    description: "Frambuazlı, ev yapımı",
    price: 165,
    category: "Tatlılar",
  },
  {
    id: "p9",
    name: "Brownie",
    description: "Sıcak servis, cevizli",
    price: 130,
    category: "Tatlılar",
  },
  {
    id: "p10",
    name: "Avokado Tost",
    description: "Ekşi maya ekmek, avokado, yumurta",
    price: 185,
    category: "Atıştırmalık",
  },
  {
    id: "p11",
    name: "Simit & Peynir",
    description: "Susamlı simit, beyaz peynir, zeytin",
    price: 110,
    category: "Atıştırmalık",
  },
];

export const cafeInfo = {
  name: "Yeni Kafe",
  tagline: "Menü ve güncel fiyatlarımız",
};
