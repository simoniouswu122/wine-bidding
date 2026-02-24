"use client";
import { useDashboard } from "@/hooks/useDashboard";

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div style={{ background: "#fff", borderRadius: 12, padding: "16px 20px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)", flex: "1 1 160px", minWidth: 150 }}>
      <div style={{ fontSize: "0.75rem", color: "#999", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: "1.4rem", fontWeight: 800, color: color ?? "#1a1a1a" }}>{value}</div>
      {sub && <div style={{ fontSize: "0.75rem", color: "#aaa", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function fmt(n: number): string {
  return `$${n.toLocaleString()}`;
}

function pnlColor(n: number): string {
  return n >= 0 ? "#2e7d32" : "#b71c1c";
}

function pnlSign(n: number): string {
  return n >= 0 ? `+${fmt(n)}` : `-$${Math.abs(n).toLocaleString()}`;
}

export default function DashboardPage() {
  const {
    totalWines, inventoryValue, unrealizedPnl, realizedPnl, totalPnl,
    holdings, transactions, loading,
  } = useDashboard();

  if (loading) {
    return (
      <div className="page">
        <div className="emptyState"><p className="emptyMsg">Loading...</p></div>
      </div>
    );
  }

  return (
    <div className="page">
      <div style={{ marginBottom: 20 }}>
        <h1 className="pageTitle" style={{ marginBottom: 2 }}>Dashboard</h1>
        <p style={{ color: "#888", fontSize: "0.85rem", margin: 0 }}>Portfolio overview &amp; P&amp;L</p>
      </div>

      {/* Summary cards */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 28 }}>
        <StatCard label="Total Wines" value={String(totalWines)} sub="active holdings" />
        <StatCard label="Inventory Value" value={fmt(inventoryValue)} />
        <StatCard label="Unrealized P&L" value={pnlSign(unrealizedPnl)} color={pnlColor(unrealizedPnl)} />
        <StatCard label="Realized P&L" value={pnlSign(realizedPnl)} color={pnlColor(realizedPnl)} />
        <StatCard label="Total P&L" value={pnlSign(totalPnl)} color={pnlColor(totalPnl)} />
      </div>

      {/* Active Holdings */}
      <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#1a1a1a", marginBottom: 12 }}>Active Holdings</h2>
      <div style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", overflow: "auto", marginBottom: 28 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #f0f0f0" }}>
              {["Wine", "Vintage", "Region", "Market Price", "Ref. Price", "P&L", "P&L %"].map((h) => (
                <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: "#999", fontWeight: 600, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.03em", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {holdings.map((h) => (
              <tr key={h.id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                <td style={{ padding: "10px 12px", fontWeight: 600, color: "#1a1a1a" }}>{h.name}</td>
                <td style={{ padding: "10px 12px", color: "#666" }}>{h.vintage}</td>
                <td style={{ padding: "10px 12px", color: "#666" }}>{h.region}</td>
                <td style={{ padding: "10px 12px", fontWeight: 600 }}>{fmt(h.currentPrice)}</td>
                <td style={{ padding: "10px 12px", color: "#888" }}>{fmt(h.referencePrice)}</td>
                <td style={{ padding: "10px 12px", fontWeight: 700, color: pnlColor(h.pnl) }}>{pnlSign(h.pnl)}</td>
                <td style={{ padding: "10px 12px", fontWeight: 600, color: pnlColor(h.pnlPct) }}>{h.pnlPct >= 0 ? "+" : ""}{h.pnlPct.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Completed Sales */}
      <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#1a1a1a", marginBottom: 12 }}>Completed Sales</h2>
      {transactions.length === 0 ? (
        <div className="emptyState">
          <div className="emptyIcon">📈</div>
          <p className="emptyTitle">No sales yet</p>
          <p className="emptyMsg">Completed transactions will appear here.</p>
        </div>
      ) : (
        <div style={{ background: "#fff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.07)", overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #f0f0f0" }}>
                {["Wine", "Vintage", "Buy Price", "Sell Price", "P&L", "Date"].map((h) => (
                  <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: "#999", fontWeight: 600, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.03em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                  <td style={{ padding: "10px 12px", fontWeight: 600, color: "#1a1a1a" }}>{t.wineName}</td>
                  <td style={{ padding: "10px 12px", color: "#666" }}>{t.vintage}</td>
                  <td style={{ padding: "10px 12px", color: "#888" }}>{fmt(t.buyPrice)}</td>
                  <td style={{ padding: "10px 12px", fontWeight: 600 }}>{fmt(t.sellPrice)}</td>
                  <td style={{ padding: "10px 12px", fontWeight: 700, color: pnlColor(t.profit) }}>{pnlSign(t.profit)}</td>
                  <td style={{ padding: "10px 12px", color: "#666", whiteSpace: "nowrap" }}>
                    {t.soldAt.toDate().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
