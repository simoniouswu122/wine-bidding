"use client";
import { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  addDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Activity, ActivityType } from "@/lib/types";

export function useActivity(count = 20) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "activity"),
      orderBy("createdAt", "desc"),
      limit(count)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setActivities(
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Activity[]
      );
      setLoading(false);
    });
    return unsubscribe;
  }, [count]);

  return { activities, loading };
}

export async function logActivity(data: {
  type: ActivityType;
  wineId: string;
  userId: string;
  metadata: Record<string, unknown>;
}): Promise<void> {
  await addDoc(collection(db, "activity"), {
    ...data,
    createdAt: Timestamp.now(),
  });
}
