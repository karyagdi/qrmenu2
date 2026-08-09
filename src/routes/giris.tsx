import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { SiteNav } from "@/components/cafe/site-nav";

export const Route = createFileRoute("/giris")({
  head: () => ({
    meta: [
      {
        title: "Personel Girişi",
      },
      {
        name: "description",
        content:
          "Kafe yönetim paneli ve mutfak ekranı için personel giriş sayfası.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const passwordRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const pw = passwordRef.current?.value.trim() || "";

    if (pw === "admin") {
      sessionStorage.setItem("adminAuth", "true");
      sessionStorage.setItem("userRole", "admin");
      navigate({ to: "/panel" });
      return;
    }

    if (pw === "mutfak") {
      sessionStorage.setItem("adminAuth", "true");
      sessionStorage.setItem("userRole", "mutfak");
      navigate({ to: "/mutfak" });
      return;
    }

    setError(true);
    if (passwordRef.current) {
      passwordRef.current.value = "";
      passwordRef.current.focus();
    }
  }

  return (
    <>
      <SiteNav />
      <main className="mx-auto flex min-h-[75vh] max-w-md items-center px-4">
        <div className="card-soft w-full p-7">
          <h1 className="text-2xl font-bold">Yetkili girişi</h1>
          <p className="mt-2 text-muted-foreground">
            Yönetim veya mutfak paneline devam etmek için personel şifrenizi giriniz.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-3">
            <label htmlFor="staff-password" className="sr-only">Şifre</label>
            <input
              ref={passwordRef}
              id="staff-password"
              name="password"
              type="password"
              autoFocus
              autoComplete="current-password"
              placeholder="Şifre"
              onInput={() => setError(false)}
              className="relative z-10 w-full rounded-xl border border-input bg-background px-4 py-3 text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/25"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Giriş yap
            </button>
            {error && (
              <p className="text-sm font-semibold text-destructive">Yanlış şifre!</p>
            )}
          </form>
        </div>
      </main>
    </>
  );
}
