"use client";

// Dashboard: add games and list existing ones.
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { createGame, deleteGame, subscribeToUserGames } from "@/lib/firestore";
import type { GameDoc } from "@/types/game";
import GameCard from "@/components/GameCard";

const initialFormState = {
  title: "",
  description: "",
  steamUrl: "",
  instantGamingUrl: "",
  steamPrice: "",
  instantPrice: "",
};

type SteamResult = {
  appId: number;
  name: string;
  description: string;
  imageUrl: string;
  priceCHF: number | null;
  steamUrl: string;
};

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [games, setGames] = useState<GameDoc[]>([]);
  const [form, setForm] = useState(initialFormState);
  const [steamImageUrl, setSteamImageUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [steamQuery, setSteamQuery] = useState("");
  const [steamResults, setSteamResults] = useState<SteamResult[]>([]);
  const [steamLoading, setSteamLoading] = useState(false);
  const [steamError, setSteamError] = useState("");
  const [steamLocked, setSteamLocked] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GameDoc | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }

    if (user) {
      // Live updates for this user's games.
      const unsubscribe = subscribeToUserGames(user.uid, setGames);
      return () => unsubscribe();
    }
  }, [loading, user, router]);

  const canSubmit = useMemo(() => {
    return steamLocked && form.title.trim().length > 0;
  }, [steamLocked, form.title]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!user || !canSubmit) return;

    setSaving(true);
    try {
      const docRef = await createGame({
        userId: user.uid,
        title: form.title.trim(),
        description: form.description.trim(),
        imageUrl: steamImageUrl || undefined,
        steamUrl: form.steamUrl.trim(),
        instantGamingUrl: form.instantGamingUrl.trim(),
        steamPriceCHF: form.steamPrice ? Number(form.steamPrice) : undefined,
        instantPriceCHF: form.instantPrice ? Number(form.instantPrice) : undefined,
      });

      // Keep Steam selection so user doesn't need to search again.
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await deleteGame(deleteTarget.id);
    setDeleteTarget(null);
  }

  async function handleSteamSearch() {
    if (!steamQuery.trim()) return;
    setSteamLoading(true);
    setSteamError("");
    try {
      const response = await fetch(`/api/steam/search?q=${encodeURIComponent(steamQuery.trim())}`);
      const data = (await response.json()) as { results: SteamResult[] };
      setSteamResults(data.results ?? []);
    } catch {
      setSteamError("Steam Suche fehlgeschlagen.");
    } finally {
      setSteamLoading(false);
    }
  }

  function applySteamResult(result: SteamResult) {
    setForm((prev) => ({
      ...prev,
      title: result.name,
      description: result.description || prev.description,
      steamUrl: result.steamUrl,
      steamPrice: result.priceCHF ? String(result.priceCHF) : prev.steamPrice,
    }));
    setSteamImageUrl(result.imageUrl || "");
    setSteamLocked(true);
  }

  function resetSteamSelection() {
    setSteamLocked(false);
    setSteamResults([]);
    setSteamQuery("");
    setSteamImageUrl("");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 p-10 text-slate-400">
        Lade Dashboard…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-slate-100">Dashboard</h1>
            <p className="text-sm text-slate-400">
              Spiele hinzufügen und Preisverläufe verfolgen.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
            >
              Startseite
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
            >
              Logout
            </button>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-slate-100">
            Neues Game hinzufügen
          </h2>
          <p className="text-sm text-slate-400">
            Titel, Beschreibung, Preise und Bild angeben.
          </p>

          {/* Steam search (auto fill) */}
          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                value={steamQuery}
                onChange={(event) => setSteamQuery(event.target.value)}
                placeholder="Steam-Spiel suchen (z. B. Elden Ring)"
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              />
              <button
                type="button"
                onClick={handleSteamSearch}
                disabled={steamLoading}
                className="rounded-full bg-blue-500 px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50"
              >
                {steamLoading ? "Suche…" : "Steam suchen"}
              </button>
              {steamLocked && (
                <button
                  type="button"
                  onClick={resetSteamSelection}
                  className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
                >
                  Neue Suche
                </button>
              )}
            </div>
            {steamError && (
              <p className="mt-2 text-xs text-rose-300">{steamError}</p>
            )}
            {steamLocked && (
              <p className="mt-2 text-xs text-slate-400">
                Steam-Daten sind übernommen und können nicht manuell geändert werden.
              </p>
            )}
            {steamResults.length > 0 && (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {steamResults.map((result) => (
                  <button
                    type="button"
                    key={result.appId}
                    onClick={() => applySteamResult(result)}
                    className="rounded-lg border border-slate-800 bg-slate-900 p-3 text-left text-xs text-slate-200 transition hover:border-slate-600"
                  >
                    <p className="font-semibold text-slate-100">{result.name}</p>
                    <p className="max-h-10 overflow-hidden text-slate-400">
                      {result.description || "Keine Beschreibung"}
                    </p>
                    <p className="mt-2 text-slate-400">
                      Steam Preis: {result.priceCHF ? `${result.priceCHF} CHF` : "-"}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Add-game action (Steam data only) */}
          <form onSubmit={handleSubmit} className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex-1 text-sm text-slate-400">
              {steamLocked
                ? `Ausgewählt: ${form.title}`
                : "Bitte zuerst ein Spiel über die Steam-Suche auswählen."}
            </div>
            <button
              type="submit"
              disabled={!canSubmit || saving}
              className="rounded-full bg-blue-500 px-6 py-2 text-sm font-semibold text-white transition disabled:opacity-50"
            >
              {saving ? "Speichern…" : "Game hinzufügen"}
            </button>
          </form>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-100">Deine Games</h2>
          {games.length === 0 ? (
            <p className="text-sm text-slate-400">
              Noch keine Spiele vorhanden.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {games.map((game) => (
                <div key={game.id} className="relative">
                  <GameCard
                    game={game}
                    onOpen={() => router.push(`/games/${game.id}`)}
                  />
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setDeleteTarget(game);
                    }}
                    className="absolute right-3 top-3 z-10 rounded-full border border-rose-400/60 bg-slate-950/80 px-3 py-1 text-xs font-semibold text-rose-200 transition hover:border-rose-300"
                  >
                    Löschen
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Custom delete confirmation modal */}
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 text-slate-100 shadow-2xl">
              <h3 className="text-lg font-semibold">Game löschen</h3>
              <p className="mt-2 text-sm text-slate-400">
                Möchtest du das Game wirklich löschen?
              </p>
              <p className="mt-2 text-sm text-slate-300">
                {deleteTarget.title}
              </p>
              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
                >
                  Abbrechen
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="rounded-full bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-400"
                >
                  Löschen
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
