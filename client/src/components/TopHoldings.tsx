/*
 * Civic Ledger — Top Holdings Table
 * Clickable company names open the drill-down modal.
 */
import { formatCurrency, getSectorColor } from "@/lib/format";
import type { TopHolding } from "@/lib/types";

interface Props {
  holdings: TopHolding[];
  onCompanyClick: (company: string) => void;
}

export default function TopHoldings({ holdings, onCompanyClick }: Props) {
  const top20 = holdings.slice(0, 20);
  const maxVol = top20.length > 0 ? top20[0].totalMid : 1;

  return (
    <div className="bg-card border border-border rounded-lg p-6 lg:p-8">
      <h3
        className="text-xl font-bold mb-1"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        Top 20 Holdings by Disclosed Range
      </h3>
      <p className="text-sm text-muted-foreground mb-6">
        Companies with the highest estimated total transaction volume. Click any name to see all trades.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-[#2A7F8E]/20">
              {["#", "Company", "Sector", "Trades", "Buys", "Sells", "Est. Volume"].map((h, i) => (
                <th
                  key={h}
                  className={`py-2.5 pr-3 font-semibold text-[10px] uppercase tracking-[0.12em] text-muted-foreground ${
                    i >= 3 ? "text-right" : "text-left"
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {top20.map((h, i) => (
              <tr
                key={h.company}
                className={`border-b border-border/30 row-hover hover:bg-[#2A7F8E]/[0.04] ${
                  i % 2 === 1 ? "bg-muted/20" : ""
                }`}
              >
                <td className="py-3 pr-3 tabular-nums text-muted-foreground font-medium w-8">{i + 1}</td>
                <td className="py-3 pr-3 max-w-[220px]">
                  <button
                    onClick={() => onCompanyClick(h.company)}
                    className="font-semibold text-left text-[#2A7F8E] hover:text-[#1B2A4A] hover:underline underline-offset-2 transition-colors truncate block max-w-full"
                    title={`View all trades for ${h.company}`}
                  >
                    {h.company}
                  </button>
                </td>
                <td className="py-3 pr-3">
                  <span
                    className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-sm text-white whitespace-nowrap"
                    style={{ backgroundColor: getSectorColor(h.sector) }}
                  >
                    {h.sector}
                  </span>
                </td>
                <td className="py-3 pr-3 text-right tabular-nums">{h.count}</td>
                <td className="py-3 pr-3 text-right tabular-nums text-[#5B8C5A] font-medium">{h.buys}</td>
                <td className="py-3 pr-3 text-right tabular-nums text-[#E8634A] font-medium">{h.sells}</td>
                <td className="py-3 text-right w-48">
                  <div className="flex items-center justify-end gap-2">
                    <div className="flex-1 max-w-[100px] h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(3, (h.totalMid / maxVol) * 100)}%`,
                          backgroundColor: getSectorColor(h.sector),
                          opacity: 0.7,
                        }}
                      />
                    </div>
                    <span className="tabular-nums font-semibold whitespace-nowrap">
                      {formatCurrency(h.totalMid)}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
