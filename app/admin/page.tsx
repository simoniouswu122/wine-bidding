"use client";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useWines, deleteWine } from "@/hooks/useWines";
import type { Wine } from "@/lib/types";
import styles from "./admin.module.css";

export default function AdminPage() {
  const { user } = useAuth();
  const { wines, loading } = useWines();

  if (!user || user.role !== "admin") {
    return (
      <div className="page">
        <div className="emptyState">
          <div className="emptyIcon">🔒</div>
          <p className="emptyTitle">Admin access required</p>
        </div>
      </div>
    );
  }

  const stats = {
    total: wines.length,
    active: wines.filter((w) => w.status === "active").length,
    deals: wines.filter((w) => w.currentPrice < w.referencePrice).length,
  };

  const handleDelete = (wine: Wine) => {
    if (confirm(`Delete "${wine.name}"?`)) deleteWine(wine.id);
  };

  return (
    <div className="page">
      <h1 className="pageTitle">Admin Panel</h1>

      <div className={styles.statsRow}>
        <div className={styles.stat}><span className={styles.statVal}>{stats.total}</span><span className={styles.statLbl}>Total</span></div>
        <div className={styles.stat}><span className={styles.statVal}>{stats.active}</span><span className={styles.statLbl}>Active</span></div>
        <div className={styles.stat}><span className={styles.statVal}>{stats.deals}</span><span className={styles.statLbl}>Deals</span></div>
      </div>

      <Link href="/admin/create" className={styles.addBtn}>+ Add New Wine</Link>

      {loading ? (
        <div className="emptyState"><p className="emptyMsg">Loading...</p></div>
      ) : wines.length === 0 ? (
        <div className="emptyState"><p className="emptyMsg">No wines yet. Add your first listing!</p></div>
      ) : (
        <div className="cardList">
          {wines.map((wine) => (
            <div key={wine.id} className={styles.wineRow}>
              <div className={styles.wineInfo}>
                <strong>{wine.name}</strong>
                <span className={styles.wineMeta}>{wine.vintage} · {wine.region} · {wine.grape}</span>
                <span className={styles.winePrice}>
                  ${wine.currentPrice.toFixed(2)} (Ref: ${wine.referencePrice.toFixed(2)})
                </span>
                <span className={`${styles.wineStatus} ${wine.status === "active" ? styles.statusActive : ""}`}>
                  {wine.status.toUpperCase()}
                </span>
              </div>
              <div className={styles.actions}>
                <Link href={`/admin/edit/${wine.id}`} className={styles.editBtn}>Edit</Link>
                <button className={styles.deleteBtn} onClick={() => handleDelete(wine)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
