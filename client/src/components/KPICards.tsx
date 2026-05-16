/*
 * Civic Ledger — KPI Summary Cards
 * Stagger animation, card-lift hover. Click cards to scroll to relevant section.
 */
import { formatCurrency } from "@/lib/format";
import type { DashboardData } from "@/lib/types";
import { FileText, Building2, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";

interface Props {
  data: DashboardData;
  onLargeTradesClick?: () => void;
}

export default function KPICards({ data, onLargeTradesClick }: Props) {
  const { meta, buySellSummary, largeTrades } = data;
  if (!meta || !buySellSummary) return null;
  const cards = [
    {
      label: "Total Transactions",
      value: meta.totalTransactions.toLocaleString(),
      sub: `${meta.reportingPeriod}`,
      icon: FileText,
      color: "#2A7F8E",
      href: "#database",
    },
    {
      label: "Companies Traded",
      value: meta.totalCompanies.toLocaleString(),
      sub: `Across ${meta.totalSectors} sectors`,
      icon: Building2,
      color: "#1B2A4A",
      href: "#sectors",
    },
    {
      label: "Total Buy Volume (est.)",
      value: formatCurrency(buySellSummary.buyVolumeMid),
      sub: `${buySellSummary.buys.toLocaleString()} purchases`,
      icon: TrendingUp,
      color: "#5B8C5A",
      href: "#database",
    },
    {
      label: "Total Sell Volume (est.)",
      value: formatCurrency(buySellSummary.sellVolumeMid),
      sub: `${buySellSummary.sells.toLocaleString()} sales`,
      icon: TrendingDown,
      color: "#E8634A",
      href: "#database",
    },
    {
      label: "Trades Over $5M",
      value: largeTrades.length.toString(),
      sub: "Largest disclosed positions",
      icon: AlertTriangle,
      color: "#D4A843",
      href: "#large-trades",
      onClick: onLargeTradesClick,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 stagger-children">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <a
            key={c.label}
            href={c.href}
            onClick={c.onClick}
            className="bg-card border border-border rounded-lg p-5 flex flex-col gap-3 card-lift no-underline text-inherit group"
          >
            <div className="flex items-center gap-2.5">
              <div
                className="p-2 rounded-md transition-transform group-hover:scale-110"
                style={{ backgroundColor: `${c.color}12`, color: c.color }}
              >
                <Icon size={18} strokeWidth={2} />
              </div>
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.12em] leading-tight">
                {c.label}
              </span>
            </div>
            <p
              className="text-2xl lg:text-[1.75rem] font-bold tabular-nums leading-none"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {c.value}
            </p>
            <p className="text-xs text-muted-foreground">{c.sub}</p>
          </a>
        );
      })}
    </div>
  );
}
