"use client";
import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Bid, WineTypeFilter } from "@/lib/types";

export function useBids(userId: string | undefined) {
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setBids([]);
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, "bids"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setBids(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Bid[]);
      setLoading(false);
    });
    return unsubscribe;
  }, [userId]);

  const activeBids = bids.filter((b) => b.status === "active");
  const matchedBids = bids.filter((b) => b.status === "matched");

  return { bids, activeBids, matchedBids, loading };
}

export async function createBid(data: {
  userId: string;
  wineId: string | null;
  wineType: WineTypeFilter | null;
  maxPrice: number;
}): Promise<string> {
  const ref = await addDoc(collection(db, "bids"), {
    ...data,
    status: "active",
    matchedWineId: null,
    createdAt: Timestamp.now(),
  });
  return ref.id;
}

export async function cancelBid(bidId: string): Promise<void> {
  await updateDoc(doc(db, "bids", bidId), { status: "cancelled" });
}
