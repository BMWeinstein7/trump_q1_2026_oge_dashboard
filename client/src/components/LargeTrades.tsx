/*
 * Civic Ledger — Large Trades (>$5M)
 * Clickable cards open drill-down for the company.
 */
import { formatFullCurrency, formatDate, getSectorColor } from "@/lib/format";
import type { LargeTrade } from "@/lib/types";
import { AlertTriangle } from "lucide-react";

interface Props {
  trades: LargeTrade[];
  onCompanyClick: (company: string) => void;
}

export default function LargeTradesSection({ trades, onCompanyClick }: Props) {
  if (trades.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-lg p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-1">
        <div className="bg-[#D4A843]/10 text-[#D4A843] p-2.5 rounded-md">
          <AlertTriangle size={20} strokeWidth={2.5} />
        </div>
        <div>
          <h3
            className="text-xl font-bold"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Trades Exceeding $5 Million
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            Transactions where the lower bound of the disclosed range exceeds $5,000,001. Click to explore.
          </p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 mt-6">
        {trades.map((t) => (
          <button
            key={t.id}
            onClick={() => onCompanyClick(t.company)}
            className="text-left border-2 border-[#D4A843]/25 rounded-lg p-5 bg-gradient-to-br from-[#D4A843]/[0.03] to-transparent card-lift hover:border-[#D4A843]/50 transition-all w-full"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-bold text-lg leading-snug text-[#2A7F8E] hover:text-[#1B2A4A] transition-colors" style={{ fontFamily: "var(--font-serif)" }}>
                  {t.company}
                </p>
                <span
                  className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-sm text-white mt-1.5"
                  style={{ backgroundColor: getSectorColor(t.sector) }}
                >
                  {t.sector}
                </span>
              </div>
              <span
                className={`text-sm font-bold px-3 py-1 rounded-md ${
                  t.type === "Buy"
                    ? "bg-[#5B8C5A]/12 text-[#5B8C5A]"
                    : "bg-[#E8634A]/12 text-[#E8634A]"
                }`}
              >
                {t.type}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground text-[10px] uppercase tracking-[0.12em] font-semibold">Security Type</p>
                <p className="font-medium mt-0.5">{t.securityType}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-[10px] uppercase tracking-[0.12em] font-semibold">Date</p>
                <p className="font-medium tabular-nums mt-0.5">{formatDate(t.date)}</p>
              </div>
              <div className="col-span-2 mt-1">
                <p className="text-muted-foreground text-[10px] uppercase tracking-[0.12em] font-semibold">Disclosed Range</p>
                <p className="font-bold text-base tabular-nums mt-0.5" style={{ color: "#D4A843" }}>{t.range}</p>
              </div>
              <div className="col-span-2 pt-2 border-t border-border/40">
                <p className="text-xs text-muted-foreground tabular-nums">
                  Low: {formatFullCurrency(t.low)} — High: {formatFullCurrency(t.high)}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
