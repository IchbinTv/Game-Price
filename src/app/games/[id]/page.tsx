"use client";

// Game detail page: prices, history, and shop links.
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { subscribeToGame } from "@/lib/firestore";
import type { GameDoc, PriceEntry, PricePlatform } from "@/types/game";
import PriceChart from "@/components/PriceChart";

function formatDate(date?: Date) {
  if (!date) return "-";
  return date.toLocaleDateString("de-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function getSortedHistory(history: PriceEntry[]) {
  return [...history].sort(
    (a, b) => a.checkedAt.toMillis() - b.checkedAt.toMillis()
  );
}

function getInitialPrice(history: PriceEntry[], platform: PricePlatform) {
  const entry = getSortedHistory(history).find((item) => item.platform === platform);
  return entry?.priceCHF;
}

function getLatestPrice(history: PriceEntry[], platform: PricePlatform) {
  const entries = getSortedHistory(history).filter(
    (item) => item.platform === platform
  );
  return entries.at(-1)?.priceCHF;
}

export default function GameDetailPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const gameId = params?.id ?? "";
  const [game, setGame] = useState<GameDoc | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }

    // Live updates for the selected game.
    if (!gameId) return;
    const unsubscribe = subscribeToGame(gameId, setGame);
    return () => unsubscribe();
  }, [loading, user, router, gameId]);

  const history = useMemo(() => game?.priceHistory ?? [], [game?.priceHistory]);


  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-10 text-slate-400">
        Lade Spiel…
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-slate-950 p-10 text-slate-400">
        Spiel nicht gefunden.
      </div>
    );
  }

  const createdAt = game.createdAt?.toDate();
  const initialSteam = getInitialPrice(history, "steam");
  const initialInstant = getInitialPrice(history, "instant");
  const latestSteam = getLatestPrice(history, "steam");
  const latestInstant = getLatestPrice(history, "instant");

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Game Detail
            </p>
            <h1 className="text-3xl font-semibold text-slate-100">
              {game.title}
            </h1>
            <p className="text-sm text-slate-400">{game.description}</p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
          >
            Zurück
          </button>
        </header>

        <section className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 md:col-span-2">
            <h2 className="text-lg font-semibold text-slate-100">Preisverlauf</h2>
            <p className="text-xs text-slate-400">
              Zeigt die Entwicklung der Preise in CHF.
            </p>
            <div className="mt-4">
              <PriceChart history={history} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-200">Hinzugefügt am</h3>
              <p className="text-sm text-slate-400">{formatDate(createdAt)}</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200">Startpreise</h3>
              <p className="text-sm text-slate-400">
                Steam: {initialSteam ? `${initialSteam} CHF` : "-"}
              </p>
              <p className="text-sm text-slate-400">
                Instant Gaming: {initialInstant ? `${initialInstant} CHF` : "-"}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200">Aktuelle Preise</h3>
              <p className="text-sm text-slate-400">
                Steam: {latestSteam ? `${latestSteam} CHF` : "-"}
              </p>
              <p className="text-sm text-slate-400">
                Instant Gaming: {latestInstant ? `${latestInstant} CHF` : "-"}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {game.steamUrl && (
                <a
                  href={game.steamUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-blue-500 px-4 py-2 text-center text-xs font-semibold text-white transition hover:bg-blue-400"
                >
                  Auf Steam kaufen
                </a>
              )}
              {game.instantGamingUrl && (
                <a
                  href={game.instantGamingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-pink-400 px-4 py-2 text-center text-xs font-semibold text-pink-200 transition hover:border-pink-300"
                >
                  Auf Instant Gaming kaufen
                </a>
              )}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
