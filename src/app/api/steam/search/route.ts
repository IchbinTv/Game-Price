// Steam search API: resolves title to app details (image, description, price, link).
import { NextResponse } from "next/server";

type SteamSearchItem = { id: number };

type SteamAppDetails = {
  name: string;
  short_description?: string;
  header_image?: string;
  price_overview?: {
    currency: string;
    final: number;
  };
};

async function fetchJson<T>(url: string) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0",
      Accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  const contentType = response.headers.get("content-type") ?? "";
  const bodyText = await response.text();
  if (!response.ok || !contentType.includes("application/json")) {
    throw new Error("Steam API returned non-JSON response");
  }

  return JSON.parse(bodyText) as T;
}

async function fetchAppDetails(appId: number) {
  const detailsUrl = `https://store.steampowered.com/api/appdetails?appids=${appId}&l=de&cc=ch`;
  const json = await fetchJson<
    Record<string, { success: boolean; data?: SteamAppDetails }>
  >(detailsUrl);
  const entry = json[appId];
  if (!entry?.success || !entry.data) return null;

  const price = entry.data.price_overview;
  return {
    appId,
    name: entry.data.name,
    description: entry.data.short_description ?? "",
    imageUrl: entry.data.header_image ?? "",
    priceCHF:
      price?.currency === "CHF" ? Number((price.final / 100).toFixed(2)) : null,
    steamUrl: `https://store.steampowered.com/app/${appId}/`,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query) {
    return NextResponse.json({ results: [] });
  }

  // Steam storesearch API (lighter and faster).
  const searchUrl = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(
    query
  )}&l=de&cc=ch`;
  const searchJson = await fetchJson<{ items: SteamSearchItem[] }>(searchUrl);

  const candidates = (searchJson.items ?? []).slice(0, 5).map((item) => ({
    appid: item.id,
    name: "",
  }));

  try {
    const details = await Promise.all(
      candidates.map((app) => fetchAppDetails(app.appid))
    );

    return NextResponse.json({
      results: details.filter(Boolean),
    });
  } catch {
    return NextResponse.json({ results: [] }, { status: 502 });
  }
}
