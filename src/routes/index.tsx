import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/cafe/site-nav";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KafeQR · Masadan QR ile Dijital Menü ve Sipariş" },
      {
        name: "description",
        content:
          "Misafirler masadaki karekodu okutup sipariş versin, mutfak anında görsün. Kafeniz için sade dijital menü ve sipariş sistemi.",
      },
      { property: "og:title", content: "KafeQR · Dijital Menü ve Sipariş" },
      {
        property: "og:description",
        content: "QR ile masadan sipariş, mutfak ekranı ve yönetim paneli tek yerde.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Yeni nesil deneyim
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">
              Dijital menüye
              <br />
              geçiş zamanı.
            </h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Misafirleriniz masadan kalkmadan sipariş versin, mutfak siparişi anında görsün.
              Kurulum yok, uygulama indirmek yok.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Menüyü incele
              </Link>
              <Link
                to="/masa"
                className="rounded-full border border-border bg-card px-6 py-3 font-semibold transition-colors hover:bg-secondary"
              >
                Masadan sipariş ver
              </Link>
            </div>

            <dl className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                { k: "QR ile sipariş", v: "Masa numarası otomatik" },
                { k: "Mutfak ekranı", v: "Sıralı iş listesi" },
                { k: "Yönetim paneli", v: "Ciro ve masa durumu" },
              ].map((f) => (
                <div key={f.k} className="card-soft p-4">
                  <dt className="font-semibold">{f.k}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex justify-center">
            <div className="card-soft w-full max-w-sm p-8 text-center">
              <div className="mx-auto flex size-44 items-center justify-center rounded-2xl bg-secondary text-6xl">
                📷
              </div>
              <h2 className="mt-6 text-xl font-bold">QR kodu okutun</h2>
              <p className="mt-2 text-muted-foreground">
                Telefon kameranızla masadaki karekodu taratın, menü hemen açılsın.
              </p>
              <div className="mt-6 rounded-xl border border-dashed border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                Her masa için ayrı bağlantı: <span className="font-semibold">/masa?no=7</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
