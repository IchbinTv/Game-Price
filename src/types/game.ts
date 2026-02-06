// Shared TypeScript types for game data.
import type { Timestamp } from "firebase/firestore";

export type PricePlatform = "steam" | "instant";

export type PriceEntry = {
  platform: PricePlatform;
  priceCHF: number;
  checkedAt: Timestamp;
};

export type GameDoc = {
  id: string;
  userId: string;
  title: string;
  description: string;
  imageUrl?: string;
  steamUrl?: string;
  instantGamingUrl?: string;
  createdAt?: Timestamp;
  latestPrices?: {
    steam?: number | null;
    instant?: number | null;
  };
  priceHistory?: PriceEntry[];
};
