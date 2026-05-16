export function formatCurrency(value: number | undefined | null): string {
  if (value == null || isNaN(value)) return "$0";
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

export function formatFullCurrency(value: number | undefined | null): string {
  if (value == null || isNaN(value)) return "$0";
  return `$${value.toLocaleString()}`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export const SECTOR_COLORS: Record<string, string> = {
  "Technology": "#2A7F8E",
  "Financials": "#1B2A4A",
  "Consumer": "#E8634A",
  "Industrials": "#7A8B6E",
  "Healthcare": "#5B8C5A",
  "AI / Semiconductors": "#4ECDC4",
  "Communication Services": "#9B59B6",
  "Real Estate": "#C49A6C",
  "Utilities": "#6C8EBF",
  "Materials": "#A0785A",
  "Energy": "#D4A843",
  "ETF / Fund": "#3498DB",
  "Fixed Income": "#8892A0",
  "Defense": "#2C3E50",
  "Other / Unclassified": "#BDC3C7",
};

export function getSectorColor(sector: string): string {
  return SECTOR_COLORS[sector] || "#BDC3C7";
}

export const EVENT_CATEGORY_COLORS: Record<string, string> = {
  "Market": "#2A7F8E",
  "AI / Tech": "#4ECDC4",
  "Trade Deal": "#D4A843",
  "Defense": "#2C3E50",
  "Fed": "#1B2A4A",
  "War / Geopolitics": "#E8634A",
  "Legal / SCOTUS": "#9B59B6",
  "Trade Policy": "#C49A6C",
};

export function getEventColor(category: string): string {
  return EVENT_CATEGORY_COLORS[category] || "#8892A0";
}

export const EVENT_ICONS: Record<string, string> = {
  "trending-up": "\u2197",
  "trending-down": "\u2198",
  "cpu": "\u2699",
  "handshake": "\uD83E\uDD1D",
  "shield": "\uD83D\uDEE1",
  "landmark": "\uD83C\uDFDB",
  "globe": "\uD83C\uDF10",
  "gavel": "\u2696",
  "alert-triangle": "\u26A0",
  "search": "\uD83D\uDD0D",
};
