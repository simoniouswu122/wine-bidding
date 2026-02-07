import { NextRequest, NextResponse } from "next/server";

interface SearchedPrice {
  platform: string;
  price: number;
  url: string;
  note?: string;
  vintage?: number;
}

interface WineSearchResult {
  query: string;
  images: string[];
  prices: SearchedPrice[];
  sources: { title: string; url: string }[];
  searchedAt: string;
}

// Price extraction patterns for different sites
const PRICE_PATTERNS = [
  /\$[\d,]+(?:\.\d{2})?/g,
  /USD\s*[\d,]+(?:\.\d{2})?/gi,
  /€[\d,]+(?:\.\d{2})?/g,
  /£[\d,]+(?:\.\d{2})?/g,
];

// Known wine merchant domains for better source labeling
const MERCHANT_NAMES: Record<string, string> = {
  "wine-searcher.com": "Wine-Searcher",
  "vivino.com": "Vivino",
  "wine.com": "Wine.com",
  "totalwine.com": "Total Wine",
  "klwines.com": "K&L Wines",
  "jjbuckley.com": "JJ Buckley",
  "benchmarkwine.com": "Benchmark Wine",
  "sothebys.com": "Sotheby's",
  "christies.com": "Christie's",
  "ackerwines.com": "Acker Wines",
  "hdh.com": "Hart Davis Hart",
  "zachys.com": "Zachys",
  "idealwine.com": "iDealwine",
  "bbr.com": "Berry Bros. & Rudd",
  "fineandrare.com": "Fine+Rare",
  "millesima.com": "Millésima",
  "winecellarage.com": "Wine Cellarage",
  "winebid.com": "WineBid",
  "cellartracker.com": "CellarTracker",
};

function getMerchantName(url: string): string {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    return MERCHANT_NAMES[hostname] || hostname;
  } catch {
    return url;
  }
}

function parsePrice(priceStr: string): number | null {
  // Handle EUR/GBP conversion (rough estimates)
  let multiplier = 1;
  if (priceStr.includes("€")) multiplier = 1.08;
  if (priceStr.includes("£")) multiplier = 1.27;

  const cleaned = priceStr.replace(/[^0-9.,]/g, "").replace(",", "");
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : Math.round(num * multiplier);
}

function extractPricesFromText(text: string, url: string): SearchedPrice[] {
  const prices: SearchedPrice[] = [];
  const seen = new Set<number>();

  for (const pattern of PRICE_PATTERNS) {
    const matches = text.match(pattern) || [];
    for (const match of matches) {
      const price = parsePrice(match);
      // Filter reasonable wine prices ($50 - $50,000)
      if (price && price >= 50 && price <= 50000 && !seen.has(price)) {
        seen.add(price);
        prices.push({
          platform: getMerchantName(url),
          price,
          url,
        });
      }
    }
  }

  return prices;
}

function extractImageUrls(html: string, baseUrl: string): string[] {
  const images: string[] = [];
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  const seen = new Set<string>();

  let match;
  while ((match = imgRegex.exec(html)) !== null) {
    let src = match[1];

    // Skip tiny images, icons, tracking pixels
    if (
      src.includes("1x1") ||
      src.includes("pixel") ||
      src.includes("icon") ||
      src.includes("logo") ||
      src.includes("sprite") ||
      src.includes("data:image")
    ) {
      continue;
    }

    // Resolve relative URLs
    if (src.startsWith("//")) {
      src = "https:" + src;
    } else if (src.startsWith("/")) {
      try {
        const base = new URL(baseUrl);
        src = base.origin + src;
      } catch {
        continue;
      }
    }

    // Filter for likely wine bottle images
    const srcLower = src.toLowerCase();
    if (
      (srcLower.includes("wine") ||
        srcLower.includes("bottle") ||
        srcLower.includes("product") ||
        srcLower.includes("label") ||
        srcLower.match(/\d{4}/) || // vintage year in URL
        srcLower.includes("romanee") ||
        srcLower.includes("chambertin") ||
        srcLower.includes("musigny") ||
        srcLower.includes("montrachet") ||
        srcLower.includes("burgundy") ||
        srcLower.includes("bourgogne")) &&
      !seen.has(src)
    ) {
      seen.add(src);
      images.push(src);
    }
  }

  return images.slice(0, 10); // Limit to 10 images
}

export async function POST(request: NextRequest) {
  try {
    const { wineName, vintage } = await request.json();

    if (!wineName) {
      return NextResponse.json(
        { error: "Wine name is required" },
        { status: 400 }
      );
    }

    const query = vintage
      ? `${wineName} ${vintage} wine price buy`
      : `${wineName} wine price buy`;

    // Use multiple search queries for better coverage
    const searchQueries = [
      `${wineName} ${vintage || ""} price wine-searcher`,
      `${wineName} ${vintage || ""} buy wine`,
      `${wineName} ${vintage || ""} auction price`,
    ];

    const allPrices: SearchedPrice[] = [];
    const allImages: string[] = [];
    const allSources: { title: string; url: string }[] = [];
    const seenUrls = new Set<string>();

    // Fetch from Wine-Searcher directly (most comprehensive)
    const wineSearcherQuery = encodeURIComponent(
      `${wineName} ${vintage || ""}`
    );
    const wineSearcherUrl = `https://www.wine-searcher.com/find/${wineSearcherQuery.replace(
      /%20/g,
      "+"
    )}`;

    try {
      const wsResponse = await fetch(wineSearcherUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
          Accept: "text/html,application/xhtml+xml",
        },
      });

      if (wsResponse.ok) {
        const html = await wsResponse.text();

        // Extract prices from Wine-Searcher
        const priceMatches = html.match(/\$[\d,]+/g) || [];
        const seenPrices = new Set<number>();

        for (const match of priceMatches.slice(0, 20)) {
          const price = parsePrice(match);
          if (price && price >= 50 && price <= 50000 && !seenPrices.has(price)) {
            seenPrices.add(price);
            allPrices.push({
              platform: "Wine-Searcher",
              price,
              url: wineSearcherUrl,
              note: "Market price",
            });
          }
        }

        // Extract images
        const images = extractImageUrls(html, wineSearcherUrl);
        allImages.push(...images);

        allSources.push({
          title: `Wine-Searcher: ${wineName}`,
          url: wineSearcherUrl,
        });
      }
    } catch (e) {
      console.error("Wine-Searcher fetch failed:", e);
    }

    // Try Vivino
    const vivinoQuery = encodeURIComponent(`${wineName}`);
    const vivinoUrl = `https://www.vivino.com/search/wines?q=${vivinoQuery}`;

    try {
      const vResponse = await fetch(vivinoUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
          Accept: "text/html,application/xhtml+xml",
        },
      });

      if (vResponse.ok) {
        const html = await vResponse.text();
        const prices = extractPricesFromText(html, vivinoUrl);
        allPrices.push(...prices.map((p) => ({ ...p, platform: "Vivino" })));

        const images = extractImageUrls(html, vivinoUrl);
        allImages.push(...images);

        allSources.push({
          title: `Vivino: ${wineName}`,
          url: vivinoUrl,
        });
      }
    } catch (e) {
      console.error("Vivino fetch failed:", e);
    }

    // Deduplicate prices by platform+price
    const uniquePrices: SearchedPrice[] = [];
    const priceKeys = new Set<string>();
    for (const p of allPrices) {
      const key = `${p.platform}-${p.price}`;
      if (!priceKeys.has(key)) {
        priceKeys.add(key);
        uniquePrices.push(p);
      }
    }

    // Sort by price
    uniquePrices.sort((a, b) => a.price - b.price);

    // Deduplicate images
    const uniqueImages = [...new Set(allImages)].slice(0, 8);

    const result: WineSearchResult = {
      query: `${wineName} ${vintage || ""}`.trim(),
      images: uniqueImages,
      prices: uniquePrices.slice(0, 15), // Top 15 prices
      sources: allSources,
      searchedAt: new Date().toISOString(),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Wine search error:", error);
    return NextResponse.json(
      { error: "Search failed", details: String(error) },
      { status: 500 }
    );
  }
}
