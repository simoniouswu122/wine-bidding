"use client";
import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Review } from "@/lib/types";

export function useReviews(wineId: string) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!wineId) return;
    const q = query(
      collection(db, "reviews"),
      where("wineId", "==", wineId),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReviews(
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Review[]
      );
      setLoading(false);
    });
    return unsubscribe;
  }, [wineId]);

  return { reviews, loading };
}

export function useUserReviews(userId: string | undefined) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setReviews([]);
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, "reviews"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReviews(
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Review[]
      );
      setLoading(false);
    });
    return unsubscribe;
  }, [userId]);

  return { reviews, loading };
}

export async function createReview(data: {
  userId: string;
  wineId: string;
  rating: number;
  text: string;
  userName?: string;
  userAvatar?: string;
}): Promise<string> {
  const ref = await addDoc(collection(db, "reviews"), {
    ...data,
    createdAt: Timestamp.now(),
  });
  return ref.id;
}
