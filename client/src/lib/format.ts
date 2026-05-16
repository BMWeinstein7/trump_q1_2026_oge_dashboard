export function formatCurrency(value: number): string {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toLocaleString()}`;
}

export function formatFullCurrency(value: number): string {
  return `$${value.toLocaleString()}`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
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
