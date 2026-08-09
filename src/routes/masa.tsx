import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SiteNav } from "@/components/cafe/site-nav";
import {
  createOrder,
  fetchProducts,
  type FirestoreProduct,
} from "@/lib/firestore-menu";

type CartLine = { key: string; name: string; price: number; qty: number };
type SessionState = "checking" | "active" | "blocked";

const SESSION_MINUTES = 1;

export const Route = createFileRoute("/masa")({
  validateSearch: (s: Record<string, unknown>) => ({
    no: String(s["no"] ?? ""),
    reset: String(s["reset"] ?? ""),
  }),
  head: () => ({
    meta: [
      { title: "Masadan Sipariş · QR Menü" },
      {
        name: "description",
        content: "Masanızdaki karekodu okutun, menüden seçin ve siparişinizi mutfağa gönderin.",
      },
      { property: "og:title", content: "Masadan QR Sipariş" },
      { property: "og:description", content: "Menüden seçin, sepeti mutfağa gönderin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TableOrderPage,
});

function TableOrderPage() {
  const { no, reset } = Route.useSearch();
  const [sessionState, setSessionState] = useState<SessionState>("checking");
  const [products, setProducts] = useState<FirestoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customizing, setCustomizing] = useState<FirestoreProduct | null>(null);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, string>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const storageKey = no ? `masaOturumu_${no}` : "";

  const sessionValid = () => {
    if (!no || !storageKey) return false;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return false;

    try {
      const session = JSON.parse(raw) as { bitisZamani?: number };
      return Boolean(session.bitisZamani && Date.now() < session.bitisZamani);
    } catch {
      localStorage.removeItem(storageKey);
      return false;
    }
  };

  useEffect(() => {
    if (!no) {
      setSessionState("blocked");
      return;
    }

    if (reset === "1") {
      const now = Date.now();
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          masaNo: no,
          baslangicZamani: now,
          bitisZamani: now + SESSION_MINUTES * 60 * 1000,
        }),
      );
      window.history.replaceState({}, "", `${window.location.pathname}?no=${encodeURIComponent(no)}`);
      setSessionState("active");
    } else {
      setSessionState(sessionValid() ? "active" : "blocked");
    }

    const timer = window.setInterval(() => {
      if (!sessionValid()) setSessionState("blocked");
    }, 1000);

    return () => window.clearInterval(timer);
  }, [no, reset, storageKey]);

  useEffect(() => {
    if (sessionState !== "active") return;

    let alive = true;
    setLoading(true);
    setLoadError("");

    fetchProducts()
      .then((items) => {
        if (alive) setProducts(items);
      })
      .catch((err) => {
        console.error("Menü yükleme hatası:", err);
        if (alive) setLoadError("Menü yüklenirken bir hata oluştu.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [sessionState]);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category || "Genel"))),
    [products],
  );

  const totalQty = cart.reduce((sum, line) => sum + line.qty, 0);
  const totalPrice = cart.reduce((sum, line) => sum + line.qty * line.price, 0);

  const add = (key: string, name: string, price: number) => {
    setSent(false);
    setCart((current) => {
      const found = current.find((line) => line.key === key);
      if (found) {
        return current.map((line) =>
          line.key === key ? { ...line, qty: line.qty + 1 } : line,
        );
      }
      return [...current, { key, name, price, qty: 1 }];
    });
  };

  const dec = (key: string) => {
    setCart((current) =>
      current.flatMap((line) =>
        line.key === key ? (line.qty > 1 ? [{ ...line, qty: line.qty - 1 }] : []) : [line],
      ),
    );
  };

  const openCustomizer = (product: FirestoreProduct) => {
    setCustomizing(product);
    setSelectedVariant(0);
    const defaults: Record<number, string> = {};
    product.optionGroups?.forEach((group, index) => {
      if (group.options[0]) defaults[index] = group.options[0];
    });
    setSelectedOptions(defaults);
  };

  const confirmCustomization = () => {
    if (!customizing) return;

    const variant = customizing.variants?.[selectedVariant];
    const optionTexts = customizing.optionGroups
      ?.map((_, index) => selectedOptions[index])
      .filter(Boolean) ?? [];

    const labels = [variant?.name, ...optionTexts].filter(Boolean) as string[];
    const displayName = labels.length > 0 ? `${customizing.name} (${labels.join(", ")})` : customizing.name;
    const price = customizing.price + Number(variant?.priceDiff ?? 0);
    const key = `${customizing.id}_${labels.join("_") || "standart"}`;

    add(key, displayName, price);
    setCustomizing(null);
  };

  const submitOrder = async () => {
    if (!sessionValid()) {
      setSessionState("blocked");
      return;
    }
    if (cart.length === 0 || sending) return;

    const items = Object.fromEntries(
      cart.map((line) => [
        line.key,
        { name: line.name, price: line.price, quantity: line.qty },
      ]),
    );

    setSending(true);
    try {
      await createOrder({
        tableNumber: no,
        items,
        timestamp: new Date().toLocaleString("tr-TR"),
        totalPrice,
        completed: false,
        status: "Bekliyor",
      });
      setCart([]);
      setSent(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Sipariş gönderme hatası:", err);
      window.alert("Sipariş gönderilemedi. Lütfen tekrar deneyin.");
    } finally {
      setSending(false);
    }
  };

  if (sessionState === "checking") {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Oturum kontrol ediliyor...</div>;
  }

  if (sessionState === "blocked") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-5 text-center">
        <div className="card-soft max-w-md p-8">
          <div className="text-4xl">⚠️</div>
          <h1 className="mt-4 text-2xl font-bold">Oturum Süresi Doldu</h1>
          <p className="mt-3 leading-7 text-muted-foreground">
            Güvenlik nedeniyle masadaki oturum süreniz sona ermiştir. Sipariş verebilmek için lütfen masanızdaki QR kodu tekrar okutunuz.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-3xl px-4 pb-32 pt-8 sm:px-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">☕ Kafe Menüsü</h1>
            <p className="text-muted-foreground">Menüden seçin, sepeti mutfağa gönderin</p>
          </div>
          <span className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">Masa {no}</span>
        </header>

        {sent && (
          <p className="card-soft mb-5 border-success/40 bg-success/10 p-4 font-semibold text-success">
            Siparişiniz mutfağa iletildi. Afiyet olsun!
          </p>
        )}

        {loading && <div className="card-soft p-8 text-center text-muted-foreground">Menü yükleniyor...</div>}
        {!loading && loadError && <div className="card-soft p-8 text-center text-destructive">{loadError}</div>}

        {!loading && !loadError &&
          categories.map((cat) => {
            const items = products.filter((p) => p.category === cat);
            return (
              <section key={cat} className="mb-8">
                <h2 className="mb-3 border-b border-border pb-2 text-lg font-semibold">{cat}</h2>
                <ul className="space-y-3">
                  {items.map((p) => {
                    const needsCustomization = Boolean(
                      (p.variants && p.variants.length > 0) ||
                        (p.optionGroups && p.optionGroups.length > 0),
                    );

                    return (
                      <li key={p.id} className="card-soft flex flex-wrap items-center gap-4 p-4">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="size-16 shrink-0 rounded-xl object-cover" loading="lazy" />
                        ) : (
                          <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-secondary text-2xl">☕</div>
                        )}
                        <div className="min-w-40 flex-1">
                          <p className="font-semibold">{p.name}</p>
                          {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
                        </div>
                        <p className="font-bold text-primary">{p.price} ₺</p>
                        <button
                          onClick={() => (needsCustomization ? openCustomizer(p) : add(p.id, p.name, p.price))}
                          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                        >
                          Sepete ekle
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}

        {!loading && !loadError && products.length === 0 && (
          <div className="card-soft p-8 text-center text-muted-foreground">Henüz menüye ürün eklenmemiş.</div>
        )}

        {cart.length > 0 && (
          <section className="card-soft p-5" aria-label="Sepet detayı">
            <h2 className="text-lg font-semibold">Sepetiniz</h2>
            <ul className="mt-3 divide-y divide-border">
              {cart.map((line) => (
                <li key={line.key} className="flex items-center gap-3 py-3">
                  <span className="flex-1 font-medium">{line.name}</span>
                  <span className="text-muted-foreground">{line.price} ₺</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => dec(line.key)} aria-label={`${line.name} azalt`} className="size-8 rounded-full border border-border font-bold">−</button>
                    <span className="w-6 text-center font-bold">{line.qty}</span>
                    <button onClick={() => add(line.key, line.name, line.price)} aria-label={`${line.name} artır`} className="size-8 rounded-full border border-border font-bold">+</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      {customizing && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/40 p-4 sm:items-center">
          <div className="card-soft max-h-[85vh] w-full max-w-md overflow-y-auto p-5">
            <h3 className="text-lg font-semibold">{customizing.name} · seçenekler</h3>

            {customizing.variants && customizing.variants.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold">Boyut / Varyant</p>
                <div className="space-y-2">
                  {customizing.variants.map((variant, index) => (
                    <button
                      key={variant.name}
                      onClick={() => setSelectedVariant(index)}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 font-medium transition-colors ${
                        selectedVariant === index ? "border-primary bg-primary/10" : "border-border hover:bg-secondary"
                      }`}
                    >
                      <span>{variant.name}</span>
                      <span className="text-primary">{customizing.price + variant.priceDiff} ₺</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {customizing.optionGroups?.map((group, groupIndex) => (
              <div key={group.title} className="mt-5">
                <p className="mb-2 text-sm font-semibold">{group.title}</p>
                <div className="flex flex-wrap gap-2">
                  {group.options.map((option) => (
                    <button
                      key={option}
                      onClick={() => setSelectedOptions((current) => ({ ...current, [groupIndex]: option }))}
                      className={`rounded-full border px-3 py-2 text-sm font-medium ${
                        selectedOptions[groupIndex] === option ? "border-primary bg-primary/10 text-primary" : "border-border"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-6 flex gap-2">
              <button onClick={() => setCustomizing(null)} className="flex-1 rounded-xl bg-secondary px-4 py-3 font-semibold text-secondary-foreground">Vazgeç</button>
              <button onClick={confirmCustomization} className="flex-1 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground">Sepete ekle</button>
            </div>
          </div>
        </div>
      )}

      {totalQty > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card p-3 shadow-lg">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 px-1">
            <span className="flex-1 font-semibold">Sepet: {totalQty} ürün · {totalPrice} ₺</span>
            <button onClick={() => setCart([])} className="rounded-full border border-border px-4 py-2 text-sm font-semibold">Temizle</button>
            <button
              onClick={submitOrder}
              disabled={sending}
              className="rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {sending ? "Gönderiliyor..." : "Siparişi gönder"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
