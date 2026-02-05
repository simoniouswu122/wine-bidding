"use client";
import styles from "./paywall.module.css";

const FEATURES = [
  { icon: "♾️", title: "Unlimited Bids", free: "3 active bids", premium: "Unlimited" },
  { icon: "🔔", title: "Priority Notifications", free: "Standard", premium: "Instant alerts" },
  { icon: "📊", title: "Price Analytics", free: "Basic", premium: "Full history & trends" },
  { icon: "⭐", title: "Early Access", free: "No", premium: "24h early deal access" },
];

export default function PaywallPage() {
  return (
    <div className="page" style={{ maxWidth: 500 }}>
      <div className={styles.header}>
        <span className={styles.diamond}>💎</span>
        <h1 className={styles.title}>Go Premium</h1>
        <p className={styles.subtitle}>Unlock the full power of Wine Bidding</p>
      </div>

      <div className={styles.priceCard}>
        <span className={styles.price}>$9.99</span>
        <span className={styles.period}>/month</span>
      </div>

      <div className={styles.features}>
        {FEATURES.map((f) => (
          <div key={f.title} className={styles.featureRow}>
            <span className={styles.featureIcon}>{f.icon}</span>
            <div>
              <strong>{f.title}</strong>
              <div className={styles.comparison}>
                <span className={styles.freeLabel}>Free: {f.free}</span>
                <span className={styles.premiumLabel}>Premium: {f.premium}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button className="btn btnPrimary btnBlock" style={{ marginTop: 28, padding: "16px" }}
        onClick={() => alert("Premium subscriptions will be available in a future update.")}>
        Subscribe Now
      </button>

      <button className="btn btnOutline btnBlock" style={{ marginTop: 12 }}
        onClick={() => alert("No previous purchases found.")}>
        Restore Purchases
      </button>

      <p className={styles.disclaimer}>
        Payment will be charged to your account. Subscription automatically
        renews unless cancelled at least 24 hours before the end of the current period.
      </p>
    </div>
  );
}
