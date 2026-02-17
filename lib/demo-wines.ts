import { Timestamp } from "firebase/firestore";
import type { Wine, PlatformPrice } from "./types";

const now = Timestamp.now();

// Platform types for better labeling
type PlatformType = "auction" | "retail" | "marketplace" | "trade";

interface PlatformInfo {
  url: (wine: string, vintage: number) => string;
  type: PlatformType;
}

// Verified working URLs for each platform
const PLATFORMS: Record<string, PlatformInfo> = {
  "Sotheby's": {
    url: (w, v) => `https://www.sothebys.com/en/buy/wine?q=${encodeURIComponent(w + " " + v)}`,
    type: "auction",
  },
  "Christie's": {
    url: (w, v) => `https://www.christies.com/en/search?term=${encodeURIComponent(w + " " + v)}&page=1&sortby=relevance&tab=sold_lots`,
    type: "auction",
  },
  "Acker Wines": {
    url: (w, v) => `https://www.ackerwines.com/search/?q=${encodeURIComponent(w + " " + v)}`,
    type: "auction",
  },
  "Wine-Searcher": {
    url: (w, v) => `https://www.wine-searcher.com/find/${encodeURIComponent(w + " " + v).replace(/%20/g, "+")}`,
    type: "marketplace",
  },
  "Liv-ex": {
    url: (w, v) => `https://www.liv-ex.com/search/?q=${encodeURIComponent(w + " " + v)}`,
    type: "trade",
  },
  "iDealwine": {
    url: (w, v) => `https://www.idealwine.com/en/acheter-du-vin/recherche.jsp?searchvalue=${encodeURIComponent(w + " " + v)}`,
    type: "auction",
  },
  "Berry Bros. & Rudd": {
    url: (w, v) => `https://www.bbr.com/search?q=${encodeURIComponent(w + " " + v)}`,
    type: "retail",
  },
  "K&L Wine": {
    url: (w, v) => `https://www.klwines.com/Products?searchText=${encodeURIComponent(w + " " + v)}`,
    type: "retail",
  },
  "Fine+Rare": {
    url: (w, v) => `https://www.frw.co.uk/search?query=${encodeURIComponent(w + " " + v)}`,
    type: "retail",
  },
  "Zachys": {
    url: (w, v) => `https://www.zachys.com/auction/search?query=${encodeURIComponent(w + " " + v)}`,
    type: "auction",
  },
  "WineBid": {
    url: (w, v) => `https://www.winebid.com/BuyWine?keyword=${encodeURIComponent(w + " " + v)}`,
    type: "auction",
  },
  "Hart Davis Hart": {
    url: (w, v) => `https://www.hdhwine.com/auctions?search=${encodeURIComponent(w + " " + v)}`,
    type: "auction",
  },
  "JJ Buckley": {
    url: (w, v) => `https://www.jjbuckley.com/search?q=${encodeURIComponent(w + " " + v)}`,
    type: "retail",
  },
  "Millesima": {
    url: (w, v) => `https://www.millesima.com/search.html?q=${encodeURIComponent(w + " " + v)}`,
    type: "retail",
  },
  "Farr Vintners": {
    url: (w, v) => `https://www.farrvintners.com/search.php?q=${encodeURIComponent(w + " " + v)}`,
    type: "trade",
  },
  "Bonhams": {
    url: (w, v) => `https://www.bonhams.com/search/?q=${encodeURIComponent(w + " " + v)}&category=wine`,
    type: "auction",
  },
  "Vinfolio": {
    url: (w, v) => `https://www.vinfolio.com/Wine-Search?q=${encodeURIComponent(w + " " + v)}`,
    type: "retail",
  },
  "Vivino": {
    url: (w, v) => `https://www.vivino.com/search/wines?q=${encodeURIComponent(w + " " + v)}`,
    type: "marketplace",
  },
  "Wally's Wine": {
    url: (w, v) => `https://www.wallywine.com/search?q=${encodeURIComponent(w + " " + v)}`,
    type: "retail",
  },
  "The Wine House": {
    url: (w, v) => `https://www.winehouse.com/search.php?q=${encodeURIComponent(w + " " + v)}`,
    type: "retail",
  },
};

function getUrl(platform: string, wineName: string, vintage: number): string {
  const info = PLATFORMS[platform];
  if (info) {
    return info.url(wineName, vintage);
  }
  // Fallback to Wine-Searcher for unknown platforms
  return `https://www.wine-searcher.com/find/${encodeURIComponent(wineName + " " + vintage).replace(/%20/g, "+")}`;
}

function getPlatformType(platform: string): PlatformType {
  return PLATFORMS[platform]?.type || "marketplace";
}

function p(platform: string, price: number, wineName: string, vintage: number, note?: string): PlatformPrice {
  const type = getPlatformType(platform);
  const typeLabel = type === "auction" ? "Auction" : type === "retail" ? "Retail" : type === "trade" ? "Trade" : "Market";
  return {
    platform,
    price,
    url: getUrl(platform, wineName, vintage),
    note: note ? `${typeLabel} — ${note}` : typeLabel,
  };
}

function w(
  id: string,
  name: string,
  vintage: number,
  region: string,
  grape: string,
  description: string,
  referencePrice: number,
  currentPrice: number,
  platforms: { platform: string; price: number; note?: string }[]
): Wine {
  return {
    id, name, vintage, region, grape,
    condition: "excellent", description, imageUrls: [],
    referencePrice, currentPrice,
    platformPrices: platforms.map(pp => p(pp.platform, pp.price, name, vintage, pp.note)),
    sellerId: "admin", status: "active",
    createdAt: now, updatedAt: now,
  };
}

export const DEMO_WINES: Wine[] = [
  // ─── DOMAINE DE LA ROMANÉE-CONTI ───
  w("drc-rc-19", "DRC Romanée-Conti Grand Cru", 2019, "Vosne-Romanée", "Pinot Noir",
    "The most legendary wine in the world. Ethereal aromatics of rose petal, exotic spice, and dark cherry.",
    22500, 19800, [
      { platform: "Sotheby's", price: 23200, note: "Live auction" },
      { platform: "Christie's", price: 22800, note: "Online auction" },
      { platform: "Acker Wines", price: 21500, note: "Next auction" },
      { platform: "Wine-Searcher", price: 22900, note: "Avg market price" },
      { platform: "Liv-ex", price: 22100, note: "Trade price" },
      { platform: "iDealwine", price: 21800, note: "French auction" },
      { platform: "Berry Bros. & Rudd", price: 23500, note: "UK" },
      { platform: "K&L Wine", price: 22400, note: "Allocation" },
      { platform: "Fine+Rare", price: 22600 },
      { platform: "Zachys", price: 21900, note: "Dec auction" },
      { platform: "WineBid", price: 20800, note: "Recent hammer" },
    ]),
  w("drc-rc-18", "DRC Romanée-Conti Grand Cru", 2018, "Vosne-Romanée", "Pinot Noir",
    "A warm vintage producing opulent, richly textured wines. Still young but already showing incredible depth.",
    21000, 18500, [
      { platform: "Sotheby's", price: 21500, note: "Live auction" },
      { platform: "Christie's", price: 20800 },
      { platform: "Hart Davis Hart", price: 21200, note: "Chicago" },
      { platform: "Wine-Searcher", price: 21000, note: "Avg market" },
      { platform: "iDealwine", price: 20200, note: "French auction" },
      { platform: "Fine+Rare", price: 21400 },
      { platform: "Zachys", price: 20600 },
      { platform: "K&L Wine", price: 20900, note: "Waitlist" },
      { platform: "WineBid", price: 19500, note: "Recent hammer" },
      { platform: "Bonhams", price: 20800 },
    ]),
  w("drc-rc-17", "DRC Romanée-Conti Grand Cru", 2017, "Vosne-Romanée", "Pinot Noir",
    "Frost-reduced yields created extraordinary concentration. Purity of fruit with silky tannins.",
    20500, 18200, [
      { platform: "Sotheby's", price: 20800 },
      { platform: "Acker Wines", price: 20200 },
      { platform: "Wine-Searcher", price: 20500 },
      { platform: "iDealwine", price: 19600, note: "French auction" },
      { platform: "Fine+Rare", price: 20400 },
      { platform: "Berry Bros. & Rudd", price: 21000 },
      { platform: "Zachys", price: 19800 },
      { platform: "WineBid", price: 18900 },
      { platform: "Vinfolio", price: 19700 },
    ]),
  w("drc-tache-19", "DRC La Tâche Grand Cru", 2019, "Vosne-Romanée", "Pinot Noir",
    "Monopole. Dark-fruited, spiced, and incredibly long. Often the most structured DRC wine.",
    6800, 5900, [
      { platform: "Sotheby's", price: 7100 },
      { platform: "Christie's", price: 6800 },
      { platform: "Acker Wines", price: 6500 },
      { platform: "Wine-Searcher", price: 6900 },
      { platform: "Liv-ex", price: 6600, note: "Trade" },
      { platform: "iDealwine", price: 6400, note: "French auction" },
      { platform: "Berry Bros. & Rudd", price: 7200 },
      { platform: "K&L Wine", price: 6700, note: "Allocation" },
      { platform: "Fine+Rare", price: 6950 },
      { platform: "Zachys", price: 6350 },
      { platform: "WineBid", price: 6200 },
      { platform: "JJ Buckley", price: 6850 },
    ]),
  w("drc-tache-18", "DRC La Tâche Grand Cru", 2018, "Vosne-Romanée", "Pinot Noir",
    "Rich and generous. Ripe dark berries, liquorice, and earthy undertones. A hedonistic La Tâche.",
    6200, 5400, [
      { platform: "Sotheby's", price: 6400 },
      { platform: "Hart Davis Hart", price: 6100 },
      { platform: "Wine-Searcher", price: 6300 },
      { platform: "iDealwine", price: 5900, note: "French auction" },
      { platform: "Fine+Rare", price: 6350 },
      { platform: "Zachys", price: 5800 },
      { platform: "WineBid", price: 5700 },
      { platform: "Bonhams", price: 6100 },
      { platform: "Millesima", price: 6200 },
    ]),
  w("drc-rich-19", "DRC Richebourg Grand Cru", 2019, "Vosne-Romanée", "Pinot Noir",
    "Opulent and powerful. Layers of dark fruit, truffle, and exotic spice. Grand scale Burgundy.",
    4200, 3650, [
      { platform: "Sotheby's", price: 4400 },
      { platform: "Christie's", price: 4200 },
      { platform: "Acker Wines", price: 4000 },
      { platform: "Wine-Searcher", price: 4300 },
      { platform: "iDealwine", price: 3900, note: "French auction" },
      { platform: "Liv-ex", price: 4050, note: "Trade" },
      { platform: "Berry Bros. & Rudd", price: 4500 },
      { platform: "Fine+Rare", price: 4350 },
      { platform: "K&L Wine", price: 4100, note: "Allocation" },
      { platform: "Zachys", price: 3850 },
      { platform: "WineBid", price: 3750 },
    ]),
  w("drc-rsv-19", "DRC Romanée-Saint-Vivant Grand Cru", 2019, "Vosne-Romanée", "Pinot Noir",
    "Feminine elegance with floral perfume, red fruit, and a silky texture. The most approachable DRC young.",
    3200, 2750, [
      { platform: "Sotheby's", price: 3400 },
      { platform: "Christie's", price: 3200 },
      { platform: "Wine-Searcher", price: 3300 },
      { platform: "iDealwine", price: 3050, note: "French auction" },
      { platform: "Fine+Rare", price: 3350 },
      { platform: "Zachys", price: 3100 },
      { platform: "K&L Wine", price: 3150 },
      { platform: "WineBid", price: 2900 },
      { platform: "JJ Buckley", price: 3250 },
      { platform: "Millesima", price: 3200 },
    ]),
  w("drc-ge-19", "DRC Grands Echézeaux Grand Cru", 2019, "Flagey-Echézeaux", "Pinot Noir",
    "Dark, brooding, and structured. Blackberry, earth, and smoky oak. Needs time.",
    2200, 1850, [
      { platform: "Sotheby's", price: 2300 },
      { platform: "Acker Wines", price: 2100 },
      { platform: "Wine-Searcher", price: 2250 },
      { platform: "iDealwine", price: 2050, note: "French auction" },
      { platform: "Fine+Rare", price: 2280 },
      { platform: "K&L Wine", price: 2150 },
      { platform: "WineBid", price: 1950 },
      { platform: "Zachys", price: 2000 },
      { platform: "Farr Vintners", price: 2180, note: "UK trade" },
    ]),
  w("drc-ech-19", "DRC Echézeaux Grand Cru", 2019, "Flagey-Echézeaux", "Pinot Noir",
    "The entry-level DRC Grand Cru. Red fruit, spice, and forest floor. Excellent value in context.",
    1800, 1520, [
      { platform: "Sotheby's", price: 1900 },
      { platform: "Christie's", price: 1800 },
      { platform: "Wine-Searcher", price: 1850 },
      { platform: "iDealwine", price: 1680, note: "French auction" },
      { platform: "Fine+Rare", price: 1820 },
      { platform: "K&L Wine", price: 1750 },
      { platform: "WineBid", price: 1600 },
      { platform: "Zachys", price: 1650 },
      { platform: "Millesima", price: 1780 },
      { platform: "Farr Vintners", price: 1760, note: "UK trade" },
    ]),
  w("drc-mont-19", "DRC Montrachet Grand Cru", 2019, "Puligny-Montrachet", "Chardonnay",
    "One of the rarest white wines on earth. Only ~3,000 bottles produced. Monumental concentration and length.",
    8500, 7400, [
      { platform: "Sotheby's", price: 8800 },
      { platform: "Christie's", price: 8400 },
      { platform: "Wine-Searcher", price: 8600 },
      { platform: "iDealwine", price: 8100, note: "French auction" },
      { platform: "Fine+Rare", price: 8700 },
      { platform: "Berry Bros. & Rudd", price: 9000, note: "UK" },
      { platform: "K&L Wine", price: 8300, note: "Allocation" },
      { platform: "Zachys", price: 8000 },
      { platform: "WineBid", price: 7800 },
    ]),

  // ─── DOMAINE LEROY ───
  w("leroy-mus-18", "Domaine Leroy Musigny Grand Cru", 2018, "Chambolle-Musigny", "Pinot Noir",
    "Lalou Bize-Leroy's biodynamic masterpiece. Incredible concentration, satin-like tannins, haunting aromatics.",
    8200, 7100, [
      { platform: "Sotheby's", price: 8500 },
      { platform: "Christie's", price: 8100 },
      { platform: "Acker Wines", price: 7800 },
      { platform: "Wine-Searcher", price: 8300 },
      { platform: "iDealwine", price: 7500, note: "French auction" },
      { platform: "Fine+Rare", price: 8400 },
      { platform: "Zachys", price: 7600 },
      { platform: "WineBid", price: 7400 },
      { platform: "Berry Bros. & Rudd", price: 8600 },
      { platform: "Farr Vintners", price: 8200, note: "UK trade" },
    ]),
  w("leroy-cham-19", "Domaine Leroy Chambertin Grand Cru", 2019, "Gevrey-Chambertin", "Pinot Noir",
    "Majestic power wrapped in velvet. Black fruit, iron, smoke, and extraordinary persistence.",
    6500, 5600, [
      { platform: "Sotheby's", price: 6800 },
      { platform: "Acker Wines", price: 6400 },
      { platform: "Wine-Searcher", price: 6600 },
      { platform: "iDealwine", price: 6100, note: "French auction" },
      { platform: "Fine+Rare", price: 6700 },
      { platform: "Zachys", price: 6200 },
      { platform: "WineBid", price: 5900 },
      { platform: "K&L Wine", price: 6300 },
      { platform: "Bonhams", price: 6500 },
    ]),
  w("leroy-rich-18", "Domaine Leroy Richebourg Grand Cru", 2018, "Vosne-Romanée", "Pinot Noir",
    "Intensely perfumed and complex. Layers of red and black fruit with earthy depth.",
    5800, 4950, [
      { platform: "Sotheby's", price: 6000 },
      { platform: "Christie's", price: 5700 },
      { platform: "Wine-Searcher", price: 5900 },
      { platform: "iDealwine", price: 5400, note: "French auction" },
      { platform: "Fine+Rare", price: 5800 },
      { platform: "Zachys", price: 5500 },
      { platform: "WineBid", price: 5200 },
      { platform: "K&L Wine", price: 5600 },
      { platform: "Farr Vintners", price: 5700 },
    ]),

  // ─── ROUSSEAU ───
  w("rous-cham-19", "Armand Rousseau Chambertin Grand Cru", 2019, "Gevrey-Chambertin", "Pinot Noir",
    "Power and elegance in perfect balance. The quintessential Chambertin.",
    2400, 1950, [
      { platform: "Sotheby's", price: 2500 },
      { platform: "Christie's", price: 2350 },
      { platform: "Hart Davis Hart", price: 2400 },
      { platform: "Wine-Searcher", price: 2450 },
      { platform: "iDealwine", price: 2200, note: "French auction" },
      { platform: "Fine+Rare", price: 2480 },
      { platform: "K&L Wine", price: 2300, note: "Allocation" },
      { platform: "Zachys", price: 2250 },
      { platform: "WineBid", price: 2100 },
      { platform: "Berry Bros. & Rudd", price: 2500 },
      { platform: "JJ Buckley", price: 2380 },
    ]),
  w("rous-cham-18", "Armand Rousseau Chambertin Grand Cru", 2018, "Gevrey-Chambertin", "Pinot Noir",
    "Warm vintage, generous fruit. Rich and enveloping with firm structure underneath.",
    2200, 1850, [
      { platform: "Sotheby's", price: 2300 },
      { platform: "Acker Wines", price: 2150 },
      { platform: "Wine-Searcher", price: 2250 },
      { platform: "iDealwine", price: 2050, note: "French auction" },
      { platform: "Fine+Rare", price: 2280 },
      { platform: "WineBid", price: 1950 },
      { platform: "Zachys", price: 2000 },
      { platform: "K&L Wine", price: 2100 },
      { platform: "Farr Vintners", price: 2200 },
    ]),
  w("rous-beze-19", "Armand Rousseau Chambertin-Clos de Bèze Grand Cru", 2019, "Gevrey-Chambertin", "Pinot Noir",
    "Often considered equal to or better than the Chambertin. Floral, refined, and incredibly long.",
    2100, 1750, [
      { platform: "Sotheby's", price: 2200 },
      { platform: "Christie's", price: 2050 },
      { platform: "Wine-Searcher", price: 2150 },
      { platform: "iDealwine", price: 1950, note: "French auction" },
      { platform: "Fine+Rare", price: 2180 },
      { platform: "K&L Wine", price: 2000 },
      { platform: "WineBid", price: 1850 },
      { platform: "JJ Buckley", price: 2100 },
      { platform: "Zachys", price: 1900 },
    ]),

  // ─── ROUMIER ───
  w("roum-mus-19", "Georges Roumier Musigny Grand Cru", 2019, "Chambolle-Musigny", "Pinot Noir",
    "Incredibly rare — tiny production. Floral perfume, red berry purity, gossamer tannins.",
    12000, 10200, [
      { platform: "Sotheby's", price: 12500 },
      { platform: "Acker Wines", price: 11800 },
      { platform: "Wine-Searcher", price: 12200 },
      { platform: "iDealwine", price: 11200, note: "French auction" },
      { platform: "Christie's", price: 12000 },
      { platform: "Fine+Rare", price: 12400 },
      { platform: "Berry Bros. & Rudd", price: 12800 },
      { platform: "Zachys", price: 11500 },
      { platform: "WineBid", price: 10800 },
      { platform: "Hart Davis Hart", price: 11600 },
      { platform: "Farr Vintners", price: 12100 },
    ]),
  w("roum-bm-19", "Georges Roumier Bonnes-Mares Grand Cru", 2019, "Chambolle-Musigny", "Pinot Noir",
    "More structured than the Musigny. Dark fruit, earth, and spice. Built for decades.",
    1600, 1350, [
      { platform: "Sotheby's", price: 1700 },
      { platform: "Christie's", price: 1550 },
      { platform: "Hart Davis Hart", price: 1600 },
      { platform: "Wine-Searcher", price: 1650 },
      { platform: "iDealwine", price: 1480, note: "French auction" },
      { platform: "Fine+Rare", price: 1680 },
      { platform: "K&L Wine", price: 1520, note: "Allocation" },
      { platform: "WineBid", price: 1400 },
      { platform: "Zachys", price: 1450 },
      { platform: "JJ Buckley", price: 1580 },
    ]),
  w("roum-amour-19", "Georges Roumier Chambolle-Musigny Les Amoureuses 1er Cru", 2019, "Chambolle-Musigny", "Pinot Noir",
    "Often priced like a Grand Cru. Seductive, perfumed, and deeply complex.",
    3500, 2950, [
      { platform: "Sotheby's", price: 3600 },
      { platform: "Acker Wines", price: 3400 },
      { platform: "Wine-Searcher", price: 3550 },
      { platform: "iDealwine", price: 3200, note: "French auction" },
      { platform: "Fine+Rare", price: 3580 },
      { platform: "Christie's", price: 3450 },
      { platform: "Zachys", price: 3300 },
      { platform: "WineBid", price: 3100 },
      { platform: "K&L Wine", price: 3350, note: "Allocation" },
      { platform: "Berry Bros. & Rudd", price: 3650 },
    ]),

  // ─── VOGÜÉ ───
  w("vogue-mus-19", "Comte de Vogüé Musigny Vieilles Vignes Grand Cru", 2019, "Chambolle-Musigny", "Pinot Noir",
    "From 50+ year old vines. Floral, spiced, and hauntingly complex.",
    1250, 1050, [
      { platform: "Sotheby's", price: 1300 },
      { platform: "Christie's", price: 1200 },
      { platform: "Acker Wines", price: 1250 },
      { platform: "Wine-Searcher", price: 1280 },
      { platform: "iDealwine", price: 1150, note: "French auction" },
      { platform: "Fine+Rare", price: 1290 },
      { platform: "K&L Wine", price: 1180, note: "Allocation" },
      { platform: "WineBid", price: 1100 },
      { platform: "Millesima", price: 1220 },
      { platform: "Berry Bros. & Rudd", price: 1320 },
    ]),
  w("vogue-mus-18", "Comte de Vogüé Musigny Vieilles Vignes Grand Cru", 2018, "Chambolle-Musigny", "Pinot Noir",
    "Generous and inviting. Ripe red fruit with classic Chambolle elegance.",
    1150, 980, [
      { platform: "Sotheby's", price: 1200 },
      { platform: "Wine-Searcher", price: 1180 },
      { platform: "iDealwine", price: 1050, note: "French auction" },
      { platform: "Fine+Rare", price: 1190 },
      { platform: "K&L Wine", price: 1080 },
      { platform: "WineBid", price: 1000 },
      { platform: "Zachys", price: 1020 },
      { platform: "Farr Vintners", price: 1150 },
    ]),

  // ─── COCHE-DURY ───
  w("coche-cc-20", "Coche-Dury Corton-Charlemagne Grand Cru", 2020, "Corton", "Chardonnay",
    "The benchmark for white Burgundy Grand Cru. Extraordinary mineral depth, citrus, and hazelnut.",
    3800, 3200, [
      { platform: "Sotheby's", price: 4000 },
      { platform: "Christie's", price: 3800 },
      { platform: "Acker Wines", price: 3600 },
      { platform: "Wine-Searcher", price: 3900 },
      { platform: "iDealwine", price: 3450, note: "French auction" },
      { platform: "Fine+Rare", price: 3950 },
      { platform: "Berry Bros. & Rudd", price: 4100 },
      { platform: "K&L Wine", price: 3700, note: "Allocation" },
      { platform: "Zachys", price: 3500 },
      { platform: "WineBid", price: 3350 },
      { platform: "Farr Vintners", price: 3850 },
    ]),
  w("coche-cc-19", "Coche-Dury Corton-Charlemagne Grand Cru", 2019, "Corton", "Chardonnay",
    "Slightly richer than the 2020 but equally focused. Extraordinary length and complexity.",
    3600, 3050, [
      { platform: "Sotheby's", price: 3700 },
      { platform: "Christie's", price: 3500 },
      { platform: "Wine-Searcher", price: 3650 },
      { platform: "iDealwine", price: 3280, note: "French auction" },
      { platform: "Fine+Rare", price: 3680 },
      { platform: "K&L Wine", price: 3400 },
      { platform: "WineBid", price: 3150 },
      { platform: "Zachys", price: 3250 },
      { platform: "Farr Vintners", price: 3600 },
    ]),
  w("coche-perr-20", "Coche-Dury Meursault Perrières 1er Cru", 2020, "Meursault", "Chardonnay",
    "Many consider this equal to Grand Cru. Stony minerality, citrus precision, and extraordinary depth.",
    1800, 1500, [
      { platform: "Sotheby's", price: 1900 },
      { platform: "Wine-Searcher", price: 1850 },
      { platform: "iDealwine", price: 1650, note: "French auction" },
      { platform: "Fine+Rare", price: 1880 },
      { platform: "K&L Wine", price: 1720 },
      { platform: "WineBid", price: 1580 },
      { platform: "Zachys", price: 1620 },
      { platform: "Berry Bros. & Rudd", price: 1920 },
      { platform: "Farr Vintners", price: 1800 },
    ]),

  // ─── LEFLAIVE ───
  w("lefl-bat-20", "Leflaive Bâtard-Montrachet Grand Cru", 2020, "Puligny-Montrachet", "Chardonnay",
    "Biodynamic white Burgundy at its finest. Rich, layered, with brilliant acidity.",
    950, 780, [
      { platform: "Sotheby's", price: 980 },
      { platform: "Christie's", price: 940 },
      { platform: "Wine-Searcher", price: 960 },
      { platform: "Liv-ex", price: 920, note: "Trade" },
      { platform: "iDealwine", price: 860, note: "French auction" },
      { platform: "Fine+Rare", price: 970 },
      { platform: "K&L Wine", price: 900 },
      { platform: "Millesima", price: 940 },
      { platform: "WineBid", price: 820 },
      { platform: "Berry Bros. & Rudd", price: 990 },
    ]),
  w("lefl-chev-20", "Leflaive Chevalier-Montrachet Grand Cru", 2020, "Puligny-Montrachet", "Chardonnay",
    "More mineral and taut than the Bâtard. Laser-like focus with extraordinary aging potential.",
    1100, 920, [
      { platform: "Sotheby's", price: 1150 },
      { platform: "Wine-Searcher", price: 1120 },
      { platform: "iDealwine", price: 1000, note: "French auction" },
      { platform: "Fine+Rare", price: 1130 },
      { platform: "K&L Wine", price: 1050, note: "Allocation" },
      { platform: "WineBid", price: 960 },
      { platform: "Zachys", price: 980 },
      { platform: "Millesima", price: 1090 },
      { platform: "Berry Bros. & Rudd", price: 1170 },
    ]),

  // ─── RAMONET ───
  w("ram-mont-19", "Ramonet Montrachet Grand Cru", 2019, "Chassagne-Montrachet", "Chardonnay",
    "One of the rarest white Burgundies. Extraordinary depth and longevity.",
    2800, 2350, [
      { platform: "Sotheby's", price: 2900 },
      { platform: "Christie's", price: 2750 },
      { platform: "Wine-Searcher", price: 2850 },
      { platform: "iDealwine", price: 2550, note: "French auction" },
      { platform: "Fine+Rare", price: 2880 },
      { platform: "K&L Wine", price: 2650, note: "Allocation" },
      { platform: "Zachys", price: 2600 },
      { platform: "WineBid", price: 2450 },
      { platform: "Berry Bros. & Rudd", price: 2950 },
    ]),

  // ─── ROULOT ───
  w("roul-perr-20", "Roulot Meursault Perrières 1er Cru", 2020, "Meursault", "Chardonnay",
    "Jean-Marc Roulot's greatest vineyard. Stony minerality and citrus precision.",
    320, 265, [
      { platform: "Sotheby's", price: 340 },
      { platform: "Wine-Searcher", price: 325 },
      { platform: "Liv-ex", price: 310, note: "Trade" },
      { platform: "iDealwine", price: 288, note: "French auction" },
      { platform: "Fine+Rare", price: 330 },
      { platform: "K&L Wine", price: 300 },
      { platform: "Millesima", price: 318 },
      { platform: "Berry Bros. & Rudd", price: 348 },
      { platform: "WineBid", price: 278 },
    ]),

  // ─── DUJAC ───
  w("duj-cdr-20", "Dujac Clos de la Roche Grand Cru", 2020, "Morey-Saint-Denis", "Pinot Noir",
    "Jacques Seysses' flagship. Silky tannins, red fruit, and earthy complexity.",
    450, 375, [
      { platform: "Sotheby's", price: 470 },
      { platform: "Hart Davis Hart", price: 440 },
      { platform: "Wine-Searcher", price: 460 },
      { platform: "iDealwine", price: 410, note: "French auction" },
      { platform: "Fine+Rare", price: 465 },
      { platform: "K&L Wine", price: 425 },
      { platform: "WineBid", price: 390 },
      { platform: "Millesima", price: 448 },
      { platform: "Berry Bros. & Rudd", price: 480 },
    ]),
  w("duj-cdr-19", "Dujac Clos de la Roche Grand Cru", 2019, "Morey-Saint-Denis", "Pinot Noir",
    "Richer and darker than the 2020. Plum, blackberry, and savory spice.",
    480, 395, [
      { platform: "Sotheby's", price: 500 },
      { platform: "Wine-Searcher", price: 490 },
      { platform: "iDealwine", price: 440, note: "French auction" },
      { platform: "Fine+Rare", price: 495 },
      { platform: "K&L Wine", price: 455 },
      { platform: "WineBid", price: 415 },
      { platform: "Zachys", price: 430 },
    ]),

  // ─── MUGNIER ───
  w("mug-mus-19", "J-F Mugnier Musigny Grand Cru", 2019, "Chambolle-Musigny", "Pinot Noir",
    "Precision and purity. Transparent red fruit, floral lift, and crystalline minerality.",
    2800, 2350, [
      { platform: "Sotheby's", price: 2900 },
      { platform: "Acker Wines", price: 2700 },
      { platform: "Wine-Searcher", price: 2850 },
      { platform: "iDealwine", price: 2550, note: "French auction" },
      { platform: "Fine+Rare", price: 2880 },
      { platform: "Christie's", price: 2750 },
      { platform: "K&L Wine", price: 2650, note: "Allocation" },
      { platform: "WineBid", price: 2450 },
      { platform: "Zachys", price: 2600 },
      { platform: "Berry Bros. & Rudd", price: 2950 },
    ]),
  w("mug-amour-19", "J-F Mugnier Chambolle-Musigny Les Amoureuses 1er Cru", 2019, "Chambolle-Musigny", "Pinot Noir",
    "Mugnier's jewel. Ethereal perfume, red fruits, and extraordinary finesse.",
    1400, 1180, [
      { platform: "Sotheby's", price: 1450 },
      { platform: "Wine-Searcher", price: 1420 },
      { platform: "iDealwine", price: 1280, note: "French auction" },
      { platform: "Fine+Rare", price: 1440 },
      { platform: "K&L Wine", price: 1350 },
      { platform: "WineBid", price: 1220 },
      { platform: "Zachys", price: 1300 },
      { platform: "JJ Buckley", price: 1380 },
    ]),

  // ─── FAIVELEY ───
  w("faiv-beze-19", "Faiveley Chambertin-Clos de Bèze Grand Cru", 2019, "Gevrey-Chambertin", "Pinot Noir",
    "Structured and powerful from one of Burgundy's largest domaines. Built to age.",
    280, 225, [
      { platform: "Sotheby's", price: 300 },
      { platform: "Christie's", price: 275 },
      { platform: "Wine-Searcher", price: 290 },
      { platform: "Liv-ex", price: 270, note: "Trade" },
      { platform: "iDealwine", price: 248, note: "French auction" },
      { platform: "Fine+Rare", price: 295 },
      { platform: "K&L Wine", price: 260 },
      { platform: "Millesima", price: 278 },
      { platform: "Berry Bros. & Rudd", price: 305 },
      { platform: "WineBid", price: 238 },
    ]),

  // ─── LOUIS JADOT ───
  w("jadot-mus-19", "Louis Jadot Musigny Grand Cru", 2019, "Chambolle-Musigny", "Pinot Noir",
    "From Jadot's prized Grand Cru holdings. Floral, refined, and graceful.",
    350, 285, [
      { platform: "Sotheby's", price: 360 },
      { platform: "Wine-Searcher", price: 355 },
      { platform: "Liv-ex", price: 340, note: "Trade" },
      { platform: "iDealwine", price: 310, note: "French auction" },
      { platform: "Fine+Rare", price: 352 },
      { platform: "K&L Wine", price: 325 },
      { platform: "Millesima", price: 348 },
      { platform: "Berry Bros. & Rudd", price: 368 },
      { platform: "WineBid", price: 298 },
    ]),

  // ─── BOUCHARD PÈRE ───
  w("bouch-mont-19", "Bouchard Père Montrachet Grand Cru", 2019, "Puligny-Montrachet", "Chardonnay",
    "From one of the largest Montrachet holdings. Rich, complex, and long-lived.",
    550, 450, [
      { platform: "Sotheby's", price: 570 },
      { platform: "Wine-Searcher", price: 560 },
      { platform: "iDealwine", price: 498, note: "French auction" },
      { platform: "Fine+Rare", price: 565 },
      { platform: "K&L Wine", price: 520 },
      { platform: "Millesima", price: 545 },
      { platform: "Berry Bros. & Rudd", price: 580 },
      { platform: "WineBid", price: 468 },
    ]),
];
