/*
 * Civic Ledger Design — Security Type Breakdown
 * Horizontal stacked bar showing Stock, ETF, Bond, etc. counts.
 */
import { formatCurrency } from "@/lib/format";
import type { SecurityTypeSummary } from "@/lib/types";

interface Props {
  types: SecurityTypeSummary[];
}

const TYPE_COLORS: Record<string, string> = {
  Stock: "#2A7F8E",
  Security: "#1B2A4A",
  "REIT / Equity": "#C49A6C",
  "ETF/Fund": "#3498DB",
  "Bond/Note": "#8892A0",
  "Money Market Fund": "#6C8EBF",
};

export default function SecurityTypeChart({ types }: Props) {
  const total = types.reduce((s, t) => s + t.count, 0);

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3
        className="text-lg font-bold mb-1"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        Security Types
      </h3>
      <p className="text-xs text-muted-foreground mb-5">
        Distribution across security classifications
      </p>

      {/* Stacked bar */}
      <div className="flex h-5 rounded-full overflow-hidden mb-5 shadow-inner">
        {types.map((t) => (
          <div
            key={t.securityType}
            style={{
              width: `${Math.max(1, (t.count / total) * 100)}%`,
              backgroundColor: TYPE_COLORS[t.securityType] || "#BDC3C7",
            }}
            title={`${t.securityType}: ${t.count}`}
            className="transition-opacity hover:opacity-80"
          />
        ))}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-3">
        {types.map((t) => (
          <div key={t.securityType} className="flex items-start gap-2">
            <div
              className="w-2.5 h-2.5 rounded-sm shrink-0 mt-1"
              style={{ backgroundColor: TYPE_COLORS[t.securityType] || "#BDC3C7" }}
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{t.securityType}</p>
              <p className="text-[11px] text-muted-foreground tabular-nums">
                {t.count.toLocaleString()} ({((t.count / total) * 100).toFixed(1)}%)
              </p>
              <p className="text-[11px] text-muted-foreground tabular-nums">
                {formatCurrency(t.totalMid)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
