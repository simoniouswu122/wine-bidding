"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useBids, cancelBid } from "@/hooks/useBids";
import type { Bid } from "@/lib/types";
import styles from "./bids.module.css";

function BidCard({ bid, onCancel }: { bid: Bid; onCancel: (id: string) => void }) {
  const isMatched = bid.status === "matched";
  const href = bid.matchedWineId
    ? `/wine/${bid.matchedWineId}`
    : bid.wineId
    ? `/wine/${bid.wineId}`
    : "#";

  return (
    <div className={styles.bidCard}>
      <Link href={href} className={styles.bidInfo}>
        <div className={styles.bidHeader}>
          <span className={styles.bidTitle}>
            {bid.wineId ? "Wine Bid" : "Type Bid"}
          </span>
          <span className={`${styles.statusBadge} ${isMatched ? styles.matched : styles.activeBadge}`}>
            {isMatched ? "Matched!" : "Active"}
          </span>
        </div>
        {bid.wineType && (
          <p className={styles.bidDetails}>
            {[bid.wineType.region, bid.wineType.grape].filter(Boolean).join(" · ")}
            {bid.wineType.vintageMin && ` · ${bid.wineType.vintageMin}–${bid.wineType.vintageMax || "now"}`}
          </p>
        )}
        <p className={styles.maxPrice}>Max: ${bid.maxPrice.toFixed(2)}</p>
      </Link>
      {bid.status === "active" && (
        <button className={styles.cancelBtn} onClick={() => onCancel(bid.id)}>✕</button>
      )}
      {isMatched && <span className={styles.checkmark}>✓</span>}
    </div>
  );
}

export default function BidsPage() {
  const { user } = useAuth();
  const { activeBids, matchedBids, loading } = useBids(user?.id);
  const [tab, setTab] = useState<"active" | "matched">("active");

  if (!user) {
    return (
      <div className="page">
        <div className="emptyState">
          <div className="emptyIcon">🔨</div>
          <p className="emptyTitle">Sign in to place bids</p>
          <p className="emptyMsg">Create an account to set max-price bids and get notified when deals match.</p>
          <Link href="/login" className="btn btnPrimary" style={{ marginTop: 24 }}>Sign In</Link>
        </div>
      </div>
    );
  }

  const displayed = tab === "active" ? activeBids : matchedBids;

  return (
    <div className="page">
      <h1 className="pageTitle">My Bids</h1>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${tab === "active" ? styles.tabActive : ""}`}
          onClick={() => setTab("active")}
        >
          Active ({activeBids.length})
        </button>
        <button
          className={`${styles.tab} ${tab === "matched" ? styles.tabActive : ""}`}
          onClick={() => setTab("matched")}
        >
          Matched ({matchedBids.length})
        </button>
      </div>

      {loading ? (
        <div className="emptyState"><p className="emptyMsg">Loading...</p></div>
      ) : displayed.length === 0 ? (
        <div className="emptyState">
          <div className="emptyIcon">{tab === "active" ? "🔨" : "✅"}</div>
          <p className="emptyTitle">{tab === "active" ? "No Active Bids" : "No Matches Yet"}</p>
          <p className="emptyMsg">
            {tab === "active"
              ? "Set a max price on any wine to get notified when deals appear."
              : "When a deal matches your bid price, it will show up here."}
          </p>
        </div>
      ) : (
        <div className="cardList">
          {displayed.map((bid) => (
            <BidCard
              key={bid.id}
              bid={bid}
              onCancel={(id) => {
                if (confirm("Cancel this bid?")) cancelBid(id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
