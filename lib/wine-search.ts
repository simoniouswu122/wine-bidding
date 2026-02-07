/**
 * Wine search utilities for fetching real prices and images from the web
 */

export interface SearchedPrice {
  platform: string;
  price: number;
  url: string;
  note?: string;
  vintage?: number;
}

export interface WineSearchResult {
  query: string;
  images: string[];
  prices: SearchedPrice[];
  sources: { title: string; url: string }[];
  searchedAt: Date;
}

/**
 * Search for wine prices and images using server-side API route
 */
export async function searchWinePrices(
  wineName: string,
  vintage?: number
): Promise<WineSearchResult> {
  const query = vintage ? `${wineName} ${vintage}` : wineName;

  const response = await fetch("/api/wine-search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wineName, vintage }),
  });

  if (!response.ok) {
    throw new Error("Failed to search wine prices");
  }

  return response.json();
}

/**
 * Parse price string to number (handles $1,234.00 format)
 */
export function parsePrice(priceStr: string): number | null {
  const cleaned = priceStr.replace(/[^0-9.,]/g, "").replace(",", "");
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

/**
 * Extract domain from URL for display
 */
export function getDomain(url: string): string {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
