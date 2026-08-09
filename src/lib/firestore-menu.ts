import { getFirebaseClient } from "@/lib/firebase-client";

export type ProductVariant = {
  name: string;
  priceDiff: number;
};

export type ProductOptionGroup = {
  title: string;
  options: string[];
};

export type FirestoreProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  variants?: ProductVariant[];
  optionGroups?: ProductOptionGroup[];
};

export async function fetchProducts(): Promise<FirestoreProduct[]> {
  const { db, firestore } = await getFirebaseClient();
  const snapshot = await firestore.getDocs(firestore.collection(db, "products"));

  return snapshot.docs
    .map((docSnap: any) => {
      const data = docSnap.data() ?? {};
      return {
        id: docSnap.id,
        name: String(data.name ?? ""),
        description: String(data.description ?? ""),
        price: Number(data.price ?? 0),
        category: String(data.category ?? "Genel"),
        imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
        variants: Array.isArray(data.variants)
          ? data.variants.map((v: any) => ({
              name: String(v.name ?? ""),
              priceDiff: Number(v.priceDiff ?? v.extra ?? 0),
            }))
          : undefined,
        optionGroups: Array.isArray(data.optionGroups)
          ? data.optionGroups.map((g: any) => ({
              title: String(g.title ?? "Seçenek"),
              options: Array.isArray(g.options) ? g.options.map((o: unknown) => String(o)) : [],
            }))
          : undefined,
      } satisfies FirestoreProduct;
    })
    .filter((p: FirestoreProduct) => p.name);
}

export async function createOrder(orderData: Record<string, unknown>) {
  const { db, firestore } = await getFirebaseClient();
  return firestore.addDoc(firestore.collection(db, "orders"), {
    ...orderData,
    createdAt: firestore.serverTimestamp(),
  });
}
