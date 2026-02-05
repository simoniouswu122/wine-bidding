"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useWine, updateWine } from "@/hooks/useWines";
import type { WineCondition, WineStatus } from "@/lib/types";

export default function EditWinePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { wine, loading: wineLoading } = useWine(id);

  const [name, setName] = useState("");
  const [vintage, setVintage] = useState("");
  const [region, setRegion] = useState("");
  const [grape, setGrape] = useState("");
  const [condition, setCondition] = useState<WineCondition>("excellent");
  const [description, setDescription] = useState("");
  const [referencePrice, setReferencePrice] = useState("");
  const [currentPrice, setCurrentPrice] = useState("");
  const [status, setStatus] = useState<WineStatus>("active");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (wine) {
      setName(wine.name);
      setVintage(wine.vintage.toString());
      setRegion(wine.region);
      setGrape(wine.grape);
      setCondition(wine.condition);
      setDescription(wine.description);
      setReferencePrice(wine.referencePrice.toString());
      setCurrentPrice(wine.currentPrice.toString());
      setStatus(wine.status);
    }
  }, [wine]);

  if (!user || user.role !== "admin") {
    return <div className="page"><div className="emptyState"><p className="emptyTitle">Admin access required</p></div></div>;
  }
  if (wineLoading) return <div className="page"><div className="emptyState"><p className="emptyMsg">Loading...</p></div></div>;
  if (!wine) return <div className="page"><div className="emptyState"><p className="emptyTitle">Wine not found</p></div></div>;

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
    setSaving(true);
    try {
      await updateWine(wine.id, {
        name: name.trim(), vintage: parseInt(vintage), region: region.trim(),
        grape: grape.trim(), condition, description: description.trim(),
        referencePrice: ref, currentPrice: cur, status,
      });
      router.push("/admin");
    } catch { alert("Failed to update listing."); }
    finally { setSaving(false); }
  };

  return (
    <div className="page" style={{ maxWidth: 600 }}>
      <h1 className="pageTitle">Edit Wine</h1>
      <form onSubmit={handleSubmit}>
        <div className="formGroup">
          <label className="label">Wine Name *</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="formGroup">
          <label className="label">Vintage *</label>
          <input className="input" type="number" value={vintage} onChange={(e) => setVintage(e.target.value)} />
        </div>
        <div className="formGroup">
          <label className="label">Region *</label>
          <input className="input" value={region} onChange={(e) => setRegion(e.target.value)} />
        </div>
        <div className="formGroup">
          <label className="label">Grape *</label>
          <input className="input" value={grape} onChange={(e) => setGrape(e.target.value)} />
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
          <label className="label">Status</label>
          <div className="chipRow">
            {(["active", "sold", "expired"] as WineStatus[]).map((s) => (
              <button type="button" key={s} className={`chip ${status === s ? "chipActive" : ""}`}
                onClick={() => setStatus(s)}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="formGroup">
          <label className="label">Description</label>
          <textarea className="input textarea" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="formGroup">
          <label className="label">Reference Price *</label>
          <input className="input" type="number" step="0.01" value={referencePrice} onChange={(e) => setReferencePrice(e.target.value)} />
        </div>
        <div className="formGroup">
          <label className="label">Current Sale Price *</label>
          <input className="input" type="number" step="0.01" value={currentPrice} onChange={(e) => setCurrentPrice(e.target.value)} />
        </div>
        <button className="btn btnPrimary btnBlock" type="submit" disabled={saving} style={{ marginTop: 8 }}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
