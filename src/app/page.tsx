"use client";

// Landing page with quick access to login or dashboard.
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";

export default function Home() {
  const { user, loading, login, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950">
      <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-10 px-6 py-16 text-center">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
            Game Preis Tracker
          </p>
          <h1 className="text-4xl font-semibold text-slate-100 md:text-5xl">
            Spiele hinzufügen und Preise in CHF verfolgen
          </h1>
          <p className="text-base text-slate-400 md:text-lg">
            Speichere Spiele, sieh aktuelle Preise auf Steam und Instant Gaming
            und verfolge den Verlauf als Liniendiagramm.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {loading ? (
            <span className="text-sm text-slate-400">Lade Login…</span>
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-full bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-400"
              >
                Zum Dashboard
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={login}
              className="rounded-full bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-400"
            >
              Mit Google einloggen
            </button>
          )}
        </div>

        <div className="grid w-full max-w-3xl gap-4 text-left md:grid-cols-3">
          {[
            "Games verwalten",
            "Preisverlauf in CHF",
            "Direkt zu den Shops",
          ].map((feature) => (
            <div
              key={feature}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-300"
            >
              {feature}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
