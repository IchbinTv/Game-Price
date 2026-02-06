// Firestore helpers for games and price history.
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  Timestamp,
  type DocumentReference,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import type { GameDoc, PriceEntry, PricePlatform } from "@/types/game";

const gamesCollection = collection(db, "games");

// Create a new game document for the current user.
export async function createGame(params: {
  userId: string;
  title: string;
  description: string;
  imageUrl?: string;
  steamUrl?: string;
  instantGamingUrl?: string;
  steamPriceCHF?: number;
  instantPriceCHF?: number;
}): Promise<DocumentReference> {
  const now = Timestamp.now();

  const priceHistory: PriceEntry[] = [];
  if (typeof params.steamPriceCHF === "number") {
    priceHistory.push({
      platform: "steam",
      priceCHF: params.steamPriceCHF,
      checkedAt: now,
    });
  }
  if (typeof params.instantPriceCHF === "number") {
    priceHistory.push({
      platform: "instant",
      priceCHF: params.instantPriceCHF,
      checkedAt: now,
    });
  }

  return addDoc(gamesCollection, {
    userId: params.userId,
    title: params.title,
    description: params.description,
    imageUrl: params.imageUrl ?? "",
    steamUrl: params.steamUrl ?? "",
    instantGamingUrl: params.instantGamingUrl ?? "",
    createdAt: serverTimestamp(),
    latestPrices: {
      steam: params.steamPriceCHF ?? null,
      instant: params.instantPriceCHF ?? null,
    },
    priceHistory,
  });
}

// Upload a game image to Firebase Storage and return its public URL.
export async function uploadGameImage(params: {
  userId: string;
  gameId: string;
  file: File;
}): Promise<string> {
  const storageRef = ref(
    storage,
    `games/${params.userId}/${params.gameId}/${params.file.name}`
  );
  await uploadBytes(storageRef, params.file);
  return getDownloadURL(storageRef);
}

// Update a game document with the image URL after upload.
export async function updateGameImage(gameId: string, imageUrl: string) {
  const gameRef = doc(db, "games", gameId);
  await updateDoc(gameRef, { imageUrl });
}

// Add a new price snapshot to the game and update latest prices.
export async function addPriceSnapshot(params: {
  gameId: string;
  platform: PricePlatform;
  priceCHF: number;
}) {
  const gameRef = doc(db, "games", params.gameId);
  const entry: PriceEntry = {
    platform: params.platform,
    priceCHF: params.priceCHF,
    checkedAt: Timestamp.now(),
  };

  await updateDoc(gameRef, {
    priceHistory: arrayUnion(entry),
    [`latestPrices.${params.platform}`]: params.priceCHF,
  });
}

// Subscribe to games for a specific user.
export function subscribeToUserGames(
  userId: string,
  onChange: (games: GameDoc[]) => void
) {
  const q = query(gamesCollection, where("userId", "==", userId));
  return onSnapshot(q, (snapshot) => {
    const games = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<GameDoc, "id">),
    }));
    onChange(games);
  });
}

// Subscribe to a single game by id.
export function subscribeToGame(
  gameId: string,
  onChange: (game: GameDoc | null) => void
) {
  const gameRef = doc(db, "games", gameId);
  return onSnapshot(gameRef, (docSnap) => {
    if (!docSnap.exists()) {
      onChange(null);
      return;
    }
    onChange({ id: docSnap.id, ...(docSnap.data() as Omit<GameDoc, "id">) });
  });
}

// Load a single game once (useful for non-realtime reads).
export async function getGameOnce(gameId: string): Promise<GameDoc | null> {
  const gameRef = doc(db, "games", gameId);
  const snapshot = await getDoc(gameRef);
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...(snapshot.data() as Omit<GameDoc, "id">) };
}

// Delete a game document.
export async function deleteGame(gameId: string) {
  const gameRef = doc(db, "games", gameId);
  await deleteDoc(gameRef);
}
