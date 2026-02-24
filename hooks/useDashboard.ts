"use client";
import { useMemo } from "react";
import { useWines } from "./useWines";
import { useTransactions } from "./useTransactions";
import type { Wine, Transaction } from "@/lib/types";

export interface WineHolding {
  id: string;
  name: string;
  vintage: number;
  region: string;
  currentPrice: number;
  referencePrice: number;
  pnl: number;
  pnlPct: number;
}

export interface DashboardData {
  // Summary
  totalWines: number;
  inventoryValue: number;
  unrealizedPnl: number;
  realizedPnl: number;
  totalPnl: number;
  // Breakdowns
  holdings: WineHolding[];
  transactions: Transaction[];
  loading: boolean;
}

export function useDashboard(): DashboardData {
  const { wines, loading: winesLoading } = useWines();
  const { transactions, loading: txLoading } = useTransactions();

  return useMemo(() => {
    const activeWines = wines.filter((w: Wine) => w.status === "active");

    const holdings: WineHolding[] = activeWines.map((w: Wine) => {
      const pnl = w.currentPrice - w.referencePrice;
      const pnlPct = w.referencePrice > 0 ? (pnl / w.referencePrice) * 100 : 0;
      return {
        id: w.id,
        name: w.name,
        vintage: w.vintage,
        region: w.region,
        currentPrice: w.currentPrice,
        referencePrice: w.referencePrice,
        pnl,
        pnlPct,
      };
    });

    const inventoryValue = holdings.reduce((s, h) => s + h.currentPrice, 0);
    const unrealizedPnl = holdings.reduce((s, h) => s + h.pnl, 0);
    const realizedPnl = transactions.reduce((s, t) => s + t.profit, 0);

    return {
      totalWines: holdings.length,
      inventoryValue,
      unrealizedPnl,
      realizedPnl,
      totalPnl: unrealizedPnl + realizedPnl,
      holdings,
      transactions,
      loading: winesLoading || txLoading,
    };
  }, [wines, transactions, winesLoading, txLoading]);
}
