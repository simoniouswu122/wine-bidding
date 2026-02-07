"use client";
import { useState } from "react";
import Link from "next/link";

interface SearchedPrice {
  platform: string;
  price: number;
  url: string;
  note?: string;
}

interface WineSearchResult {
  query: string;
  images: string[];
  prices: SearchedPrice[];
  sources: { title: string; url: string }[];
  searchedAt: string;
}

export default function WebSearchPage() {
  const [wineName, setWineName] = useState("");
  const [vintage, setVintage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WineSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!wineName.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/wine-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wineName: wineName.trim(),
          vintage: vintage ? parseInt(vintage) : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("Search failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  const suggestedSearches = [
    "DRC Romanée-Conti",
    "Domaine Leroy Musigny",
    "Armand Rousseau Chambertin",
    "Georges Roumier Musigny",
    "Coche-Dury Corton-Charlemagne",
    "Leflaive Bâtard-Montrachet",
  ];

  return (
    <div className="page">
      <h1 className="pageTitle">Search Wine Prices</h1>
      <p style={{ color: "#666", marginTop: -14, marginBottom: 20, fontSize: "0.9rem" }}>
        Search the web for real-time wine prices and images from merchants worldwide
      </p>

      {/* Search form */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          className="input"
          placeholder="Wine name (e.g., DRC Romanée-Conti)"
          value={wineName}
          onChange={(e) => setWineName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          style={{ flex: "1 1 300px" }}
        />
        <input
          className="input"
          placeholder="Vintage (optional)"
          value={vintage}
          onChange={(e) => setVintage(e.target.value.replace(/\D/g, ""))}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          style={{ width: 120 }}
        />
        <button
          className="btn btnPrimary"
          onClick={handleSearch}
          disabled={loading || !wineName.trim()}
        >
          {loading ? "Searching..." : "Search Web"}
        </button>
      </div>

      {/* Suggested searches */}
      {!result && !loading && (
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontSize: "0.8rem", color: "#999", marginBottom: 8 }}>
            Try searching for:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {suggestedSearches.map((s) => (
              <button
                key={s}
                className="chip"
                onClick={() => {
                  setWineName(s);
                  setVintage("2019");
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ background: "#ffebee", color: "#c62828", padding: 16, borderRadius: 8, marginBottom: 20 }}>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="emptyState">
          <div className="emptyIcon">🔍</div>
          <p className="emptyTitle">Searching the web...</p>
          <p className="emptyMsg">Checking Wine-Searcher, Vivino, and other sources</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div>
          <p style={{ fontSize: "0.85rem", color: "#666", marginBottom: 16 }}>
            Found {result.prices.length} prices and {result.images.length} images for "{result.query}"
          </p>

          {/* Images */}
          {result.images.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: 12, color: "#333" }}>
                Wine Images
              </h3>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
                gap: 12,
              }}>
                {result.images.map((img, i) => (
                  <a
                    key={i}
                    href={img}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "block",
                      background: "#f0e6e8",
                      borderRadius: 8,
                      overflow: "hidden",
                      aspectRatio: "3/4",
                    }}
                  >
                    <img
                      src={img}
                      alt={`Wine image ${i + 1}`}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Prices table */}
          {result.prices.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: 12, color: "#333" }}>
                Prices Found ({result.prices.length})
              </h3>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", padding: "10px 12px", borderBottom: "2px solid #e8e8e8", fontSize: "0.75rem", textTransform: "uppercase", color: "#999" }}>
                        Source
                      </th>
                      <th style={{ textAlign: "left", padding: "10px 12px", borderBottom: "2px solid #e8e8e8", fontSize: "0.75rem", textTransform: "uppercase", color: "#999" }}>
                        Price
                      </th>
                      <th style={{ textAlign: "left", padding: "10px 12px", borderBottom: "2px solid #e8e8e8", fontSize: "0.75rem", textTransform: "uppercase", color: "#999" }}>
                        Note
                      </th>
                      <th style={{ textAlign: "left", padding: "10px 12px", borderBottom: "2px solid #e8e8e8", fontSize: "0.75rem", textTransform: "uppercase", color: "#999" }}>
                        Link
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.prices.map((p, i) => (
                      <tr key={i} style={{ background: i === 0 ? "#f0fdf4" : undefined }}>
                        <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", fontWeight: i === 0 ? 600 : 400 }}>
                          {p.platform}
                          {i === 0 && (
                            <span style={{ marginLeft: 8, fontSize: "0.7rem", background: "#c8e6c9", color: "#2e7d32", padding: "2px 6px", borderRadius: 4 }}>
                              LOWEST
                            </span>
                          )}
                        </td>
                        <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", fontWeight: 700, color: i === 0 ? "#2e7d32" : "#722f37" }}>
                          ${p.price.toLocaleString()}
                        </td>
                        <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0", color: "#888", fontSize: "0.85rem" }}>
                          {p.note || "—"}
                        </td>
                        <td style={{ padding: "10px 12px", borderBottom: "1px solid #f0f0f0" }}>
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "#722f37", fontSize: "0.85rem" }}
                          >
                            View →
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sources */}
          {result.sources.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: 12, color: "#333" }}>
                Sources
              </h3>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: "0.85rem", color: "#666" }}>
                {result.sources.map((s, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: "#722f37" }}>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Timestamp */}
          <p style={{ fontSize: "0.75rem", color: "#999" }}>
            Searched at {new Date(result.searchedAt).toLocaleString()}
          </p>
        </div>
      )}

      {/* No results */}
      {result && result.prices.length === 0 && result.images.length === 0 && (
        <div className="emptyState">
          <div className="emptyIcon">🍷</div>
          <p className="emptyTitle">No Results Found</p>
          <p className="emptyMsg">
            Try a different wine name or check the spelling.
          </p>
        </div>
      )}
    </div>
  );
}
