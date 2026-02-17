"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { useDeals } from "@/hooks/useWines";
import type { DealFilters, Wine } from "@/lib/types";

const APPELLATIONS = [
  "Vosne-Romanée",
  "Gevrey-Chambertin",
  "Chambolle-Musigny",
  "Morey-Saint-Denis",
  "Puligny-Montrachet",
  "Chassagne-Montrachet",
  "Meursault",
  "Corton",
  "Volnay",
  "Vougeot",
  "Flagey-Echézeaux",
];
const GRAPES = ["Pinot Noir", "Chardonnay"];
const SORTS: { label: string; value: DealFilters["sortBy"] }[] = [
  { label: "Best Deal", value: "discount" },
  { label: "Newest", value: "newest" },
  { label: "Price: Low", value: "price_asc" },
];

interface AggregatedPrice {
  platform: string;
  prices: { vintage: number; price: number; note?: string; url?: string }[];
  avgPrice: number;
  minPrice: number;
  url?: string; // URL for the most recent vintage
}

interface WineGroup {
  name: string;
  region: string;
  grape: string;
  wines: Wine[];
  vintages: number[];
  bestDiscount: number;
  lowestOurPrice: number;
  aggregatedPrices: AggregatedPrice[];
}

function aggregatePlatformPrices(wines: Wine[]): AggregatedPrice[] {
  const map = new Map<string, { vintage: number; price: number; note?: string; url?: string }[]>();
  for (const wine of wines) {
    if (!wine.platformPrices) continue;
    for (const pp of wine.platformPrices) {
      const existing = map.get(pp.platform) || [];
      existing.push({ vintage: wine.vintage, price: pp.price, note: pp.note, url: pp.url });
      map.set(pp.platform, existing);
    }
  }
  const result: AggregatedPrice[] = [];
  for (const [platform, prices] of map) {
    const avgPrice = Math.round(prices.reduce((s, p) => s + p.price, 0) / prices.length);
    const minPrice = Math.min(...prices.map((p) => p.price));
    // Use URL from the most recent vintage (first in sorted list)
    const sortedByVintage = [...prices].sort((a, b) => b.vintage - a.vintage);
    const url = sortedByVintage[0]?.url;
    result.push({ platform, prices, avgPrice, minPrice, url });
  }
  result.sort((a, b) => a.avgPrice - b.avgPrice);
  return result;
}

export default function HomePage() {
  const [filters, setFilters] = useState<DealFilters>({ sortBy: "discount" });
  const { deals, loading } = useDeals(filters);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const toggle = (key: "region" | "grape", val: string) =>
    setFilters((f) => ({ ...f, [key]: f[key] === val ? undefined : val }));

  const toggleGroup = (name: string) =>
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const groups = useMemo(() => {
    const map = new Map<string, WineGroup>();
    for (const wine of deals) {
      const existing = map.get(wine.name);
      if (existing) {
        existing.wines.push(wine);
      } else {
        map.set(wine.name, {
          name: wine.name,
          region: wine.region,
          grape: wine.grape,
          wines: [wine],
          vintages: [],
          bestDiscount: 0,
          lowestOurPrice: Infinity,
          aggregatedPrices: [],
        });
      }
    }
    for (const group of map.values()) {
      group.wines.sort((a, b) => b.vintage - a.vintage);
      group.vintages = group.wines.map((w) => w.vintage);
      group.bestDiscount = Math.max(
        ...group.wines.map(
          (w) => Math.round(((w.referencePrice - w.currentPrice) / w.referencePrice) * 100)
        )
      );
      group.lowestOurPrice = Math.min(...group.wines.map((w) => w.currentPrice));
      group.aggregatedPrices = aggregatePlatformPrices(group.wines);
    }
    const sorted = Array.from(map.values());
    switch (filters.sortBy) {
      case "discount":
        sorted.sort((a, b) => b.bestDiscount - a.bestDiscount);
        break;
      case "price_asc":
        sorted.sort((a, b) => a.lowestOurPrice - b.lowestOurPrice);
        break;
      default:
        sorted.sort((a, b) => b.wines[0].createdAt.seconds - a.wines[0].createdAt.seconds);
    }
    return sorted;
  }, [deals, filters.sortBy]);

  const savings = deals.reduce(
    (sum, w) => sum + (w.referencePrice - w.currentPrice),
    0
  );

  const totalPlatforms = useMemo(() => {
    const set = new Set<string>();
    for (const g of groups) {
      for (const ap of g.aggregatedPrices) set.add(ap.platform);
    }
    return set.size;
  }, [groups]);

  return (
    <div className="page">
      <h1 className="pageTitle">Burgundy Deals</h1>
      <p style={{ color: "#666", marginTop: -14, marginBottom: 16, fontSize: "0.9rem" }}>
        {deals.length} wines across {groups.length} cuvées — comparing {totalPlatforms} platforms
        {deals.length > 0 && (
          <> — up to <strong style={{ color: "#2e7d32" }}>${savings.toLocaleString()}</strong> in total savings</>
        )}
      </p>

      {/* Sort + Grape */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {SORTS.map((s) => (
          <button
            key={s.value}
            className={`chip ${filters.sortBy === s.value ? "chipActive" : ""}`}
            onClick={() => setFilters((f) => ({ ...f, sortBy: s.value }))}
          >
            {s.label}
          </button>
        ))}
        <span style={{ width: 1, height: 28, background: "#e0e0e0", margin: "0 4px" }} />
        {GRAPES.map((g) => (
          <button
            key={g}
            className={`chip ${filters.grape === g ? "chipActive" : ""}`}
            onClick={() => toggle("grape", g)}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Appellations */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 20 }}>
        {APPELLATIONS.map((a) => (
          <button
            key={a}
            className={`chip ${filters.region === a ? "chipActive" : ""}`}
            onClick={() => toggle("region", a)}
          >
            {a}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="emptyState">
          <p className="emptyMsg">Loading deals...</p>
        </div>
      ) : groups.length === 0 ? (
        <div className="emptyState">
          <div className="emptyIcon">🍷</div>
          <p className="emptyTitle">No Deals Match</p>
          <p className="emptyMsg">
            Try adjusting your filters, or check back for new listings.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {groups.map((group) => {
            const isExpanded = expandedGroups.has(group.name);
            const lowestPlatform = group.aggregatedPrices[0];
            const highestPlatform = group.aggregatedPrices[group.aggregatedPrices.length - 1];
            return (
              <div key={group.name} style={{
                background: "#fff",
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              }}>
                {/* Group header */}
                <div
                  onClick={() => toggleGroup(group.name)}
                  style={{
                    padding: "14px 16px",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: isExpanded ? "1px solid #f0f0f0" : "none",
                    userSelect: "none",
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 style={{
                      fontSize: "0.95rem", fontWeight: 600, color: "#1a1a1a",
                      margin: 0, lineHeight: 1.3,
                    }}>
                      {group.name}
                    </h3>
                    <p style={{ fontSize: "0.8rem", color: "#888", margin: "2px 0 0" }}>
                      {group.region} · {group.grape}
                      {" · "}
                      {group.vintages.length === 1
                        ? group.vintages[0]
                        : `${group.vintages.length} vintages (${group.vintages.join(", ")})`
                      }
                      {" · "}
                      {group.aggregatedPrices.length} platforms
                    </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0, marginLeft: 12 }}>
                    <span style={{ fontSize: "1.05rem", fontWeight: 700, color: "#722f37" }}>
                      ${group.lowestOurPrice.toLocaleString()}
                    </span>
                    {group.bestDiscount > 0 && (
                      <span style={{
                        fontSize: "0.72rem", fontWeight: 600, color: "#2e7d32",
                        background: "#e8f5e9", padding: "2px 7px", borderRadius: 4,
                      }}>
                        {group.bestDiscount}% OFF
                      </span>
                    )}
                    <span style={{
                      fontSize: "0.8rem", color: "#999",
                      transition: "transform 0.2s",
                      transform: isExpanded ? "rotate(180deg)" : "rotate(0)",
                    }}>
                      ▼
                    </span>
                  </div>
                </div>

                {/* Expanded: cross-platform comparison + vintage links */}
                {isExpanded && (
                  <div style={{ padding: "0 16px 16px" }}>
                    {/* Our prices by vintage */}
                    <div style={{ marginTop: 12, marginBottom: 16 }}>
                      <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "#999", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 8 }}>
                        Our Prices by Vintage
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {group.wines.map((wine) => {
                          const disc = Math.round(((wine.referencePrice - wine.currentPrice) / wine.referencePrice) * 100);
                          return (
                            <Link key={wine.id} href={`/wine/${wine.id}`} style={{
                              display: "flex", alignItems: "center", gap: 8,
                              background: "#f0fdf4", padding: "8px 12px", borderRadius: 8,
                              textDecoration: "none", color: "inherit",
                              border: "1px solid #c8e6c9",
                            }}>
                              <span style={{ fontWeight: 600, color: "#1a1a1a" }}>{wine.vintage}</span>
                              <span style={{ fontWeight: 700, color: "#2e7d32", fontSize: "1rem" }}>
                                ${wine.currentPrice.toLocaleString()}
                              </span>
                              {disc > 0 && (
                                <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "#2e7d32" }}>
                                  -{disc}%
                                </span>
                              )}
                              <span style={{ fontSize: "0.75rem", color: "#999" }}>→</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {/* Platform comparison table */}
                    <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "#999", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 8 }}>
                      Price Comparison Across {group.aggregatedPrices.length} Platforms
                    </p>
                    <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                        <thead>
                          <tr>
                            <th style={{ textAlign: "left", fontSize: "0.72rem", textTransform: "uppercase", color: "#999", fontWeight: 600, padding: "6px 10px", borderBottom: "2px solid #e8e8e8", letterSpacing: "0.03em" }}>
                              Platform
                            </th>
                            <th style={{ textAlign: "left", fontSize: "0.72rem", textTransform: "uppercase", color: "#999", fontWeight: 600, padding: "6px 10px", borderBottom: "2px solid #e8e8e8", letterSpacing: "0.03em" }}>
                              {group.vintages.length > 1 ? "Avg Price" : "Price"}
                            </th>
                            {group.vintages.length > 1 && (
                              <th style={{ textAlign: "left", fontSize: "0.72rem", textTransform: "uppercase", color: "#999", fontWeight: 600, padding: "6px 10px", borderBottom: "2px solid #e8e8e8", letterSpacing: "0.03em" }}>
                                By Vintage
                              </th>
                            )}
                            <th style={{ textAlign: "left", fontSize: "0.72rem", textTransform: "uppercase", color: "#999", fontWeight: 600, padding: "6px 10px", borderBottom: "2px solid #e8e8e8", letterSpacing: "0.03em" }}>
                              vs. Ours
                            </th>
                            <th style={{ textAlign: "left", fontSize: "0.72rem", textTransform: "uppercase", color: "#999", fontWeight: 600, padding: "6px 10px", borderBottom: "2px solid #e8e8e8", letterSpacing: "0.03em" }}>
                              Type
                            </th>
                            <th style={{ textAlign: "left", fontSize: "0.72rem", textTransform: "uppercase", color: "#999", fontWeight: 600, padding: "6px 10px", borderBottom: "2px solid #e8e8e8", letterSpacing: "0.03em" }}>
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* Our price row */}
                          <tr style={{ background: "#f0fdf4" }}>
                            <td style={{ padding: "8px 10px", borderBottom: "2px solid #c8e6c9", fontWeight: 600, color: "#2e7d32" }}>
                              Our Price
                            </td>
                            <td style={{ padding: "8px 10px", borderBottom: "2px solid #c8e6c9", fontWeight: 700, color: "#2e7d32" }}>
                              ${group.lowestOurPrice.toLocaleString()}
                              {group.wines.length > 1 && "+"}
                            </td>
                            {group.vintages.length > 1 && (
                              <td style={{ padding: "8px 10px", borderBottom: "2px solid #c8e6c9", fontSize: "0.78rem", color: "#2e7d32" }}>
                                {group.wines.map((w) => `'${String(w.vintage).slice(2)}: $${w.currentPrice.toLocaleString()}`).join(" · ")}
                              </td>
                            )}
                            <td style={{ padding: "8px 10px", borderBottom: "2px solid #c8e6c9", color: "#2e7d32" }}>—</td>
                            <td style={{ padding: "8px 10px", borderBottom: "2px solid #c8e6c9" }}>
                              <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "#2e7d32", background: "#c8e6c9", padding: "2px 6px", borderRadius: 4 }}>
                                BEST
                              </span>
                            </td>
                            <td style={{ padding: "8px 10px", borderBottom: "2px solid #c8e6c9" }}>
                              <Link
                                href={`/wine/${group.wines[0].id}`}
                                style={{
                                  display: "inline-block",
                                  background: "#2e7d32",
                                  color: "#fff",
                                  padding: "5px 10px",
                                  borderRadius: 5,
                                  fontSize: "0.75rem",
                                  fontWeight: 600,
                                  textDecoration: "none",
                                }}
                              >
                                Details
                              </Link>
                            </td>
                          </tr>
                          {group.aggregatedPrices.map((ap) => {
                            const diff = ap.avgPrice - group.lowestOurPrice;
                            const pct = Math.round((diff / group.lowestOurPrice) * 100);
                            const note = ap.prices.find((p) => p.note)?.note || "";
                            const typeMatch = note.match(/^(Auction|Retail|Trade|Market)/);
                            const typeLabel = typeMatch ? typeMatch[1] : "";
                            const typeColor = typeLabel === "Auction" ? "#1565c0" : typeLabel === "Retail" ? "#2e7d32" : typeLabel === "Trade" ? "#6a1b9a" : "#f57c00";
                            const typeBg = typeLabel === "Auction" ? "#e3f2fd" : typeLabel === "Retail" ? "#e8f5e9" : typeLabel === "Trade" ? "#f3e5f5" : "#fff3e0";
                            return (
                              <tr key={ap.platform} style={{ transition: "background 0.15s" }} onMouseEnter={(e) => e.currentTarget.style.background = "#faf7f4"} onMouseLeave={(e) => e.currentTarget.style.background = ""}>
                                <td style={{ padding: "8px 10px", borderBottom: "1px solid #f0f0f0", whiteSpace: "nowrap" }}>
                                  <a
                                    href={ap.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ color: "#1a1a1a", textDecoration: "none", fontWeight: 500 }}
                                  >
                                    {ap.platform}
                                  </a>
                                </td>
                                <td style={{ padding: "8px 10px", borderBottom: "1px solid #f0f0f0", fontWeight: 600, whiteSpace: "nowrap" }}>
                                  ${ap.avgPrice.toLocaleString()}
                                </td>
                                {group.vintages.length > 1 && (
                                  <td style={{ padding: "8px 10px", borderBottom: "1px solid #f0f0f0", fontSize: "0.78rem", color: "#888" }}>
                                    {ap.prices.map((p) => `'${String(p.vintage).slice(2)}: $${p.price.toLocaleString()}`).join(" · ")}
                                  </td>
                                )}
                                <td style={{
                                  padding: "8px 10px", borderBottom: "1px solid #f0f0f0",
                                  color: diff > 0 ? "#b71c1c" : "#2e7d32",
                                  whiteSpace: "nowrap",
                                }}>
                                  {diff > 0 ? `+$${diff.toLocaleString()} (+${pct}%)` : diff === 0 ? "Same" : `-$${Math.abs(diff).toLocaleString()}`}
                                </td>
                                <td style={{ padding: "8px 10px", borderBottom: "1px solid #f0f0f0" }}>
                                  {typeLabel && (
                                    <span style={{ fontSize: "0.7rem", fontWeight: 600, color: typeColor, background: typeBg, padding: "2px 6px", borderRadius: 4 }}>
                                      {typeLabel.toUpperCase()}
                                    </span>
                                  )}
                                </td>
                                <td style={{ padding: "8px 10px", borderBottom: "1px solid #f0f0f0" }}>
                                  <a
                                    href={ap.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                      display: "inline-block",
                                      background: "#722f37",
                                      color: "#fff",
                                      padding: "5px 10px",
                                      borderRadius: 5,
                                      fontSize: "0.75rem",
                                      fontWeight: 600,
                                      textDecoration: "none",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    View & Bid
                                  </a>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {highestPlatform && (
                      <p style={{ marginTop: 10, fontSize: "0.82rem", color: "#2e7d32", background: "#e8f5e9", padding: "8px 12px", borderRadius: 6 }}>
                        Save up to <strong>${(highestPlatform.avgPrice - group.lowestOurPrice).toLocaleString()}</strong> vs. {highestPlatform.platform}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
