import { Timestamp } from "firebase/firestore";

export type UserRole = "user" | "admin";

export interface User {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string;
  createdAt: Timestamp;
  role: UserRole;
  isPremium?: boolean;
}

export type WineCondition = "excellent" | "good" | "fair";
export type WineStatus = "active" | "sold" | "expired";

export interface PlatformPrice {
  platform: string;
  price: number;
  url?: string;
  note?: string;
}

export interface Wine {
  id: string;
  name: string;
  vintage: number;
  region: string;
  grape: string;
  condition: WineCondition;
  description: string;
  imageUrls: string[];
  referencePrice: number;
  currentPrice: number;
  platformPrices?: PlatformPrice[];
  sellerId: string;
  buyerId?: string;
  status: WineStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type BidStatus = "active" | "matched" | "cancelled";

export interface WineTypeFilter {
  region?: string;
  grape?: string;
  vintageMin?: number;
  vintageMax?: number;
}

export interface Bid {
  id: string;
  userId: string;
  wineId: string | null;
  wineType: WineTypeFilter | null;
  maxPrice: number;
  status: BidStatus;
  matchedWineId: string | null;
  createdAt: Timestamp;
}

export interface Review {
  id: string;
  userId: string;
  wineId: string;
  rating: number;
  text: string;
  createdAt: Timestamp;
  userName?: string;
  userAvatar?: string;
}

export type ActivityType = "purchase" | "review" | "new_deal";

export interface Activity {
  id: string;
  type: ActivityType;
  wineId: string;
  userId: string;
  metadata: {
    wineName?: string;
    userName?: string;
    rating?: number;
    price?: number;
    [key: string]: unknown;
  };
  createdAt: Timestamp;
}

export interface Transaction {
  id: string;
  wineId: string;
  wineName: string;
  vintage: number;
  region: string;
  buyPrice: number;
  sellPrice: number;
  profit: number;
  buyerId?: string;
  buyerName?: string;
  soldAt: Timestamp;
  createdAt: Timestamp;
}

export interface DealFilters {
  region?: string;
  grape?: string;
  vintageMin?: number;
  vintageMax?: number;
  priceMin?: number;
  priceMax?: number;
  sortBy?: "discount" | "newest" | "price_asc";
}
