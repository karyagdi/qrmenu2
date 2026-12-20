import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SiteNav } from "@/components/cafe/site-nav";
import { getFirebaseClient } from "@/lib/firebase-client";

type Item = {
  name: string;
  quantity: number;
  price: number;
};

type Order = {
  id: string;
  tableNumber?: number | string;
  items?: Record<string, Item>;
  timestamp?: string;
  createdAt?: any;
  completedAt?: any;
  totalPrice?: number;
  status?: string;
  completed?: boolean;
  customerName?: string;
  customerPhone?: string;
  customerNote?: string;
};

type Variant = {
  name: string;
  priceDiff: number;
};

type Opt = {
  title: string;
  options: string[];
};

type Product = {
  id: string;
  name: string;
  category?: string;
  price?: number | null;
  description?: string;
  imageUrl?: string;
  imageUrls?: string[];
  variants?: Variant[];
  optionGroups?: Opt[];
};

type Table = {
  id: string;
  tableNumber: number | string;
  tableName?: string;
};

type View =
  | "active"
  | "kasa"
  | "completed"
  | "products"
  | "tables";

const emptyProduct = {
  name: "",
  category: "",
  price: "",
  description: "",
  imageUrl: "",
  imageUrls: [] as string[],
  variants: [] as Variant[],
  optionGroups: [] as Opt[],
};

function getProductImages(product: Product): string[] {
  const extra = Array.isArray(product.imageUrls) ? product.imageUrls : [];
  return Array.from(
    new Set(
      [product.imageUrl, ...extra]
        .map((url) => (url ? String(url).trim() : ""))
        .filter(Boolean),
    ),
  );
}

export const Route = createFileRoute("/panel")({
  head: () => ({
    meta: [
      {
        title: "Kafe Yönetim Paneli",
      },
      {
        name: "description",
        content: "Kafe yönetim paneli",
      },
    ],
  }),
  component: Panel,
});

function dateOf(order: Order) {
  const values = [
    order.completedAt,
    order.createdAt,
  ];

  for (const value of values) {
    if (value?.toDate) {
      return value.toDate();
    }

    if (value?.toMillis) {
      return new Date(value.toMillis());
    }

    if (value) {
      const date = new Date(value);

      if (!isNaN(date.getTime())) {
        return date;
      }
    }
  }

  if (order.timestamp) {
    const match = order.timestamp.match(
      /(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/
    );

    if (match) {
      return new Date(
        Number(match[3]),
        Number(match[2]) - 1,
        Number(match[1]),
        Number(match[4]),
        Number(match[5]),
        Number(match[6] || 0)
      );
    }

    const date = new Date(order.timestamp);

    if (!isNaN(date.getTime())) {
      return date;
    }
  }

  return null;
}

function isCompleted(order: Order) {
  const completed: any = order.completed;

  if (
    completed === true ||
    completed === 1 ||
    String(completed).toLowerCase() === "true" ||
    String(completed) === "1"
  ) {
    return true;
  }

  const status = (order.status || "")
    .trim()
    .toLocaleLowerCase("tr-TR");

  return [
    "ödendi",
    "tamamlandı",
    "tamamlandi",
    "completed",
    "kapandı",
    "kapandi",
  ].includes(status);
}

function Panel() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tables, setTables] = useState<Table[]>([]);

  const [view, setView] =
    useState<View>("active");

  const [error, setError] = useState("");

  const [productOpen, setProductOpen] =
    useState(false);

  const [editId, setEditId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<any>(emptyProduct);

  const [files, setFiles] =
    useState<File[]>([]);

  const [savingProduct, setSavingProduct] =
    useState(false);

  const [tableNo, setTableNo] =
    useState("");

  const [tableName, setTableName] =
    useState("");

  const [start, setStart] =
    useState("");

  const [end, setEnd] =
    useState("");

  useEffect(() => {
    if (
      sessionStorage.getItem("adminAuth") !== "true" ||
      sessionStorage.getItem("userRole") !== "admin"
    ) {
      navigate({
        to: "/giris",
      });

      return;
    }

    let ordersUnsub: any;
    let productsUnsub: any;
    let tablesUnsub: any;

    getFirebaseClient()
      .then(({ db, firestore }) => {
        ordersUnsub = firestore.onSnapshot(
          firestore.collection(db, "orders"),
          (snapshot: any) => {
            const list: Order[] = [];

            snapshot.forEach((doc: any) => {
              list.push({
                id: doc.id,
                ...doc.data(),
              });
            });

            setOrders(list);
          },
          (err: any) => {
            setError(err.message);
          }
        );

        productsUnsub = firestore.onSnapshot(
          firestore.collection(
            db,
            "products"
          ),
          (snapshot: any) => {
            const list: Product[] = [];

            snapshot.forEach((doc: any) => {
              list.push({
                id: doc.id,
                ...doc.data(),
              });
            });

            setProducts(list);
          },
          (err: any) => {
            setError(err.message);
          }
        );

        tablesUnsub = firestore.onSnapshot(
          firestore.collection(
            db,
            "tables"
          ),
          (snapshot: any) => {
            const list: Table[] = [];

            snapshot.forEach((doc: any) => {
              list.push({
                id: doc.id,
                ...doc.data(),
              });
            });

            list.sort(
              (a, b) =>
                Number(a.tableNumber) -
                Number(b.tableNumber)
            );

            setTables(list);
          },
          (err: any) => {
            setError(err.message);
          }
        );
      })
      .catch((err) => {
        setError(err.message);
      });

    return () => {
      ordersUnsub?.();
      productsUnsub?.();
      tablesUnsub?.();
    };
  }, [navigate]);

  const shown = useMemo(() => {
    let result = orders.filter((order) => {
      if (view === "active") {
        return (
          !isCompleted(order) &&
          order.status !== "Kasada"
        );
      }

      if (view === "kasa") {
        return (
          !isCompleted(order) &&
          order.status === "Kasada"
        );
      }

      if (view === "completed") {
        return isCompleted(order);
      }

      return true;
    });

    if (view === "completed") {
      result = result.filter((order) => {
        const date = dateOf(order);

        if (!date) {
          return !start && !end;
        }

        if (
          start &&
          date < new Date(start)
        ) {
          return false;
        }

        if (
          end &&
          date > new Date(end)
        ) {
          return false;
        }

        return true;
      });
    }

    result.sort((a, b) => {
      const aTime =
        dateOf(a)?.getTime() || 0;

      const bTime =
        dateOf(b)?.getTime() || 0;

      return bTime - aTime;
    });

    return result;
  }, [
    orders,
    view,
    start,
    end,
  ]);

  const revenue =
    orders.reduce(
      (sum, order) =>
        sum +
        (Number(order.totalPrice) || 0),
      0
    );

  const pending =
    orders.filter(
      (order) =>
        !isCompleted(order)
    ).length;

  async function updateStatus(
    id: string,
    newStatus: string
  ) {
    try {
      const { db, firestore } =
        await getFirebaseClient();

      const data: any = {
        status: newStatus,
      };

      if (newStatus === "Ödendi") {
        data.completed = true;
        data.completedAt =
          new Date();
      }

      await firestore.updateDoc(
        firestore.doc(
          db,
          "orders",
          id
        ),
        data
      );
    } catch (err: any) {
      alert(
        "Sipariş güncellenemedi: " +
          err.message
      );
    }
  }

  async function remove(
    collectionName: string,
    id: string
  ) {
    if (
      !confirm(
        "Silmek istediğinize emin misiniz?"
      )
    ) {
      return;
    }

    try {
      const { db, firestore } =
        await getFirebaseClient();

      await firestore.deleteDoc(
        firestore.doc(
          db,
          collectionName,
          id
        )
      );
    } catch (err: any) {
      alert(
        "Silme işlemi başarısız: " +
          err.message
      );
    }
  }

  function editProduct(
    product?: Product
  ) {
    if (product) {
      const existingImages = getProductImages(product);
      setEditId(product.id);

      setForm({
        name: product.name,
        category:
          product.category || "",
        price:
          product.price !== undefined &&
          product.price !== null
            ? String(product.price)
            : "",
        description:
          product.description || "",
        imageUrl:
          existingImages[0] || "",
        imageUrls: existingImages,
        variants:
          product.variants || [],
        optionGroups:
          product.optionGroups || [],
      });
    } else {
      setEditId(null);

      setForm({
        ...emptyProduct,
        imageUrls: [],
        variants: [],
        optionGroups: [],
      });
    }

    setFiles([]);
    setProductOpen(true);
  }

  async function uploadImageToCloudinary(targetFile: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", targetFile);
    formData.append("upload_preset", "kafe_preset");

    const response = await fetch(
      "https://api.cloudinary.com/v1_1/dqlojvwme/image/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json();
    if (!data.secure_url) {
      throw new Error(data.error?.message || "Görsel yüklenemedi.");
    }
    return data.secure_url as string;
  }

  async function saveProduct() {
    if (!String(form.name || "").trim()) {
      alert("Ürün adı zorunludur.");
      return;
    }

    if (savingProduct) return;

    setSavingProduct(true);
    try {
      const existingImages: string[] = Array.isArray(form.imageUrls)
        ? form.imageUrls.filter(Boolean)
        : form.imageUrl
          ? [form.imageUrl]
          : [];

      const uploadedUrls =
        files.length > 0
          ? await Promise.all(files.map((f) => uploadImageToCloudinary(f)))
          : [];

      const mergedImages = Array.from(
        new Set([...existingImages, ...uploadedUrls].filter(Boolean))
      );

      const rawPrice = String(form.price ?? "").trim();
      const parsedPrice =
        rawPrice === "" ? 0 : Number(rawPrice);

      const productData = {
        name: String(form.name).trim(),
        category:
          String(form.category || "").trim() || "Genel",
        price: Number.isNaN(parsedPrice) ? 0 : parsedPrice,
        description: form.description || "",
        imageUrl: mergedImages[0] || "",
        imageUrls: mergedImages,
        variants: form.variants || [],
        optionGroups: form.optionGroups || [],
      };

      const { db, firestore } =
        await getFirebaseClient();

      if (editId) {
        await firestore.updateDoc(
          firestore.doc(
            db,
            "products",
            editId
          ),
          productData
        );
      } else {
        await firestore.addDoc(
          firestore.collection(
            db,
            "products"
          ),
          productData
        );
      }

      setFiles([]);
      setProductOpen(false);
    } catch (err: any) {
      alert(
        "Ürün kaydedilemedi: " +
          err.message
      );
    } finally {
      setSavingProduct(false);
    }
  }

  async function addTable() {
    if (!tableNo) {
      alert(
        "Masa numarası giriniz."
      );

      return;
    }

    try {
      const { db, firestore } =
        await getFirebaseClient();

      await firestore.addDoc(
        firestore.collection(
          db,
          "tables"
        ),
        {
          tableNumber:
            Number(tableNo),

          tableName:
            tableName ||
            `Masa ${tableNo}`,
        }
      );

      setTableNo("");
      setTableName("");
    } catch (err: any) {
      alert(
        "Masa eklenemedi: " +
          err.message
      );
    }
  }

  function printQR() {
    const printWindow =
      window.open(
        "",
        "_blank"
      );

    if (!printWindow) {
      return;
    }

    const baseUrl =
      location.origin;

    const cards =
      tables
        .map((table) => {
          const link =
            `${baseUrl}/masa?no=` +
            `${table.tableNumber}&reset=1`;

          const qr =
            "https://api.qrserver.com/v1/create-qr-code/" +
            "?size=200x200&data=" +
            encodeURIComponent(
              link
            );

          return `
            <div
              style="
                display:inline-block;
                border:2px dashed #333;
                padding:20px;
                margin:15px;
                border-radius:12px;
              "
            >
              <h3>
                ${
                  table.tableName ||
                  `Masa ${table.tableNumber}`
                }
              </h3>

              <img
                src="${qr}"
                width="180"
              >

              <p>
                Masa ${table.tableNumber}
              </p>
            </div>
          `;
        })
        .join("");

    printWindow.document.write(`
      <html>
        <head>
          <title>
            Masa QR Kodları
          </title>
        </head>

        <body
          style="
            font-family:Arial;
            text-align:center;
          "
        >
          <h2>
            Masa QR Kodları
          </h2>

          ${cards}
        </body>
      </html>
    `);

    printWindow.document.close();

    setTimeout(
      () => {
        printWindow.print();
      },
      1000
    );
  }

  function exportCsv() {
    if (
      orders.length === 0
    ) {
      alert(
        "Sipariş bulunmuyor."
      );

      return;
    }

    let csv =
      "Masa,Tarih,Urun,Adet,Fiyat,Toplam,Durum\n";

    orders.forEach(
      (order) => {
        Object.values(
          order.items || {}
        ).forEach(
          (item) => {
            csv +=
              `${order.tableNumber},` +
              `"${order.timestamp || ""}",` +
              `"${item.name}",` +
              `${item.quantity},` +
              `${item.price},` +
              `${
                item.quantity *
                item.price
              },` +
              `${order.status || "Bekliyor"}\n`;
          }
        );
      }
    );

    const blob =
      new Blob(
        [
          "\ufeff" +
            csv,
        ],
        {
          type: "text/csv;charset=utf-8",
        }
      );

    const url =
      URL.createObjectURL(
        blob
      );

    const link =
      document.createElement(
        "a"
      );

    link.href = url;
    link.download =
      "siparisler.csv";

    link.click();

    URL.revokeObjectURL(
      url
    );
  }

  function logout() {
    sessionStorage.clear();

    navigate({
      to: "/giris",
    });
  }

  return (
    <>
      <SiteNav />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Kafe Yönetim Paneli
            </h1>

            <p className="mt-1 text-muted-foreground">
              Canlı Firebase yönetimi
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={
                exportCsv
              }
              className="rounded-xl border px-4 py-2 text-sm font-semibold"
            >
              CSV Rapor
            </button>

            <button
              onClick={
                logout
              }
              className="rounded-xl border px-4 py-2 text-sm"
            >
              Çıkış
            </button>
          </div>
        </header>

        {error && (
          <p className="mb-4 rounded-xl bg-destructive/10 p-3 text-destructive">
            {error}
          </p>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <Stat
            n={
              orders.length
            }
            t="Toplam sipariş"
          />

          <Stat
            n={
              pending
            }
            t="Aktif sipariş"
          />

          <Stat
            n={`₺${revenue.toFixed(
              2
            )}`}
            t="Toplam gelir"
          />
        </section>

        <nav className="my-6 flex flex-wrap gap-2">
          {(
            [
              [
                "active",
                "Yeni Siparişler",
              ],
              [
                "kasa",
                "Kasa",
              ],
              [
                "completed",
                "Tamamlananlar",
              ],
              [
                "products",
                "Ürünler",
              ],
              [
                "tables",
                "Masalar & QR",
              ],
            ] as [
              View,
              string,
            ][]
          ).map(
            ([value, label]) => (
              <button
                key={
                  value
                }
                onClick={() =>
                  setView(
                    value
                  )
                }
                className={
                  `rounded-full px-4 py-2 text-sm font-semibold ${
                    view === value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`
                }
              >
                {label}
              </button>
            )
          )}
        </nav>

        {view ===
        "products" ? (
          <ProductsSection
            products={
              products
            }
            editProduct={
              editProduct
            }
            remove={
              remove
            }
          />
        ) : view ===
          "tables" ? (
          <TablesSection
            tables={
              tables
            }
            tableNo={
              tableNo
            }
            setTableNo={
              setTableNo
            }
            tableName={
              tableName
            }
            setTableName={
              setTableName
            }
            addTable={
              addTable
            }
            printQR={
              printQR
            }
            remove={
              remove
            }
          />
        ) : (
          <OrdersSection
            view={
              view
            }
            shown={
              shown
            }
            start={
              start
            }
            setStart={
              setStart
            }
            end={
              end
            }
            setEnd={
              setEnd
            }
            updateStatus={
              updateStatus
            }
            remove={
              remove
            }
          />
        )}

        {productOpen && (
          <ProductModal
            editId={
              editId
            }
            form={
              form
            }
            setForm={
              setForm
            }
            files={
              files
            }
            setFiles={
              setFiles
            }
            saving={
              savingProduct
            }
            saveProduct={
              saveProduct
            }
            close={() => {
              if (!savingProduct) {
                setFiles([]);
                setProductOpen(false);
              }
            }}
          />
        )}
      </main>
    </>
  );
}

function ProductsSection({
  products,
  editProduct,
  remove,
}: {
  products: Product[];
  editProduct: (
    product?: Product
  ) => void;
  remove: (
    collection: string,
    id: string
  ) => void;
}) {
  return (
    <section>
      <div className="mb-4 flex justify-between">
        <h2 className="text-xl font-bold">
          Ürünler (
          {products.length})
        </h2>

        <button
          onClick={() =>
            editProduct()
          }
          className="rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground"
        >
          + Ürün Ekle
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const imgs = getProductImages(product);
          const cover = imgs[0];

          return (
            <article
              key={
                product.id
              }
              className="card-soft p-4"
            >
              {cover && (
                <div className="relative mb-3">
                  <img
                    src={cover}
                    alt={product.name}
                    className="h-36 w-full rounded-xl object-cover"
                  />
                  {imgs.length > 1 && (
                    <span className="absolute bottom-2 right-2 rounded-full bg-black/65 px-2.5 py-0.5 text-xs font-semibold text-white">
                      {imgs.length} fotoğraf
                    </span>
                  )}
                </div>
              )}

              <h3 className="font-bold">
                {
                  product.name
                }
              </h3>

              <p className="text-sm text-muted-foreground">
                {product.category ||
                  "Genel"}
                {Number(product.price) > 0
                  ? ` · ₺${product.price}`
                  : " · Fiyat opsiyonel"}
              </p>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() =>
                    editProduct(
                      product
                    )
                  }
                  className="rounded-lg bg-muted px-3 py-2 text-sm"
                >
                  Düzenle
                </button>

                <button
                  onClick={() =>
                    remove(
                      "products",
                      product.id
                    )
                  }
                  className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                  Sil
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function TablesSection({
  tables,
  tableNo,
  setTableNo,
  tableName,
  setTableName,
  addTable,
  printQR,
  remove,
}: {
  tables: Table[];
  tableNo: string;
  setTableNo: (
    value: string
  ) => void;
  tableName: string;
  setTableName: (
    value: string
  ) => void;
  addTable: () => void;
  printQR: () => void;
  remove: (
    collection: string,
    id: string
  ) => void;
}) {
  return (
    <section>
      <div className="card-soft mb-5 grid gap-3 p-5 sm:grid-cols-[1fr_2fr_auto]">
        <input
          value={
            tableNo
          }
          onChange={(e) =>
            setTableNo(
              e.target.value
            )
          }
          type="number"
          placeholder="Masa no"
          className="rounded-xl border bg-background px-3 py-2"
        />

        <input
          value={
            tableName
          }
          onChange={(e) =>
            setTableName(
              e.target.value
            )
          }
          placeholder="Masa adı / konumu"
          className="rounded-xl border bg-background px-3 py-2"
        />

        <button
          onClick={
            addTable
          }
          className="rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground"
        >
          Masa Ekle
        </button>
      </div>

      <div className="mb-4 flex justify-between">
        <h2 className="text-xl font-bold">
          Masalar (
          {tables.length})
        </h2>

        <button
          onClick={
            printQR
          }
          className="rounded-xl border px-4 py-2 font-semibold"
        >
          Tüm QR'ları Yazdır
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tables.map(
          (table) => {
            const link =
              `${location.origin}/masa?no=` +
              `${table.tableNumber}&reset=1`;

            const qrUrl =
              "https://api.qrserver.com/v1/create-qr-code/" +
              "?size=140x140&data=" +
              encodeURIComponent(
                link
              );

            return (
              <article
                key={
                  table.id
                }
                className="card-soft p-4 text-center"
              >
                <img
                  className="mx-auto mb-2 size-28"
                  src={
                    qrUrl
                  }
                  alt={`Masa ${table.tableNumber} QR`}
                />

                <b>
                  {table.tableName ||
                    `Masa ${table.tableNumber}`}
                </b>

                <p className="text-sm text-muted-foreground">
                  Masa{" "}
                  {
                    table.tableNumber
                  }
                </p>

                <button
                  onClick={() =>
                    remove(
                      "tables",
                      table.id
                    )
                  }
                  className="mt-3 text-sm font-semibold text-destructive"
                >
                  Sil
                </button>
              </article>
            );
          }
        )}
      </div>
    </section>
  );
}

function OrdersSection({
  view,
  shown,
  start,
  setStart,
  end,
  setEnd,
  updateStatus,
  remove,
}: {
  view: View;
  shown: Order[];
  start: string;
  setStart: (
    value: string
  ) => void;
  end: string;
  setEnd: (
    value: string
  ) => void;
  updateStatus: (
    id: string,
    status: string
  ) => void;
  remove: (
    collection: string,
    id: string
  ) => void;
}) {
  return (
    <section>
      {view ===
        "completed" && (
        <div className="card-soft mb-4 grid gap-3 p-4 sm:grid-cols-3">
          <input
            type="datetime-local"
            value={
              start
            }
            onChange={(e) =>
              setStart(
                e.target.value
              )
            }
            className="rounded-xl border bg-background px-3 py-2"
          />

          <input
            type="datetime-local"
            value={
              end
            }
            onChange={(e) =>
              setEnd(
                e.target.value
              )
            }
            className="rounded-xl border bg-background px-3 py-2"
          />

          <button
            onClick={() => {
              setStart("");
              setEnd("");
            }}
            className="rounded-xl bg-muted px-3 py-2"
          >
            Filtreyi Temizle
          </button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map(
          (order) => (
            <OrderCard
              key={
                order.id
              }
              order={
                order
              }
              view={
                view
              }
              updateStatus={
                updateStatus
              }
              remove={() =>
                remove(
                  "orders",
                  order.id
                )
              }
            />
          )
        )}
      </div>

      {shown.length ===
        0 && (
        <p className="card-soft p-12 text-center text-muted-foreground">
          Sipariş bulunmuyor.
        </p>
      )}
    </section>
  );
}

function ProductModal({
  editId,
  form,
  setForm,
  files,
  setFiles,
  saving,
  saveProduct,
  close,
}: {
  editId: string | null;
  form: any;
  setForm: (
    value: any
  ) => void;
  files: File[];
  setFiles: (
    value: File[]
  ) => void;
  saving: boolean;
  saveProduct: () => void;
  close: () => void;
}) {
  const existingImages: string[] = Array.isArray(form.imageUrls)
    ? form.imageUrls
    : form.imageUrl
      ? [form.imageUrl]
      : [];

  const removeExistingImage = (index: number) => {
    const next = existingImages.filter((_, i) => i !== index);
    setForm({
      ...form,
      imageUrls: next,
      imageUrl: next[0] || "",
    });
  };

  const removeSelectedFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-2xl bg-background p-6">
        <h2 className="text-xl font-bold">
          {editId
            ? "Ürünü Düzenle"
            : "Yeni Ürün"}
        </h2>

        <div className="mt-4 grid gap-3">
          <input
            value={
              form.name
            }
            onChange={(e) =>
              setForm({
                ...form,
                name:
                  e.target
                    .value,
              })
            }
            placeholder="Ürün adı (zorunlu)"
            className="rounded-xl border bg-background px-3 py-2"
          />

          <input
            value={
              form.category
            }
            onChange={(e) =>
              setForm({
                ...form,
                category:
                  e.target
                    .value,
              })
            }
            placeholder="Kategori"
            className="rounded-xl border bg-background px-3 py-2"
          />

          <input
            value={
              form.price
            }
            onChange={(e) =>
              setForm({
                ...form,
                price:
                  e.target
                    .value,
              })
            }
            type="number"
            placeholder="Fiyat (isteğe bağlı)"
            className="rounded-xl border bg-background px-3 py-2"
          />

          <textarea
            value={
              form.description
            }
            onChange={(e) =>
              setForm({
                ...form,
                description:
                  e.target
                    .value,
              })
            }
            placeholder="Açıklama"
            className="rounded-xl border bg-background px-3 py-2"
          />

          <div className="rounded-xl border p-3">
            <label className="mb-2 block text-sm font-semibold">
              Ürün Fotoğrafları (birden fazla seçebilirsiniz)
            </label>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const picked = Array.from(e.target.files || []);
                if (picked.length > 0) {
                  setFiles([...files, ...picked]);
                }
                e.target.value = "";
              }}
              className="w-full text-sm"
            />

            {existingImages.length > 0 && (
              <div className="mt-3">
                <p className="mb-1.5 text-xs text-muted-foreground">
                  Kayıtlı fotoğraflar ({existingImages.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {existingImages.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative size-20 overflow-hidden rounded-lg border"
                    >
                      <img
                        src={url}
                        alt={`Fotoğraf ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute bottom-0 left-0 right-0 bg-black/65 text-center text-[10px] font-semibold text-white">
                          Kapak
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeExistingImage(idx)}
                        aria-label="Fotoğrafı kaldır"
                        className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/75 text-xs font-bold text-white"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {files.length > 0 && (
              <div className="mt-3">
                <p className="mb-1.5 text-xs text-muted-foreground">
                  Yüklenecek yeni dosyalar ({files.length})
                </p>
                <ul className="space-y-1 text-xs">
                  {files.map((f, idx) => (
                    <li
                      key={`${f.name}-${idx}`}
                      className="flex items-center justify-between rounded-lg bg-muted px-2.5 py-1.5"
                    >
                      <span className="truncate">{f.name}</span>
                      <button
                        type="button"
                        onClick={() => removeSelectedFile(idx)}
                        className="ml-2 font-bold text-destructive"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <Editor
            title="Varyantlar"
            rows={
              form.variants
            }
            setRows={(rows) =>
              setForm({
                ...form,
                variants:
                  rows,
              })
            }
            variant
          />

          <Editor
            title="Ek tercih grupları"
            rows={
              form.optionGroups
            }
            setRows={(rows) =>
              setForm({
                ...form,
                optionGroups:
                  rows,
              })
            }
          />

          <div className="flex gap-2">
            <button
              onClick={
                saveProduct
              }
              disabled={saving}
              className="flex-1 rounded-xl bg-primary p-3 font-semibold text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Kaydediliyor..." : "Kaydet"}
            </button>

            <button
              onClick={
                close
              }
              disabled={saving}
              className="rounded-xl bg-muted px-5 disabled:opacity-60"
            >
              İptal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({
  n,
  t,
}: {
  n: any;
  t: string;
}) {
  return (
    <div className="card-soft p-5">
      <div className="text-2xl font-bold">
        {n}
      </div>

      <div className="text-sm text-muted-foreground">
        {t}
      </div>
    </div>
  );
}

function OrderCard({
  order,
  view,
  updateStatus,
  remove,
}: {
  order: Order;
  view: View;
  updateStatus: (
    id: string,
    status: string
  ) => void;
  remove: () => void;
}) {
  const date =
    dateOf(order);

  return (
    <article className="card-soft p-5">
      <div className="flex justify-between gap-3">
        <b className="rounded-full bg-primary px-3 py-1 text-primary-foreground">
          {order.tableNumber || "Online Sipariş"}
        </b>

        <b className="text-sm">
          {order.status ||
            "Bekliyor"}
        </b>
      </div>

      {(order.customerName || order.customerPhone || order.customerNote) && (
        <div className="mt-3 space-y-1 rounded-xl bg-muted/60 p-3 text-xs">
          {order.customerName && (
            <p>
              <b>Alıcı:</b> {order.customerName}
            </p>
          )}
          {order.customerPhone && (
            <p>
              <b>Telefon:</b> {order.customerPhone}
            </p>
          )}
          {order.customerNote && (
            <p>
              <b>Not:</b> {order.customerNote}
            </p>
          )}
        </div>
      )}

      <p className="my-3 text-xs text-muted-foreground">
        {date
          ? date.toLocaleString(
              "tr-TR"
            )
          : order.timestamp ||
            "Tarih yok"}
      </p>

      {Object.values(
        order.items || {}
      ).map(
        (item, index) => (
          <div
            key={
              index
            }
            className="flex justify-between border-b border-dashed py-1 text-sm"
          >
            <span>
              {
                item.name
              }{" "}
              (
              {
                item.quantity
              }
              x)
            </span>

            <span>
              ₺
              {item.price *
                item.quantity}
            </span>
          </div>
        )
      )}

      <div className="mt-3 flex justify-between font-bold">
        <span>
          Toplam
        </span>

        <span>
          ₺
          {order.totalPrice ||
            0}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {view ===
          "active" && (
          <>
            <button
              onClick={() =>
                updateStatus(
                  order.id,
                  "Hazırlanıyor"
                )
              }
              className="rounded-lg bg-info px-2 py-2 text-xs font-semibold text-info-foreground"
            >
              Hazırlanıyor
            </button>

            <button
              onClick={() =>
                updateStatus(
                  order.id,
                  "Hazır"
                )
              }
              className="rounded-lg bg-warning px-2 py-2 text-xs font-semibold text-warning-foreground"
            >
              Hazır
            </button>

            <button
              onClick={() =>
                updateStatus(
                  order.id,
                  "Kasada"
                )
              }
              className="rounded-lg bg-destructive px-2 py-2 text-xs font-semibold text-destructive-foreground"
            >
              Kasaya Gönder
            </button>
          </>
        )}

        {view ===
          "kasa" && (
          <button
            onClick={() =>
              updateStatus(
                order.id,
                "Ödendi"
              )
            }
            className="rounded-lg bg-success px-3 py-2 text-xs font-semibold text-success-foreground"
          >
            Ödendi
            (Kapat)
          </button>
        )}

        <button
          onClick={
            remove
          }
          className="rounded-lg bg-muted px-3 py-2 text-xs text-destructive"
        >
          Sil
        </button>
      </div>
    </article>
  );
}

function Editor({
  title,
  rows,
  setRows,
  variant = false,
}: {
  title: string;
  rows: any[];
  setRows: (
    rows: any[]
  ) => void;
  variant?: boolean;
}) {
  return (
    <div className="rounded-xl border p-3">
      <div className="mb-2 flex justify-between">
        <b>
          {title}
        </b>

        <button
          type="button"
          onClick={() =>
            setRows([
              ...rows,
              variant
                ? {
                    name: "",
                    priceDiff: 0,
                  }
                : {
                    title: "",
                    options: [],
                  },
            ])
          }
          className="text-sm font-semibold text-primary"
        >
          + Ekle
        </button>
      </div>

      {rows.map(
        (row, index) => (
          <div
            key={
              index
            }
            className="mb-2 flex gap-2"
          >
            {variant ? (
              <>
                <input
                  value={
                    row.name
                  }
                  onChange={(e) => {
                    const next =
                      [
                        ...rows,
                      ];

                    next[index] =
                      {
                        ...row,
                        name:
                          e
                            .target
                            .value,
                      };

                    setRows(
                      next
                    );
                  }}
                  placeholder="Ad"
                  className="min-w-0 flex-1 rounded-lg border px-2 py-1"
                />

                <input
                  value={
                    row.priceDiff
                  }
                  onChange={(e) => {
                    const next =
                      [
                        ...rows,
                      ];

                    next[index] =
                      {
                        ...row,
                        priceDiff:
                          Number(
                            e
                              .target
                              .value
                          ),
                      };

                    setRows(
                      next
                    );
                  }}
                  type="number"
                  placeholder="Fark"
                  className="w-24 rounded-lg border px-2 py-1"
                />
              </>
            ) : (
              <>
                <input
                  value={
                    row.title
                  }
                  onChange={(e) => {
                    const next =
                      [
                        ...rows,
                      ];

                    next[index] =
                      {
                        ...row,
                        title:
                          e
                            .target
                            .value,
                      };

                    setRows(
                      next
                    );
                  }}
                  placeholder="Grup"
                  className="w-1/3 rounded-lg border px-2 py-1"
                />

                <input
                  value={(
                    row.options ||
                    []
                  ).join(
                    ", "
                  )}
                  onChange={(e) => {
                    const next =
                      [
                        ...rows,
                      ];

                    next[index] =
                      {
                        ...row,
                        options:
                          e.target.value
                            .split(
                              ","
                            )
                            .map(
                              (
                                value
                              ) =>
                                value.trim()
                            )
                            .filter(
                              Boolean
                            ),
                      };

                    setRows(
                      next
                    );
                  }}
                  placeholder="Az, Orta, Çok"
                  className="min-w-0 flex-1 rounded-lg border px-2 py-1"
                />
              </>
            )}

            <button
              type="button"
              onClick={() =>
                setRows(
                  rows.filter(
                    (
                      _,
                      i
                    ) =>
                      i !==
                      index
                  )
                )
              }
              className="text-destructive"
            >
              ×
            </button>
          </div>
        )
      )}
    </div>
  );
}
