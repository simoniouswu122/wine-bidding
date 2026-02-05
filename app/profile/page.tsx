"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useUserReviews } from "@/hooks/useReviews";
import { useBids } from "@/hooks/useBids";
import { signOut } from "@/lib/auth";
import { RatingStars } from "@/components/RatingStars";
import styles from "./profile.module.css";

export default function ProfilePage() {
  const router = useRouter();
  const { user, firebaseUser } = useAuth();
  const { reviews } = useUserReviews(user?.id);
  const { activeBids, matchedBids } = useBids(user?.id);

  if (!firebaseUser) {
    return (
      <div className="page">
        <div className="emptyState">
          <div className="emptyIcon">👤</div>
          <p className="emptyTitle">Sign in to view your profile</p>
          <p className="emptyMsg">Create an account to track bids, leave reviews, and more.</p>
          <Link href="/login" className="btn btnPrimary" style={{ marginTop: 24 }}>Sign In</Link>
          <Link href="/signup" style={{ marginTop: 12, color: "#722f37", fontWeight: 500 }}>
            Don&apos;t have an account? Sign Up
          </Link>
        </div>
      </div>
    );
  }

  const memberSince = user?.createdAt
    ? new Date(user.createdAt.seconds * 1000).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "";

  const handleSignOut = async () => {
    if (confirm("Sign out?")) {
      await signOut();
      router.push("/");
    }
  };

  return (
    <div className="page">
      <div className={styles.header}>
        <div className={styles.avatar}>
          {(user?.displayName || "U")[0].toUpperCase()}
        </div>
        <h2 className={styles.name}>{user?.displayName || "User"}</h2>
        <p className={styles.email}>{user?.email}</p>
        {memberSince && <p className={styles.since}>Member since {memberSince}</p>}
        {user?.isPremium && <span className={styles.premiumBadge}>★ Premium</span>}
      </div>

      <div className={styles.statsRow}>
        <div className={styles.stat}>
          <span className={styles.statVal}>{activeBids.length}</span>
          <span className={styles.statLabel}>Active Bids</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statVal}>{matchedBids.length}</span>
          <span className={styles.statLabel}>Matches</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statVal}>{reviews.length}</span>
          <span className={styles.statLabel}>Reviews</span>
        </div>
      </div>

      {user?.role === "admin" && (
        <Link href="/admin" className={styles.menuItem}>
          ⚙️ Admin Panel <span style={{ marginLeft: "auto" }}>›</span>
        </Link>
      )}

      {!user?.isPremium && (
        <Link href="/paywall" className={styles.upgradeCard}>
          <div>
            <strong>Upgrade to Premium</strong>
            <p style={{ fontSize: "0.85rem", color: "#888", marginTop: 2 }}>
              Unlimited bids, priority notifications, and more
            </p>
          </div>
          <span>→</span>
        </Link>
      )}

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>My Reviews</h3>
        {reviews.length === 0 ? (
          <p style={{ color: "#888", fontStyle: "italic" }}>No reviews yet.</p>
        ) : (
          reviews.slice(0, 5).map((review) => (
            <div key={review.id} className={styles.reviewCard}>
              <RatingStars rating={review.rating} />
              <p style={{ fontSize: "0.9rem", color: "#555", marginTop: 4 }}>{review.text}</p>
            </div>
          ))
        )}
      </div>

      <button className={styles.signOutBtn} onClick={handleSignOut}>
        Sign Out
      </button>
    </div>
  );
}
