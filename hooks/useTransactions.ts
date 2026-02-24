"use client";
import { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { DEMO_TRANSACTIONS } from "@/lib/demo-transactions";
import type { Transaction } from "@/lib/types";

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>(
    isFirebaseConfigured ? [] : DEMO_TRANSACTIONS
  );
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    try {
      const q = query(
        collection(db, "transactions"),
        orderBy("soldAt", "desc")
      );
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const docs = snapshot.docs.map(
            (d) => ({ id: d.id, ...d.data() }) as Transaction
          );
          setTransactions(docs.length > 0 ? docs : DEMO_TRANSACTIONS);
          setLoading(false);
        },
        () => {
          setTransactions(DEMO_TRANSACTIONS);
          setLoading(false);
        }
      );
      return unsubscribe;
    } catch {
      setTransactions(DEMO_TRANSACTIONS);
      setLoading(false);
    }
  }, []);

  return { transactions, loading };
}
