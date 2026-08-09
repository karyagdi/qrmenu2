import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SiteNav } from "@/components/cafe/site-nav";
import { fetchProducts, type FirestoreProduct } from "@/lib/firestore-menu";

export const Route = createFileRoute("/menu")({
  head: () => ({
    meta: [
      { title: "Menü · Güncel Fiyat Listesi" },
      {
        name: "description",
        content: "Kafenin güncel ürünleri, seçenekleri ve fiyatları.",
      },
      { property: "og:title", content: "Kafe Menüsü" },
      { property: "og:description", content: "Güncel ürün ve fiyat listesi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  const [products, setProducts] = useState<FirestoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    fetchProducts()
      .then((items) => {
        if (alive) setProducts(items);
      })
      .catch((err) => {
        console.error("Menü yükleme hatası:", err);
        if (alive) setError("Menü yüklenirken bir hata oluştu.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category || "Genel"))),
    [products],
  );

  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold">☕ Kafe Menüsü</h1>
          <p className="mt-1 text-muted-foreground">Menü ve güncel fiyatlarımız</p>
        </header>

        {loading && <div className="card-soft p-8 text-center text-muted-foreground">Menü yükleniyor...</div>}

        {!loading && error && (
          <div className="card-soft border-destructive/30 bg-destructive/5 p-8 text-center text-destructive">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="card-soft p-8 text-center text-muted-foreground">Henüz menüye ürün eklenmemiş.</div>
        )}

        {!loading && !error &&
          categories.map((cat) => {
            const items = products.filter((p) => p.category === cat);
            if (items.length === 0) return null;

            return (
              <section key={cat} className="mb-10">
                <h2 className="mb-4 border-b border-border pb-2 text-xl font-semibold">{cat}</h2>
                <ul className="space-y-3">
                  {items.map((p) => (
                    <li key={p.id} className="card-soft flex items-start gap-4 p-4">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="size-20 shrink-0 rounded-xl object-cover sm:size-24"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-secondary text-2xl sm:size-24">
                          ☕
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <p className="font-semibold">{p.name}</p>
                          <p className="shrink-0 font-bold text-primary">{p.price} ₺</p>
                        </div>
                        {p.description && <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>}

                        {p.variants && p.variants.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {p.variants.map((v) => (
                              <span
                                key={`${p.id}-${v.name}`}
                                className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground"
                              >
                                {v.name} · {p.price + v.priceDiff} ₺
                              </span>
                            ))}
                          </div>
                        )}

                        {p.optionGroups && p.optionGroups.length > 0 && (
                          <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                            {p.optionGroups.map((group) => (
                              <p key={`${p.id}-${group.title}`}>
                                <span className="font-medium text-foreground">{group.title}:</span>{" "}
                                {group.options.join(", ")}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
      </main>
    </>
  );
}
