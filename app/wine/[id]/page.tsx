"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useWine } from "@/hooks/useWines";
import { useReviews, createReview } from "@/hooks/useReviews";
import { createBid } from "@/hooks/useBids";
import { logActivity } from "@/hooks/useActivity";
import { RatingStars } from "@/components/RatingStars";
import styles from "./wine.module.css";

export default function WineDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { wine, loading: wineLoading } = useWine(id);
  const { reviews } = useReviews(id);

  const [bidPrice, setBidPrice] = useState("");
  const [bidding, setBidding] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (wineLoading) return <div className="page"><div className="emptyState"><p className="emptyMsg">Loading...</p></div></div>;
  if (!wine) return <div className="page"><div className="emptyState"><p className="emptyTitle">Wine not found</p></div></div>;

  const isDeal = wine.currentPrice < wine.referencePrice;
  const discount = isDeal
    ? Math.round(((wine.referencePrice - wine.currentPrice) / wine.referencePrice) * 100)
    : 0;
  const avgRating = reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const handleBid = async () => {
    if (!user) { alert("Please sign in to place a bid."); return; }
    const num = parseFloat(bidPrice);
    if (isNaN(num) || num <= 0) { alert("Enter a valid price."); return; }
    if (num >= wine.referencePrice) { alert("Your max price should be below the reference price."); return; }
    setBidding(true);
    try {
      await createBid({ userId: user.id, wineId: wine.id, wineType: null, maxPrice: num });
      setBidPrice("");
      alert("Bid placed! You'll be notified when a matching deal appears.");
    } catch { alert("Failed to place bid."); }
    finally { setBidding(false); }
  };

  const handleReview = async () => {
    if (!user) { alert("Please sign in to leave a review."); return; }
    if (reviewRating === 0) { alert("Select a rating."); return; }
    if (!reviewText.trim()) { alert("Write a short review."); return; }
    setSubmitting(true);
    try {
      await createReview({
        userId: user.id, wineId: wine.id, rating: reviewRating,
        text: reviewText.trim(), userName: user.displayName, userAvatar: user.avatarUrl,
      });
      await logActivity({
        type: "review", wineId: wine.id, userId: user.id,
        metadata: { wineName: wine.name, userName: user.displayName, rating: reviewRating },
      });
      setReviewRating(0);
      setReviewText("");
    } catch { alert("Failed to submit review."); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="page">
      <div className={styles.hero}>
        {wine.imageUrls?.[0] ? (
          <img src={wine.imageUrls[0]} alt={wine.name} className={styles.heroImg} />
        ) : (
          <div className={styles.heroPlaceholder}>🍷</div>
        )}
      </div>

      <div className={styles.titleRow}>
        <h1 className={styles.name}>{wine.name}</h1>
        {isDeal && <span className={styles.badge}>{discount}% OFF</span>}
      </div>

      <p className={styles.meta}>{wine.vintage} · {wine.region} · {wine.grape}</p>

      <div className={styles.priceSection}>
        <span className={styles.price}>${wine.currentPrice.toFixed(2)}</span>
        {isDeal && <span className={styles.refPrice}>Reference: ${wine.referencePrice.toFixed(2)}</span>}
      </div>

      <div className={styles.detailsRow}>
        <div><span className={styles.detailLabel}>Condition</span><br /><span className={styles.detailVal}>{wine.condition}</span></div>
        <div><span className={styles.detailLabel}>Status</span><br /><span className={styles.detailVal}>{wine.status}</span></div>
        {reviews.length > 0 && (
          <div>
            <span className={styles.detailLabel}>Rating</span>
            <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
              <RatingStars rating={Math.round(avgRating)} />
              <span style={{ fontSize: "0.8rem", color: "#888" }}>({reviews.length})</span>
            </div>
          </div>
        )}
      </div>

      {wine.description && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Description</h3>
          <p className={styles.description}>{wine.description}</p>
        </div>
      )}

      {/* Platform price comparison */}
      {wine.platformPrices && wine.platformPrices.length > 0 && (() => {
        const sorted = [...wine.platformPrices].sort((a, b) => a.price - b.price);
        const lowest = sorted[0];
        const highest = sorted[sorted.length - 1];
        const avg = Math.round(sorted.reduce((s, p) => s + p.price, 0) / sorted.length);
        return (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Price Comparison Across Platforms</h3>
            <div className={styles.priceStats}>
              <div className={styles.priceStat}>
                <span className={styles.priceStatLabel}>Lowest</span>
                <span className={styles.priceStatVal} style={{ color: "#2e7d32" }}>${lowest.price.toLocaleString()}</span>
                <span className={styles.priceStatPlatform}>{lowest.platform}</span>
              </div>
              <div className={styles.priceStat}>
                <span className={styles.priceStatLabel}>Average</span>
                <span className={styles.priceStatVal}>${avg.toLocaleString()}</span>
                <span className={styles.priceStatPlatform}>{sorted.length} platforms</span>
              </div>
              <div className={styles.priceStat}>
                <span className={styles.priceStatLabel}>Highest</span>
                <span className={styles.priceStatVal} style={{ color: "#b71c1c" }}>${highest.price.toLocaleString()}</span>
                <span className={styles.priceStatPlatform}>{highest.platform}</span>
              </div>
            </div>
            <div className={styles.priceTableWrap}>
              <table className={styles.priceTable}>
                <thead>
                  <tr>
                    <th>Platform</th>
                    <th>Price</th>
                    <th>vs. Our Price</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={styles.ourPriceRow}>
                    <td><strong>Our Price</strong></td>
                    <td><strong>${wine.currentPrice.toLocaleString()}</strong></td>
                    <td>—</td>
                    <td>Best deal</td>
                  </tr>
                  {sorted.map((p) => {
                    const diff = p.price - wine.currentPrice;
                    const pct = Math.round((diff / wine.currentPrice) * 100);
                    return (
                      <tr key={p.platform}>
                        <td>{p.platform}</td>
                        <td>${p.price.toLocaleString()}</td>
                        <td style={{ color: diff > 0 ? "#b71c1c" : "#2e7d32" }}>
                          {diff > 0 ? `+$${diff.toLocaleString()} (+${pct}%)` : diff === 0 ? "Same" : `-$${Math.abs(diff).toLocaleString()}`}
                        </td>
                        <td className={styles.noteCell}>{p.note || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className={styles.savingsNote}>
              You save up to <strong>${(highest.price - wine.currentPrice).toLocaleString()}</strong> compared to {highest.platform}
            </p>
          </div>
        );
      })()}

      {/* Bid input */}
      <div className={styles.bidBox}>
        <h3 className={styles.sectionTitle}>Set Your Max Price</h3>
        <p style={{ fontSize: "0.85rem", color: "#666", marginBottom: 12 }}>
          Reference: ${wine.referencePrice.toFixed(2)} · Current: ${wine.currentPrice.toFixed(2)}
        </p>
        <div className={styles.bidRow}>
          <span className={styles.dollar}>$</span>
          <input
            className="input"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={bidPrice}
            onChange={(e) => setBidPrice(e.target.value)}
            style={{ flex: 1 }}
          />
          <button className="btn btnPrimary" onClick={handleBid} disabled={bidding}>
            {bidding ? "Placing..." : "Place Bid"}
          </button>
        </div>
      </div>

      {/* Reviews */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Reviews</h3>
        <div className={styles.writeReview}>
          <RatingStars rating={reviewRating} editable onRate={setReviewRating} />
          <textarea
            className="input textarea"
            placeholder="Write a short review..."
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
          />
          <button className="btn btnPrimary btnBlock" onClick={handleReview} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>

        {reviews.length === 0 ? (
          <p style={{ color: "#888", fontStyle: "italic", textAlign: "center", padding: 20 }}>
            No reviews yet. Be the first!
          </p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className={styles.reviewCard}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>{r.userName || "Anonymous"}</strong>
                <RatingStars rating={r.rating} />
              </div>
              <p style={{ fontSize: "0.9rem", color: "#555", marginTop: 4 }}>{r.text}</p>
              <p style={{ fontSize: "0.75rem", color: "#aaa", marginTop: 4 }}>
                {r.createdAt ? new Date(r.createdAt.seconds * 1000).toLocaleDateString() : ""}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
