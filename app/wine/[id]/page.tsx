"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useWine } from "@/hooks/useWines";
import styles from "./wine.module.css";

export default function WineDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { wine, loading: wineLoading } = useWine(id);

  if (wineLoading) return <div className="page"><div className="emptyState"><p className="emptyMsg">Loading...</p></div></div>;
  if (!wine) return <div className="page"><div className="emptyState"><p className="emptyTitle">Wine not found</p></div></div>;

  const isDeal = wine.currentPrice < wine.referencePrice;
  const discount = isDeal
    ? Math.round(((wine.referencePrice - wine.currentPrice) / wine.referencePrice) * 100)
    : 0;

  return (
    <div className="page">
      <Link href="/" style={{ fontSize: "0.85rem", color: "#722f37", marginBottom: 16, display: "inline-block" }}>
        ← Back to Deals
      </Link>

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
        <span className={styles.price}>${wine.currentPrice.toLocaleString()}</span>
        {isDeal && <span className={styles.refPrice}>Ref: ${wine.referencePrice.toLocaleString()}</span>}
      </div>

      <div className={styles.detailsRow}>
        <div><span className={styles.detailLabel}>Condition</span><br /><span className={styles.detailVal}>{wine.condition}</span></div>
        <div><span className={styles.detailLabel}>Status</span><br /><span className={styles.detailVal}>{wine.status}</span></div>
      </div>

      {wine.description && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>About This Wine</h3>
          <p className={styles.description}>{wine.description}</p>
        </div>
      )}

      {/* Platform price comparison with clickable links */}
      {wine.platformPrices && wine.platformPrices.length > 0 && (() => {
        const sorted = [...wine.platformPrices].sort((a, b) => a.price - b.price);
        const lowest = sorted[0];
        const highest = sorted[sorted.length - 1];
        const avg = Math.round(sorted.reduce((s, p) => s + p.price, 0) / sorted.length);
        return (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Compare Prices & Buy</h3>
            <p style={{ fontSize: "0.85rem", color: "#666", marginBottom: 16 }}>
              Click any platform to view the listing and place a bid or purchase
            </p>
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
                    <th>vs. Lowest</th>
                    <th>Note</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((p, i) => {
                    const diff = p.price - lowest.price;
                    const pct = lowest.price > 0 ? Math.round((diff / lowest.price) * 100) : 0;
                    const isLowest = i === 0;
                    return (
                      <tr key={p.platform} className={isLowest ? styles.ourPriceRow : undefined}>
                        <td style={{ fontWeight: isLowest ? 600 : 400 }}>
                          {p.platform}
                          {isLowest && (
                            <span style={{ marginLeft: 8, fontSize: "0.7rem", background: "#c8e6c9", color: "#2e7d32", padding: "2px 6px", borderRadius: 4 }}>
                              BEST PRICE
                            </span>
                          )}
                        </td>
                        <td style={{ fontWeight: 600, color: isLowest ? "#2e7d32" : "#722f37" }}>
                          ${p.price.toLocaleString()}
                        </td>
                        <td style={{ color: diff > 0 ? "#b71c1c" : "#2e7d32" }}>
                          {diff === 0 ? "—" : `+$${diff.toLocaleString()} (+${pct}%)`}
                        </td>
                        <td className={styles.noteCell}>{p.note || "—"}</td>
                        <td>
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.buyBtn}
                          >
                            View & Bid →
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className={styles.savingsNote}>
              Best deal is <strong>{lowest.platform}</strong> at <strong>${lowest.price.toLocaleString()}</strong>
              {highest.price > lowest.price && (
                <> — save up to <strong>${(highest.price - lowest.price).toLocaleString()}</strong> vs. {highest.platform}</>
              )}
            </p>
          </div>
        );
      })()}

      {/* Quick links to top platforms */}
      {wine.platformPrices && wine.platformPrices.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Quick Links</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {wine.platformPrices.slice(0, 6).map((p) => (
              <a
                key={p.platform}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  background: "#f5f5f5",
                  padding: "10px 16px",
                  borderRadius: 8,
                  textDecoration: "none",
                  color: "#333",
                  fontSize: "0.9rem",
                  border: "1px solid #e0e0e0",
                  transition: "all 0.15s",
                }}
              >
                <span style={{ fontWeight: 500 }}>{p.platform}</span>
                <span style={{ color: "#722f37", fontWeight: 600 }}>${p.price.toLocaleString()}</span>
                <span style={{ color: "#999" }}>→</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
