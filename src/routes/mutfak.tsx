import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteNav } from "@/components/cafe/site-nav";
import { getFirebaseClient } from "@/lib/firebase-client";

type KdsStatus =
  | "Bekliyor"
  | "Hazırlanıyor"
  | "Hazır"
  | "Teslim Edildi";

type Order = {
  id: string;
  tableNumber?: string | number;
  timestamp?: string;
  createdAt?: any;
  status?: KdsStatus | string;
  completed?: boolean;
  items?: Record<
    string,
    {
      name: string;
      quantity: number;
      price?: number;
    }
  >;
};

export const Route = createFileRoute("/mutfak")({
  head: () => ({
    meta: [
      {
        title: "Mutfak Paneli",
      },
      {
        name: "description",
        content: "Mutfak sipariş yönetim ekranı",
      },
    ],
  }),
  component: KitchenPage,
});

const tone: Record<string, string> = {
  Bekliyor: "border-l-destructive",
  Hazırlanıyor: "border-l-info",
  Hazır: "border-l-warning",
  "Teslim Edildi": "border-l-success",
};

function KitchenPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [clock, setClock] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (
      sessionStorage.getItem("adminAuth") !== "true" ||
      sessionStorage.getItem("userRole") !== "mutfak"
    ) {
      navigate({ to: "/giris" });
      return;
    }

    let unsub: any;

    getFirebaseClient()
      .then(({ db, firestore }) => {
        unsub = firestore.onSnapshot(
          firestore.collection(db, "orders"),
          (snapshot: any) => {
            const list: Order[] = [];

            snapshot.forEach((doc: any) => {
              list.push({
                id: doc.id,
                ...doc.data(),
              });
            });

            list.sort((a, b) => {
              const timeA =
                a.createdAt?.toMillis?.() || 0;

              const timeB =
                b.createdAt?.toMillis?.() || 0;

              return timeB - timeA;
            });

            setOrders(
              list.filter((order) => !order.completed)
            );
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
      unsub?.();
    };
  }, [navigate]);

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString("tr-TR")
      );
    };

    updateClock();

    const interval = setInterval(
      updateClock,
      1000
    );

    return () => {
      clearInterval(interval);
    };
  }, []);

  async function setStatus(
    id: string,
    status: KdsStatus
  ) {
    const { db, firestore } =
      await getFirebaseClient();

    await firestore.updateDoc(
      firestore.doc(db, "orders", id),
      {
        status,
      }
    );
  }

  function age(order: Order) {
    const ms =
      order.createdAt?.toMillis?.();

    if (!ms) {
      return "Yeni";
    }

    const minutes = Math.floor(
      (Date.now() - ms) / 60000
    );

    if (minutes < 1) {
      return "Az önce";
    }

    return `${minutes} dk önce`;
  }

  return (
    <>
      <SiteNav />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Mutfak Ekranı
            </h1>

            <p className="mt-1 text-muted-foreground">
              Firebase'den canlı sipariş akışı
            </p>
          </div>

          <div className="rounded-xl bg-muted px-4 py-2 font-semibold">
            {clock}
          </div>
        </header>

        {error && (
          <div className="mb-5 rounded-xl bg-destructive/10 p-4 text-destructive">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="card-soft p-12 text-center text-muted-foreground">
            Mutfakta bekleyen aktif sipariş yok.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {orders.map((order) => (
              <article
                key={order.id}
                className={`card-soft flex flex-col border-l-[6px] p-5 ${
                  tone[
                    order.status || "Bekliyor"
                  ] || tone.Bekliyor
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <strong className="text-lg">
                    Masa {order.tableNumber}
                  </strong>

                  <span className="text-sm text-muted-foreground">
                    {age(order)}
                  </span>
                </div>

                {order.timestamp && (
                  <p className="mb-3 text-xs text-muted-foreground">
                    {order.timestamp}
                  </p>
                )}

                <div className="mb-4 space-y-2">
                  {Object.values(
                    order.items || {}
                  ).map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between border-b border-dashed pb-2 text-sm"
                    >
                      <span>
                        {item.name}
                      </span>

                      <strong>
                        {item.quantity}×
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="mb-4 text-sm font-semibold">
                  Durum:{" "}
                  {order.status || "Bekliyor"}
                </div>

                <div className="mt-auto flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      setStatus(
                        order.id,
                        "Hazırlanıyor"
                      )
                    }
                    className="rounded-lg bg-info p-2 text-xs font-semibold text-info-foreground"
                  >
                    Hazırlanıyor
                  </button>

                  <button
                    onClick={() =>
                      setStatus(
                        order.id,
                        "Hazır"
                      )
                    }
                    className="rounded-lg bg-warning p-2 text-xs font-semibold text-warning-foreground"
                  >
                    Hazır
                  </button>

                  <button
                    onClick={() =>
                      setStatus(
                        order.id,
                        "Teslim Edildi"
                      )
                    }
                    className="rounded-lg bg-success p-2 text-xs font-semibold text-success-foreground"
                  >
                    Teslim
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
