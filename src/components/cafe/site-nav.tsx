import { Link } from "@tanstack/react-router";

// Geçici örnek PNG logo (kendi PNG logonla değiştirebilirsin)
const TEMP_LOGO_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

export function SiteNav() {
  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src={TEMP_LOGO_PNG}
            alt="Kafe Logosu"
            className="h-9 w-9 rounded-lg border border-border object-cover"
          />
          <span className="text-base font-bold tracking-tight text-foreground">
            Kafe
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to="/menu"
            className="rounded-full px-4 py-1.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
            activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}
          >
            Ürünler
          </Link>
        </div>
      </div>
    </nav>
  );
}

