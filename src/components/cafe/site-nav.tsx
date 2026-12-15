import { Link } from "@tanstack/react-router";

export function SiteNav() {
  return (
    <nav
      style={{ backgroundColor: "#f9f8f3" }}
      className="sticky top-0 z-50 border-b border-border"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Link to="/" className="flex items-center">
          <img
            src="/logo.png"
            alt="Tuğba'nın Mutfağı"
            style={{
              filter: "brightness(1.05) contrast(1.08)",
              mixBlendMode: "multiply",
            }}
            className="h-11 w-auto object-contain sm:h-12"
          />
        </Link>

        <div className="flex items-center gap-2">
          <Link
            to="/menu"
            className="rounded-full px-4 py-1.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
            activeProps={{
              className: "bg-primary text-primary-foreground hover:bg-primary",
            }}
          >
            Ürünler
          </Link>
        </div>
      </div>
    </nav>
  );
}
