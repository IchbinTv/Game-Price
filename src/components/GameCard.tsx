"use client";

// Card component to show a game with hover description.
import Image from "next/image";
import type { GameDoc } from "@/types/game";

export default function GameCard({
  game,
  onOpen,
}: {
  game: GameDoc;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-left shadow-lg transition hover:border-slate-700"
    >
      <div className="relative h-48 w-full bg-slate-800">
        {game.imageUrl ? (
          <Image
            src={game.imageUrl}
            alt={game.title}
            fill
            unoptimized
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Kein Bild
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg font-semibold text-slate-100">{game.title}</h3>
        <p className="max-h-12 overflow-hidden text-sm text-slate-400">
          {game.description}
        </p>
      </div>

      {/* Hover overlay with description */}
      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition group-hover:opacity-100">
        <p className="p-4 text-sm text-slate-100">{game.description}</p>
      </div>
    </button>
  );
}
