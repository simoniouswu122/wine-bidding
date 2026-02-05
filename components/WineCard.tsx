"use client";
import Link from "next/link";
import type { Wine } from "@/lib/types";
import styles from "./WineCard.module.css";

export function WineCard({ wine }: { wine: Wine }) {
  const discount = Math.round(
    ((wine.referencePrice - wine.currentPrice) / wine.referencePrice) * 100
  );
  const isDeal = wine.currentPrice < wine.referencePrice;
  const saved = wine.referencePrice - wine.currentPrice;
  const lowestPlatform = wine.platformPrices?.length
    ? wine.platformPrices.reduce((a, b) => (a.price < b.price ? a : b))
    : null;
  const highestPlatform = wine.platformPrices?.length
    ? wine.platformPrices.reduce((a, b) => (a.price > b.price ? a : b))
    : null;

  return (
    <Link href={`/wine/${wine.id}`} className={styles.card}>
      <div className={styles.imageWrap}>
        {wine.imageUrls?.[0] ? (
          <img src={wine.imageUrls[0]} alt={wine.name} className={styles.image} />
        ) : (
          <div className={styles.placeholder}>🍷</div>
        )}
        {isDeal && <span className={styles.badge}>{discount}% OFF</span>}
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>{wine.name}</h3>
        <p className={styles.details}>
          {wine.vintage} · {wine.region} · {wine.grape}
        </p>
        <div className={styles.priceRow}>
          <span className={styles.currentPrice}>
            ${wine.currentPrice.toLocaleString()}
          </span>
          {isDeal && (
            <span className={styles.saveTag}>Save ${saved.toLocaleString()}</span>
          )}
        </div>
        {wine.platformPrices && wine.platformPrices.length > 0 && (
          <div className={styles.platformRow}>
            {wine.platformPrices.slice(0, 3).map((p) => (
              <span key={p.platform} className={styles.platformChip}>
                {p.platform}: <strong>${p.price.toLocaleString()}</strong>
              </span>
            ))}
            {wine.platformPrices.length > 3 && (
              <span className={styles.moreChip}>+{wine.platformPrices.length - 3} more</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
