"use client";
import { useState, useEffect, useMemo } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { DEMO_WINES } from "@/lib/demo-wines";
import type { Wine, DealFilters } from "@/lib/types";

export function useWines() {
  const [wines, setWines] = useState<Wine[]>(
    isFirebaseConfigured ? [] : DEMO_WINES
  );
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    // Skip Firestore entirely when not configured — serve demo data instantly
    if (!isFirebaseConfigured) return;

    try {
      const q = query(
        collection(db, "wines"),
        where("status", "==", "active"),
        orderBy("createdAt", "desc")
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const firestoreWines = snapshot.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as Wine
          );
          setWines(firestoreWines.length > 0 ? firestoreWines : DEMO_WINES);
          setLoading(false);
        },
        () => {
          setWines(DEMO_WINES);
          setLoading(false);
        }
      );
      return unsubscribe;
    } catch {
      setWines(DEMO_WINES);
      setLoading(false);
    }
  }, []);

  return { wines, loading };
}

export function useDeals(filters?: DealFilters) {
  const { wines, loading } = useWines();

  const deals = useMemo(() => {
    let filtered = wines.filter((w) => w.currentPrice < w.referencePrice);
    if (filters?.region)
      filtered = filtered.filter((w) =>
        w.region.toLowerCase().includes(filters.region!.toLowerCase())
      );
    if (filters?.grape)
      filtered = filtered.filter((w) =>
        w.grape.toLowerCase().includes(filters.grape!.toLowerCase())
      );
    if (filters?.vintageMin)
      filtered = filtered.filter((w) => w.vintage >= filters.vintageMin!);
    if (filters?.vintageMax)
      filtered = filtered.filter((w) => w.vintage <= filters.vintageMax!);
    if (filters?.priceMin)
      filtered = filtered.filter((w) => w.currentPrice >= filters.priceMin!);
    if (filters?.priceMax)
      filtered = filtered.filter((w) => w.currentPrice <= filters.priceMax!);

    switch (filters?.sortBy) {
      case "discount":
        filtered.sort(
          (a, b) =>
            (b.referencePrice - b.currentPrice) / b.referencePrice -
            (a.referencePrice - a.currentPrice) / a.referencePrice
        );
        break;
      case "price_asc":
        filtered.sort((a, b) => a.currentPrice - b.currentPrice);
        break;
      default:
        filtered.sort((a, b) => b.createdAt.seconds - a.createdAt.seconds);
    }
    return filtered;
  }, [wines, filters]);

  return { deals, loading };
}

export function useWine(wineId: string) {
  const [wine, setWine] = useState<Wine | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!wineId) return;

    // Check demo wines first
    const demo = DEMO_WINES.find((w) => w.id === wineId);
    if (demo) {
      setWine(demo);
      setLoading(false);
      return;
    }

    // Skip Firestore when not configured
    if (!isFirebaseConfigured) {
      setWine(null);
      setLoading(false);
      return;
    }

    try {
      const unsubscribe = onSnapshot(
        doc(db, "wines", wineId),
        (snap) => {
          setWine(
            snap.exists() ? ({ id: snap.id, ...snap.data() } as Wine) : null
          );
          setLoading(false);
        },
        () => {
          setWine(null);
          setLoading(false);
        }
      );
      return unsubscribe;
    } catch {
      setWine(null);
      setLoading(false);
    }
  }, [wineId]);

  return { wine, loading };
}

export async function createWine(
  data: Omit<Wine, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, "wines"), {
    ...data,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return ref.id;
}

export async function updateWine(
  wineId: string,
  data: Partial<Omit<Wine, "id" | "createdAt">>
): Promise<void> {
  await updateDoc(doc(db, "wines", wineId), {
    ...data,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteWine(wineId: string): Promise<void> {
  await deleteDoc(doc(db, "wines", wineId));
}
