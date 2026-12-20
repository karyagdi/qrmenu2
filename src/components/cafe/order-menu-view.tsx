import { useEffect, useMemo, useState } from "react";
import { SiteNav } from "@/components/cafe/site-nav";
import {
  createOrder,
  fetchProducts,
  type FirestoreProduct,
} from "@/lib/firestore-menu";

const TELEGRAM_BOT_TOKEN =
  import.meta.env.VITE_TELEGRAM_BOT_TOKEN ||
  "9162654646:AAE80Bm0rJksUuQ5yUm3Qy_VEhVaz93fPYk";
const TELEGRAM_CHAT_IDS: string[] = [
  import.meta.env.VITE_TELEGRAM_CHAT_ID || "-4992419162",
];

type CartLine = {
  key: string;
  name: string;
  price: number;
  qty: number;
  itemNote?: string;
  itemPhone?: string;
};

type OrderMenuViewProps = {
  title?: string;
  subtitle?: string;
  defaultOrderChannel?: string;
};

function formatPriceLabel(price?: number | null) {
  const num = Number(price ?? 0);
  if (!num || num <= 0) {
    return "Fiyat sorunuz";
  }
  return `${num} ₺`;
}

function getProductImages(product?: FirestoreProduct | null): string[] {
  if (!product) return [];
  const extra = Array.isArray(product.imageUrls) ? product.imageUrls : [];
  return Array.from(
    new Set(
      [product.imageUrl, ...extra]
        .map((url) => (url ? String(url).trim() : ""))
        .filter(Boolean),
    ),
  );
}

async function sendTelegramOrderNotification(params: {
  channel: string;
  lines: CartLine[];
  totalPrice: number;
  customerName: string;
  customerPhone: string;
  customerNote: string;
}) {
  const validChatIds = TELEGRAM_CHAT_IDS.map((id) => id.trim()).filter(Boolean);
  if (!TELEGRAM_BOT_TOKEN.trim() || validChatIds.length === 0) {
    return;
  }

  const itemsText = params.lines
    .map((line) => {
      const linePriceText =
        line.price > 0 ? `${line.price * line.qty} ₺` : "Fiyat belirtilmedi";
      const extras = [
        line.itemPhone ? `Tel: ${line.itemPhone}` : "",
        line.itemNote ? `Not: ${line.itemNote}` : "",
      ]
        .filter(Boolean)
        .join(" | ");
      return `• ${line.name} (${line.qty} adet) - ${linePriceText}${extras ? `\n   ↳ ${extras}` : ""}`;
    })
    .join("\n");

  const totalText =
    params.totalPrice > 0 ? `${params.totalPrice} ₺` : "Fiyat belirtilmedi";

  const infoLines = [
    params.customerName.trim() ? `👤 *Alıcı:* ${params.customerName.trim()}` : "",
    params.customerPhone.trim() ? `📞 *Telefon:* ${params.customerPhone.trim()}` : "",
    params.customerNote.trim() ? `📝 *Genel Not:* ${params.customerNote.trim()}` : "",
  ].filter(Boolean);

  const text = [
    "🛒 *Yeni Sipariş Geldi!*",
    `Kanal: ${params.channel}`,
    ...infoLines,
    "",
    itemsText,
    "",
    `*Toplam:* ${totalText}`,
  ].join("\n");

  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

  await Promise.allSettled(
    validChatIds.map((chatId) =>
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "Markdown",
        }),
      }),
    ),
  );
}

export function OrderMenuView({
  title = "El Ürünleri Mağazası",
  subtitle = "Ürün görseline tıklayarak çeşidini ve özelliklerini seçin, sepetinize ekleyin",
  defaultOrderChannel = "Online Sipariş",
}: OrderMenuViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Tümü");
  const [products, setProducts] = useState<FirestoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  const [customizing, setCustomizing] = useState<FirestoreProduct | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [selectedVariant, setSelectedVariant] = useState<number>(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, string>>({});
  const [modalPhone, setModalPhone] = useState("");
  const [modalNote, setModalNote] = useState("");

  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setLoadError("");

    fetchProducts()
      .then((items) => {
        if (alive) setProducts(items);
      })
      .catch((err) => {
        console.error("Ürün yükleme hatası:", err);
        if (alive) setLoadError("Ürünler yüklenirken bir hata oluştu.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category || "El Ürünleri")),
    );
    return ["Tümü", ...unique];
  }, [products]);

  const visibleCategories = useMemo(() => {
    if (selectedCategory === "Tümü") {
      return categories.filter((c) => c !== "Tümü");
    }
    return categories.filter((c) => c === selectedCategory);
  }, [categories, selectedCategory]);

  const modalImages = useMemo(
    () => getProductImages(customizing),
    [customizing],
  );
  const currentModalImage =
    modalImages[activeImageIndex] ?? modalImages[0] ?? undefined;

  const totalQty = cart.reduce((sum, line) => sum + line.qty, 0);
  const totalPrice = cart.reduce((sum, line) => sum + line.qty * line.price, 0);

  const add = (
    key: string,
    name: string,
    price: number,
    extras?: { itemNote?: string; itemPhone?: string },
  ) => {
    setSent(false);
    setCart((current) => {
      const found = current.find((line) => line.key === key);
      if (found) {
        return current.map((line) =>
          line.key === key ? { ...line, qty: line.qty + 1 } : line,
        );
      }
      return [
        ...current,
        {
          key,
          name,
          price: Number(price || 0),
          qty: 1,
          ...(extras?.itemNote ? { itemNote: extras.itemNote } : {}),
          ...(extras?.itemPhone ? { itemPhone: extras.itemPhone } : {}),
        },
      ];
    });
  };

  const dec = (key: string) => {
    setCart((current) =>
      current.flatMap((line) =>
        line.key === key ? (line.qty > 1 ? [{ ...line, qty: line.qty - 1 }] : []) : [line],
      ),
    );
  };

  const openOptionModal = (product: FirestoreProduct) => {
    setCustomizing(product);
    setActiveImageIndex(0);
    setSelectedVariant(0);
    setModalPhone(customerPhone);
    setModalNote("");

    const defaults: Record<number, string> = {};
    product.optionGroups?.forEach((group, index) => {
      if (group.options && group.options.length > 0) {
        defaults[index] = group.options[0];
      }
    });
    setSelectedOptions(defaults);
  };

  const showPrevImage = () => {
    if (modalImages.length <= 1) return;
    setActiveImageIndex((idx) => (idx - 1 + modalImages.length) % modalImages.length);
  };

  const showNextImage = () => {
    if (modalImages.length <= 1) return;
    setActiveImageIndex((idx) => (idx + 1) % modalImages.length);
  };

  const activeVariantPriceDiff = useMemo(() => {
    if (!customizing?.variants || customizing.variants.length === 0) return 0;
    return Number(customizing.variants[selectedVariant]?.priceDiff ?? 0);
  }, [customizing, selectedVariant]);

  const customizedUnitPrice = customizing
    ? Math.max(0, Number(customizing.price || 0) + activeVariantPriceDiff)
    : 0;

  const confirmCustomization = () => {
    if (!customizing) return;

    const variant =
      customizing.variants && customizing.variants.length > 0
        ? customizing.variants[selectedVariant]
        : undefined;

    const optionTexts =
      customizing.optionGroups
        ?.map((group, index) => {
          const val = selectedOptions[index];
          if (!val) return "";
          return group.title ? `${group.title}: ${val}` : val;
        })
        .filter(Boolean) ?? [];

    const cleanModalPhone = modalPhone.trim();
    const cleanModalNote = modalNote.trim();

    const labels = [variant?.name, ...optionTexts].filter(Boolean) as string[];
    const displayName =
      labels.length > 0 ? `${customizing.name} (${labels.join(", ")})` : customizing.name;
    const finalPrice = Math.max(
      0,
      Number(customizing.price || 0) + Number(variant?.priceDiff ?? 0),
    );
    const key = `${customizing.id}_${labels.join("_") || "standart"}_${cleanModalPhone}_${cleanModalNote}`;

    if (cleanModalPhone && !customerPhone.trim()) {
      setCustomerPhone(cleanModalPhone);
    }

    add(key, displayName, finalPrice, {
      itemPhone: cleanModalPhone,
      itemNote: cleanModalNote,
    });
    setCustomizing(null);
  };

  const submitOrder = async () => {
    if (cart.length === 0 || sending) return;

    const orderedLines = [...cart];
    const cleanName = customerName.trim();
    const firstItemPhone = orderedLines.find((l) => l.itemPhone)?.itemPhone || "";
    const cleanPhone = customerPhone.trim() || firstItemPhone;

    const itemNotesSummary = orderedLines
      .filter((l) => l.itemNote)
      .map((l) => `${l.name}: ${l.itemNote}`)
      .join(" | ");
    const cleanNote = [customerNote.trim(), itemNotesSummary]
      .filter(Boolean)
      .join(" — ");

    const items = Object.fromEntries(
      orderedLines.map((line) => {
        const extraLabel = [
          line.itemPhone ? `Tel: ${line.itemPhone}` : "",
          line.itemNote ? `Not: ${line.itemNote}` : "",
        ]
          .filter(Boolean)
          .join(", ");

        return [
          line.key,
          {
            name: extraLabel ? `${line.name} [${extraLabel}]` : line.name,
            price: line.price,
            quantity: line.qty,
          },
        ];
      }),
    );

    setSending(true);
    try {
      await createOrder({
        tableNumber: defaultOrderChannel,
        items,
        timestamp: new Date().toLocaleString("tr-TR"),
        totalPrice,
        completed: false,
        status: "Bekliyor",
        ...(cleanName ? { customerName: cleanName } : {}),
        ...(cleanPhone ? { customerPhone: cleanPhone } : {}),
        ...(cleanNote ? { customerNote: cleanNote } : {}),
      } as any);

      sendTelegramOrderNotification({
        channel: defaultOrderChannel,
        lines: orderedLines,
        totalPrice,
        customerName: cleanName,
        customerPhone: cleanPhone,
        customerNote: customerNote.trim(),
      }).catch((notifyErr) => {
        console.error("Telegram bildirimi gönderilemedi:", notifyErr);
      });

      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setCustomerNote("");
      setSent(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Sipariş gönderme hatası:", err);
      window.alert("Sipariş gönderilemedi. Lütfen tekrar deneyin.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />

      <main className="mx-auto max-w-6xl px-4 pb-36 pt-8 sm:px-6 lg:px-8">
        <header className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        </header>

        {sent && (
          <div className="mb-6 rounded-2xl border border-emerald-600/40 bg-emerald-500/10 p-4 font-semibold text-emerald-800 dark:text-emerald-300">
            Siparişiniz alındı. En kısa sürede hazırlanacaktır.
          </div>
        )}

        {!loading && !loadError && categories.length > 1 && (
          <div className="mb-8 flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border border-border bg-card text-foreground hover:bg-secondary"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {loading && (
          <div className="rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">
            Ürünler yükleniyor...
          </div>
        )}

        {!loading && loadError && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-10 text-center text-destructive">
            {loadError}
          </div>
        )}

        {!loading &&
          !loadError &&
          visibleCategories.map((cat) => {
            const items = products.filter(
              (p) => (p.category || "El Ürünleri") === cat,
            );
            if (items.length === 0) return null;

            return (
              <section key={cat} className="mb-12">
                <h2 className="mb-5 border-b border-border pb-2 text-xl font-bold text-foreground">
                  {cat}
                </h2>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((p) => {
                    const hasVariants = Boolean(p.variants && p.variants.length > 0);
                    const hasOptionGroups = Boolean(
                      p.optionGroups && p.optionGroups.length > 0,
                    );
                    const hasCustomizableFeatures = hasVariants || hasOptionGroups;
                    const cardImages = getProductImages(p);
                    const coverImage = cardImages[0];

                    return (
                      <article
                        key={p.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <button
                          type="button"
                          onClick={() => openOptionModal(p)}
                          aria-label={`${p.name} özelliklerini seç`}
                          className="group relative flex h-64 w-full items-center justify-center overflow-hidden bg-secondary text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-72"
                        >
                          {coverImage ? (
                            <img
                              src={coverImage}
                              alt={p.name}
                              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                              loading="lazy"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-5xl">
                              🎁
                            </div>
                          )}

                          {cardImages.length > 1 && (
                            <span className="absolute bottom-3 left-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                              {cardImages.length} fotoğraf
                            </span>
                          )}

                          <span className="absolute bottom-3 right-3 rounded-full bg-background/95 px-3 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur-sm">
                            {hasCustomizableFeatures
                              ? "Özellik Seç"
                              : "İncele / Seç"}
                          </span>
                        </button>
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => openOptionModal(p)}
                                className="text-left text-lg font-semibold leading-snug text-foreground hover:text-primary"
                              >
                                {p.name}
                              </button>
                              <span className="shrink-0 rounded-lg bg-primary/10 px-2.5 py-1 text-sm font-bold text-primary">
                                {formatPriceLabel(p.price)}
                              </span>
                            </div>

                            {p.description && (
                              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                {p.description}
                              </p>
                            )}

                            {hasVariants && (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {p.variants!.map((v, idx) => {
                                  const varTotal = Math.max(
                                    0,
                                    Number(p.price || 0) + Number(v.priceDiff || 0),
                                  );
                                  return (
                                    <span
                                      key={`${p.id}-var-${v.name}-${idx}`}
                                      className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground"
                                    >
                                      {v.name}
                                      {varTotal > 0 ? ` · ${varTotal} ₺` : ""}
                                    </span>
                                  );
                                })}
                              </div>
                            )}

                            {hasOptionGroups && (
                              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                                {p.optionGroups!.map((group, idx) => (
                                  <p key={`${p.id}-opt-${group.title}-${idx}`}>
                                    <span className="font-semibold text-foreground">
                                      {group.title}:
                                    </span>{" "}
                                    {group.options.join(", ")}
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="mt-5 flex gap-2">
                            <button
                              type="button"
                              onClick={() => openOptionModal(p)}
                              className="flex-1 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                            >
                              {hasCustomizableFeatures
                                ? "Özellik Seç & Ekle"
                                : "Sepete Ekle"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}

        {!loading && !loadError && products.length === 0 && (
          <div className="rounded-2xl border border-border bg-card p-10 text-center text-muted-foreground">
            Henüz satışa eklenmiş ürün bulunmuyor.
          </div>
        )}

        {cart.length > 0 && (
          <section
            className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-sm"
            aria-label="Sepet detayı"
          >
            <h2 className="text-lg font-bold text-foreground">Sepetiniz</h2>
            <ul className="mt-4 divide-y divide-border">
              {cart.map((line) => (
                <li
                  key={line.key}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-40 flex-1">
                    <p className="font-semibold text-foreground">{line.name}</p>
                    {line.itemPhone && (
                      <p className="text-xs text-muted-foreground">
                        Telefon: {line.itemPhone}
                      </p>
                    )}
                    {line.itemNote && (
                      <p className="text-xs text-muted-foreground">
                        Not: {line.itemNote}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      {line.price > 0
                        ? `Birim: ${line.price} ₺ · Toplam: ${line.price * line.qty} ₺`
                        : "Fiyat belirtilmedi"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => dec(line.key)}
                      aria-label={`${line.name} azalt`}
                      className="flex size-9 items-center justify-center rounded-full border border-border text-base font-bold text-foreground hover:bg-secondary"
                    >
                      −
                    </button>
                    <span className="w-7 text-center font-bold text-foreground">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        add(line.key, line.name, line.price, {
                          itemNote: line.itemNote,
                          itemPhone: line.itemPhone,
                        })
                      }
                      aria-label={`${line.name} artır`}
                      className="flex size-9 items-center justify-center rounded-full border border-border text-base font-bold text-foreground hover:bg-secondary"
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-border pt-5">
              <h3 className="text-base font-bold text-foreground">
                Alıcı Bilgileri ve Sipariş Notu
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alıcı adı soyadı"
                  className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Telefon numarası (ör. 05xx...)"
                  className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <textarea
                rows={3}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Sipariş notu, teslimat adresi veya özel isteklerinizi buraya yazabilirsiniz..."
                className="mt-3 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </section>
        )}
      </main>

      {customizing && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="optionModalTitle"
        >
          <div className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {currentModalImage && (
                <div className="mb-4">
                  <div className="relative overflow-hidden rounded-xl bg-secondary">
                    <img
                      src={currentModalImage}
                      alt={`${customizing.name} - görsel ${activeImageIndex + 1}`}
                      className="max-h-60 w-full object-contain sm:max-h-64"
                    />

                    {modalImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={showPrevImage}
                          aria-label="Önceki fotoğraf"
                          className="absolute left-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-lg font-bold text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          onClick={showNextImage}
                          aria-label="Sonraki fotoğraf"
                          className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-lg font-bold text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                        >
                          ›
                        </button>
                        <span className="absolute bottom-2 right-2 rounded-full bg-black/65 px-2.5 py-0.5 text-xs font-semibold text-white">
                          {activeImageIndex + 1} / {modalImages.length}
                        </span>
                      </>
                    )}
                  </div>

                  {modalImages.length > 1 && (
                    <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
                      {modalImages.map((imgUrl, idx) => (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          aria-label={`Fotoğraf ${idx + 1}`}
                          className={`size-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                            idx === activeImageIndex
                              ? "border-primary ring-2 ring-primary/30"
                              : "border-transparent opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`${customizing.name} küçük önizleme ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3
                    id="optionModalTitle"
                    className="text-xl font-bold text-foreground"
                  >
                    {customizing.name}
                  </h3>
                  {customizing.description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {customizing.description}
                    </p>
                  )}
                </div>
                <span className="shrink-0 rounded-lg bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
                  {formatPriceLabel(customizedUnitPrice)}
                </span>
              </div>

              {customizing.variants && customizing.variants.length > 0 && (
                <div className="mt-5">
                  <p className="mb-2 text-sm font-semibold text-foreground">
                    Varyantlar
                  </p>
                  <div className="space-y-2">
                    {customizing.variants.map((variant, index) => {
                      const diff = Number(variant.priceDiff ?? 0);
                      const totalForVariant = Math.max(
                        0,
                        Number(customizing.price || 0) + diff,
                      );
                      return (
                        <button
                          key={`${variant.name}-${index}`}
                          type="button"
                          onClick={() => setSelectedVariant(index)}
                          className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                            selectedVariant === index
                              ? "border-primary bg-primary/10 text-foreground"
                              : "border-border text-foreground hover:bg-secondary"
                          }`}
                        >
                          <span>{variant.name}</span>
                          <span className="font-bold text-primary">
                            {formatPriceLabel(totalForVariant)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {customizing.optionGroups?.map((group, groupIndex) => (
                <div key={`${group.title}-${groupIndex}`} className="mt-5">
                  <p className="mb-2 text-sm font-semibold text-foreground">
                    {group.title || "Ek tercih grubu"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.options.map((option) => {
                      const isSelected = selectedOptions[groupIndex] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            setSelectedOptions((current) => ({
                              ...current,
                              [groupIndex]: option,
                            }))
                          }
                          className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                            isSelected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-foreground hover:bg-secondary"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div className="mt-5 space-y-3 border-t border-border pt-4">
                <div>
                  <label
                    htmlFor="modal-customer-phone"
                    className="mb-1 block text-xs font-semibold text-foreground"
                  >
                    Telefon Numaranız
                  </label>
                  <input
                    id="modal-customer-phone"
                    type="tel"
                    value={modalPhone}
                    onChange={(e) => setModalPhone(e.target.value)}
                    placeholder="05xx xxx xx xx"
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-item-note"
                    className="mb-1 block text-xs font-semibold text-foreground"
                  >
                    Açıklama / Özel İstek
                  </label>
                  <textarea
                    id="modal-item-note"
                    rows={2}
                    value={modalNote}
                    onChange={(e) => setModalNote(e.target.value)}
                    placeholder="Ürünle ilgili özel notunuzu veya teslimat detayını yazabilirsiniz..."
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex shrink-0 gap-2 border-t border-border bg-card p-4">
              <button
                type="button"
                onClick={() => setCustomizing(null)}
                className="flex-1 rounded-xl bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={confirmCustomization}
                className="flex-1 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
              >
                Sepete Ekle
                {customizedUnitPrice > 0 ? ` · ${customizedUnitPrice} ₺` : ""}
              </button>
            </div>
          </div>
        </div>
      )}

      {totalQty > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 p-3 shadow-lg backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-1">
            <span className="flex-1 text-sm font-bold text-foreground sm:text-base">
              Sepet: {totalQty} ürün
              {totalPrice > 0 ? ` · ${totalPrice} ₺` : ""}
            </span>
            <button
              type="button"
              onClick={() => setCart([])}
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary"
            >
              Temizle
            </button>
            <button
              type="button"
              onClick={submitOrder}
              disabled={sending}
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {sending ? "Gönderiliyor..." : "Siparişi Gönder"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
