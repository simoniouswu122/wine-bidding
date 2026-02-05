"use client";
import { useState, useMemo } from "react";
import { useWines } from "@/hooks/useWines";
import { WineCard } from "@/components/WineCard";

export default function SearchPage() {
  const { wines, loading } = useWines();
  const [query, setQuery] = useState("");
  const [priceRange, setPriceRange] = useState<string>("all");

  const results = useMemo(() => {
    let filtered = wines;
    if (query.trim()) {
      const q = query.toLowerCase();
      filtered = filtered.filter(
        (w) =>
          w.name.toLowerCase().includes(q) ||
          w.region.toLowerCase().includes(q) ||
          w.grape.toLowerCase().includes(q) ||
          w.vintage.toString().includes(q)
      );
    }
    if (priceRange === "under500") filtered = filtered.filter((w) => w.currentPrice < 500);
    else if (priceRange === "500to2000")
      filtered = filtered.filter((w) => w.currentPrice >= 500 && w.currentPrice <= 2000);
    else if (priceRange === "over2000")
      filtered = filtered.filter((w) => w.currentPrice > 2000);
    return filtered;
  }, [wines, query, priceRange]);

  const ranges = [
    { key: "all", label: "All Prices" },
    { key: "under500", label: "Under $500" },
    { key: "500to2000", label: "$500–$2,000" },
    { key: "over2000", label: "$2,000+" },
  ];

  return (
    <div className="page">
      <h1 className="pageTitle">Search Burgundy</h1>

      <input
        className="input"
        placeholder="Search domaines, appellations, vintages..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ marginBottom: 12 }}
      />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
        {ranges.map((r) => (
          <button
            key={r.key}
            className={`chip ${priceRange === r.key ? "chipActive" : ""}`}
            onClick={() => setPriceRange(r.key)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <p style={{ fontSize: "0.85rem", color: "#888", marginBottom: 16 }}>
        {results.length} wine{results.length !== 1 ? "s" : ""} found
      </p>

      {loading ? (
        <div className="emptyState"><p className="emptyMsg">Loading...</p></div>
      ) : results.length === 0 ? (
        <div className="emptyState">
          <div className="emptyIcon">🔍</div>
          <p className="emptyTitle">No Results</p>
          <p className="emptyMsg">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="cardList">
          {results.map((wine) => (
            <WineCard key={wine.id} wine={wine} />
          ))}
        </div>
      )}
    </div>
  );
}
