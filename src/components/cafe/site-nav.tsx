import { Link } from "@tanstack/react-router";

const links = [
  { to: "/", label: "Ana sayfa" },
  { to: "/menu", label: "Menü" },
  { to: "/masa", label: "Masadan sipariş" },
  { to: "/panel", label: "Yönetim" },
  { to: "/mutfak", label: "Mutfak" },
] as const;

export function SiteNav() {
  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/" className="mr-2 text-base font-bold">
          ☕ KafeQR
        </Link>
        <div className="flex flex-wrap items-center gap-1">
          {links.slice(1).map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <Link
          to="/giris"
          className="ml-auto rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Personel girişi
        </Link>
      </div>
    </nav>
  );
}