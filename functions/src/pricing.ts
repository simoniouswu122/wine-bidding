import * as admin from "firebase-admin";

interface WineData {
  name: string;
  vintage: number;
  region: string;
  grape: string;
  currentPrice: number;
  referencePrice: number;
  status: string;
}

interface BidData {
  userId: string;
  wineId: string | null;
  wineType: {
    region?: string;
    grape?: string;
    vintageMin?: number;
    vintageMax?: number;
  } | null;
  maxPrice: number;
  status: string;
}

/**
 * Check if a wine matches a bid's criteria.
 */
export function doesWineMatchBid(wine: WineData, bid: BidData): boolean {
  // Price must be at or below the bid's max price
  if (wine.currentPrice > bid.maxPrice) {
    return false;
  }

  // If the bid is for a specific wine, the wineId is checked at the caller level
  if (bid.wineId) {
    return true;
  }

  // If the bid is for a wine type, check filters
  if (bid.wineType) {
    if (
      bid.wineType.region &&
      wine.region.toLowerCase() !== bid.wineType.region.toLowerCase()
    ) {
      return false;
    }
    if (
      bid.wineType.grape &&
      wine.grape.toLowerCase() !== bid.wineType.grape.toLowerCase()
    ) {
      return false;
    }
    if (bid.wineType.vintageMin && wine.vintage < bid.wineType.vintageMin) {
      return false;
    }
    if (bid.wineType.vintageMax && wine.vintage > bid.wineType.vintageMax) {
      return false;
    }
  }

  return true;
}

/**
 * Find all active bids that match a newly listed wine.
 */
export async function findMatchingBids(
  db: admin.firestore.Firestore,
  wineId: string,
  wineData: WineData
): Promise<Array<{ bidId: string; userId: string }>> {
  const matches: Array<{ bidId: string; userId: string }> = [];

  // Get bids specifically for this wine
  const specificBidsSnap = await db
    .collection("bids")
    .where("wineId", "==", wineId)
    .where("status", "==", "active")
    .get();

  for (const bidDoc of specificBidsSnap.docs) {
    const bid = bidDoc.data() as BidData;
    if (doesWineMatchBid(wineData, bid)) {
      matches.push({ bidId: bidDoc.id, userId: bid.userId });
    }
  }

  // Get type-based bids (where wineId is null)
  const typeBidsSnap = await db
    .collection("bids")
    .where("wineId", "==", null)
    .where("status", "==", "active")
    .get();

  for (const bidDoc of typeBidsSnap.docs) {
    const bid = bidDoc.data() as BidData;
    if (doesWineMatchBid(wineData, bid)) {
      matches.push({ bidId: bidDoc.id, userId: bid.userId });
    }
  }

  return matches;
}
