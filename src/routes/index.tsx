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
      },import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/cafe/site-nav";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  QrCode,
  ChefHat,
  LayoutDashboard,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  Clock,
  Instagram,
  Facebook,
} from "lucide-react";
import heroImage from "@/assets/hero-cafe.jpg";
import qrScanImage from "@/assets/qr-scan.jpg";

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

const features = [
  {
    icon: QrCode,
    title: "QR ile sipariş",
    description: "Her masa için özel bağlantı. Misafir telefonuyla okutur, menü anında açılır.",
  },
  {
    icon: ChefHat,
    title: "Mutfak ekranı",
    description: "Gelen siparişler sıralı iş listesinde belirir; hazırlandığında tek dokunuşla güncellenir.",
  },
  {
    icon: LayoutDashboard,
    title: "Yönetim paneli",
    description: "Günlük ciro, popüler ürünler ve masa durumunu tek ekrandan takip edin.",
  },
];

const steps = [
  {
    number: "01",
    title: "Masadaki karekodu okutun",
    description: "Telefon kamerasıyla /masa?no=7 gibi özel bağlantıyı açar.",
  },
  {
    number: "02",
    title: "Dijital menüden seçin",
    description: "Kategoriler arasında gezinin, ürünleri sepete ekleyin.",
  },
  {
    number: "03",
    title: "Sipariş mutfağa düşsün",
    description: "Ödeme onayıyla birlikte mutfak ekranında sipariş hemen görünür.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNav />

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-12 sm:px-6 lg:px-8 lg:pt-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="order-2 lg:order-1">
            <div className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/70 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary"></span>
              </span>
              Yeni nesil deneyim
            </div>

            <h1 className="mt-6 animate-fade-in-up text-balance text-4xl font-semibold leading-[1.15] tracking-tight text-foreground sm:text-5xl lg:text-6xl animation-delay-200">
              Dijital menüye
              <br />
              <span className="text-primary">geçiş zamanı.</span>
            </h1>

            <p className="mt-6 animate-fade-in-up max-w-lg text-balance text-lg text-muted-foreground animation-delay-400">
              Misafirleriniz masadan kalkmadan sipariş versin, mutfak siparişi anında görsün.
              Kurulum yok, uygulama indirmek yok.
            </p>

            <div className="mt-8 animate-fade-in-up flex flex-wrap items-center gap-3 animation-delay-600">
              <Button
                size="lg"
                className="bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:translate-y-[-2px] hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/25"
                asChild
              >
                <a href="#nasil-calisir">
                  Menüyü incele
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-border/80 bg-background/60 transition-all hover:translate-y-[-2px] hover:bg-secondary"
                asChild
              >
                <Link to="/" hash="iletisim">
                  Masadan sipariş ver
                </Link>
              </Button>
            </div>

            <div className="mt-10 animate-fade-in-up grid grid-cols-3 gap-4 border-t border-border pt-6 animation-delay-1000">
              {[
                { k: "QR ile sipariş", v: "Masa numarası otomatik" },
                { k: "Mutfak ekranı", v: "Sıralı iş listesi" },
                { k: "Yönetim paneli", v: "Ciro ve masa durumu" },
              ].map((f) => (
                <div key={f.k} className="text-left">
                  <div className="text-sm font-semibold text-foreground">{f.k}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">{f.v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative animate-slide-in-right">
              <div className="absolute -right-8 -top-8 h-64 w-64 rounded-full bg-primary/10 blur-3xl"></div>
              <div className="absolute -bottom-10 -left-10 h-56 w-56 rounded-full bg-sage/15 blur-3xl"></div>
              <div className="relative animate-float rounded-2xl border border-border/50 bg-card p-2 shadow-2xl shadow-espresso/10">
                <img
                  src={heroImage}
                  alt="Müşteri kafede masadaki QR kodu telefonuyla okutuyor"
                  width={1344}
                  height={896}
                  className="rounded-xl object-cover"
                  loading="eager"
                />
                <div className="absolute -bottom-4 -left-4 rounded-xl border border-border/60 bg-card/95 p-3 shadow-lg backdrop-blur-sm animate-float-slow">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <QrCode className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground">QR kodu okutun</div>
                      <div className="text-xs text-muted-foreground">Menü hemen açılsın</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="ozellikler" className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 max-w-2xl text-center sm:mx-auto">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-primary">
              Özellikler
            </h2>
            <p className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground">
              Kafenizi dijitalleştirmenin en kolay yolu
            </p>
            <p className="mt-4 text-muted-foreground">
              KafeQR, misafir deneyimini hızlandırırken mutfak ve yönetim işlerinizi sadeleştirir.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, idx) => (
              <Card
                key={feature.title}
                className="group border-border/60 bg-card/70 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:bg-card hover:shadow-lg hover:shadow-primary/5"
                style={{ animationDelay: `${idx * 150}ms` }}
              >
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg text-foreground">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed text-muted-foreground">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="nasil-calisir" className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-warm/30 to-transparent"></div>
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex max-w-2xl flex-col items-start text-left sm:mx-auto sm:items-center sm:text-center">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-primary">
              Nasıl Çalışır
            </h2>
            <p className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground">
              Üç adımda masadan sipariş
            </p>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <div className="space-y-6">
                {steps.map((step, idx) => (
                  <div
                    key={step.number}
                    className="group flex gap-5 rounded-2xl border border-border/60 bg-card/60 p-5 transition-all duration-300 hover:-translate-x-1 hover:border-primary/30 hover:bg-card hover:shadow-md sm:p-6"
                    style={{ animationDelay: `${idx * 120}ms` }}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-lg font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      {step.number}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                      <p className="mt-1 text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <div className="relative mx-auto max-w-md">
                <div className="absolute inset-0 -rotate-3 rounded-3xl bg-primary/10"></div>
                <div className="relative rotate-2 rounded-3xl border border-border/60 bg-card p-4 shadow-xl shadow-espresso/10 transition-transform duration-500 hover:rotate-0">
                  <img
                    src={qrScanImage}
                    alt="Telefon ile QR kod tarama illüstrasyonu"
                    width={1024}
                    height={1024}
                    className="rounded-2xl object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="absolute -bottom-5 right-6 rounded-xl border border-border/60 bg-card/95 px-4 py-3 shadow-lg backdrop-blur-sm">
                  <div className="text-xs font-medium text-muted-foreground">Örnek bağlantı</div>
                  <div className="font-mono text-sm font-semibold text-foreground">/masa?no=7</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact / Location */}
      <section id="iletisim" className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-primary">
              İletişim
            </h2>
            <p className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground">
              Bize ulaşın, birlikte başlayalım
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-border/60 bg-card/70">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <MapPin className="h-5 w-5 text-primary" />
                  Adres
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  KafeQR Demo Lokasyonu
                  <br />
                  İstiklal Caddesi No: 42, Beyoğlu
                  <br />
                  İstanbul, Türkiye
                </p>
                <div className="aspect-video overflow-hidden rounded-xl border border-border bg-muted">
                  <iframe
                    title="KafeQR lokasyonu"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3011.595132543596!2d28.978358315412!3d41.037002979297!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cab7669c9f4883%3A0xcc953f1a2d6f0b88!2s%C4%B0stiklal%20Caddesi!5e0!3m2!1str!2str!4v1620000000000!5m2!1str!2str"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              <Card className="border-border/60 bg-card/70 transition-all hover:-translate-y-1 hover:shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base text-foreground">
                    <Phone className="h-5 w-5 text-primary" />
                    Telefon
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <a
                    href="tel:+902121234567"
                    className="text-lg font-medium text-foreground transition-colors hover:text-primary"
                  >
                    +90 212 123 45 67
                  </a>
                  <p className="mt-1 text-sm text-muted-foreground">Hafta içi 09:00 - 18:00</p>
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-card/70 transition-all hover:-translate-y-1 hover:shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base text-foreground">
                    <Mail className="h-5 w-5 text-primary" />
                    E-posta
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <a
                    href="mailto:merhaba@kafeqr.com"
                    className="text-lg font-medium text-foreground transition-colors hover:text-primary"
                  >
                    merhaba@kafeqr.com
                  </a>
                  <p className="mt-1 text-sm text-muted-foreground">7/24 yazabilirsiniz</p>
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-card/70 transition-all hover:-translate-y-1 hover:shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base text-foreground">
                    <Clock className="h-5 w-5 text-primary" />
                    Çalışma Saatleri
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground">
                    <span className="font-medium">Pazartesi - Cuma:</span> 09:00 - 22:00
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">Cumartesi - Pazar:</span> 10:00 - 23:00
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Separator className="bg-border/60" />

      {/* Footer */}
      <footer className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <Link to="/" className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <QrCode className="h-5 w-5" />
                </div>
                <span className="text-lg font-semibold tracking-tight text-foreground">
                  KafeQR
                </span>
              </Link>
              <p className="mt-4 max-w-xs text-sm text-muted-foreground">
                Masadan QR ile dijital menü ve sipariş deneyimi. Kafenizin işini kolaylaştırın,
                misafirinizi memnun edin.
              </p>
              <div className="mt-5 flex gap-3">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  aria-label="Instagram"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  aria-label="Facebook"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-foreground">Ürün</h4>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/" hash="ozellikler" className="transition-colors hover:text-foreground">
                    Özellikler
                  </Link>
                </li>
                <li>
                  <Link to="/" hash="nasil-calisir" className="transition-colors hover:text-foreground">
                    Nasıl Çalışır
                  </Link>
                </li>
                <li>
                  <a href="#iletisim" className="transition-colors hover:text-foreground">
                    Fiyatlandırma
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-foreground">Şirket</h4>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#iletisim" className="transition-colors hover:text-foreground">
                    Hakkımızda
                  </a>
                </li>
                <li>
                  <a href="#iletisim" className="transition-colors hover:text-foreground">
                    İletişim
                  </a>
                </li>
                <li>
                  <a href="#iletisim" className="transition-colors hover:text-foreground">
                    Blog
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-foreground">Yasal</h4>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="transition-colors hover:text-foreground">
                    Gizlilik Politikası
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-foreground">
                    Kullanım Koşulları
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-foreground">
                    KVKK Aydınlatma Metni
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <Separator className="my-10 bg-border/60" />

          <div className="flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
            <p>© {new Date().getFullYear()} KafeQR. Tüm hakları saklıdır.</p>
            <p className="flex items-center gap-1">
              <span>İstanbul, Türkiye</span>
              <MapPin className="h-4 w-4 text-primary" />
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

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
