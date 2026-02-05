"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { createWine } from "@/hooks/useWines";
import { logActivity } from "@/hooks/useActivity";
import type { WineCondition } from "@/lib/types";

export default function CreateWinePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [vintage, setVintage] = useState("");
  const [region, setRegion] = useState("");
  const [grape, setGrape] = useState("");
  const [condition, setCondition] = useState<WineCondition>("excellent");
  const [description, setDescription] = useState("");
  const [referencePrice, setReferencePrice] = useState("");
  const [currentPrice, setCurrentPrice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !vintage || !region.trim() || !grape.trim()) {
      alert("Fill in all required fields."); return;
    }
    const ref = parseFloat(referencePrice);
    const cur = parseFloat(currentPrice);
    if (isNaN(ref) || isNaN(cur) || ref <= 0 || cur <= 0) {
      alert("Enter valid prices."); return;
    }
    setLoading(true);
    try {
      const wineId = await createWine({
        name: name.trim(), vintage: parseInt(vintage), region: region.trim(),
        grape: grape.trim(), condition, description: description.trim(),
        imageUrls: [], referencePrice: ref, currentPrice: cur,
        sellerId: user!.id, status: "active",
      });
      await logActivity({
        type: "new_deal", wineId, userId: user!.id,
        metadata: { wineName: name.trim(), userName: user!.displayName, price: cur },
      });
      router.push("/admin");
    } catch { alert("Failed to create listing."); }
    finally { setLoading(false); }
  };

  if (!user || user.role !== "admin") {
    return <div className="page"><div className="emptyState"><p className="emptyTitle">Admin access required</p></div></div>;
  }

  return (
    <div className="page" style={{ maxWidth: 600 }}>
      <h1 className="pageTitle">Add Wine</h1>
      <form onSubmit={handleSubmit}>
        <div className="formGroup">
          <label className="label">Wine Name *</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Chateau Margaux" />
        </div>
        <div className="formGroup">
          <label className="label">Vintage *</label>
          <input className="input" type="number" value={vintage} onChange={(e) => setVintage(e.target.value)} placeholder="e.g., 2018" />
        </div>
        <div className="formGroup">
          <label className="label">Region *</label>
          <input className="input" value={region} onChange={(e) => setRegion(e.target.value)} placeholder="e.g., Bordeaux" />
        </div>
        <div className="formGroup">
          <label className="label">Grape *</label>
          <input className="input" value={grape} onChange={(e) => setGrape(e.target.value)} placeholder="e.g., Cabernet Sauvignon" />
        </div>
        <div className="formGroup">
          <label className="label">Condition</label>
          <div className="chipRow">
            {(["excellent", "good", "fair"] as WineCondition[]).map((c) => (
              <button type="button" key={c} className={`chip ${condition === c ? "chipActive" : ""}`}
                onClick={() => setCondition(c)}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="formGroup">
          <label className="label">Description</label>
          <textarea className="input textarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Wine description..." />
        </div>
        <div className="formGroup">
          <label className="label">Reference Price (Fair Market Value) *</label>
          <input className="input" type="number" step="0.01" value={referencePrice} onChange={(e) => setReferencePrice(e.target.value)} placeholder="0.00" />
        </div>
        <div className="formGroup">
          <label className="label">Current Sale Price *</label>
          <input className="input" type="number" step="0.01" value={currentPrice} onChange={(e) => setCurrentPrice(e.target.value)} placeholder="0.00" />
        </div>
        <button className="btn btnPrimary btnBlock" type="submit" disabled={loading} style={{ marginTop: 8 }}>
          {loading ? "Creating..." : "Create Listing"}
        </button>
      </form>
    </div>
  );
}
