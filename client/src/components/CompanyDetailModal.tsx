/*
 * Civic Ledger — Company Detail Drill-Down Modal
 * Shows all trades for a company, buy/sell breakdown, nearby policy events, and source links.
 */
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatFullCurrency, formatDate, formatDateShort, getSectorColor, getEventColor } from "@/lib/format";
import type { CompanyDetail } from "@/lib/types";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  FileText,
  ExternalLink,
  ArrowUpRight,
  ArrowDownRight,
  Landmark,
  Globe,
  Shield,
  Cpu,
  Scale,
  AlertTriangle,
  Search as SearchIcon,
  Handshake,
} from "lucide-react";

interface Props {
  detail: CompanyDetail | null;
  open: boolean;
  onClose: () => void;
  sourceUrl: string;
}

const ICON_MAP: Record<string, React.ElementType> = {
  "trending-up": TrendingUp,
  "trending-down": TrendingDown,
  "cpu": Cpu,
  "handshake": Handshake,
  "shield": Shield,
  "landmark": Landmark,
  "globe": Globe,
  "gavel": Scale,
  "alert-triangle": AlertTriangle,
  "search": SearchIcon,
};

export default function CompanyDetailModal({ detail, open, onClose, sourceUrl }: Props) {
  if (!detail) return null;

  const netDirection = detail.netVolume >= 0 ? "net-buy" : "net-sell";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] p-0 gap-0 overflow-hidden">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-border bg-gradient-to-r from-card to-secondary/30">
          <DialogHeader>
            <div className="flex items-start justify-between gap-4 pr-8">
              <div className="min-w-0 flex-1">
                <DialogTitle
                  className="text-xl font-bold leading-snug truncate"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {detail.company}
                </DialogTitle>
                <DialogDescription className="mt-1.5 flex items-center gap-2 flex-wrap">
                  <span
                    className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-sm text-white"
                    style={{ backgroundColor: getSectorColor(detail.sector) }}
                  >
                    {detail.sector}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {detail.trades.length} transaction{detail.trades.length !== 1 ? "s" : ""}
                  </span>
                  {detail.dateRange.first && (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar size={11} />
                      {formatDateShort(detail.dateRange.first)}
                      {detail.dateRange.last !== detail.dateRange.first && (
                        <> — {formatDateShort(detail.dateRange.last)}</>
                      )}
                    </span>
                  )}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* KPI Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            <div className="bg-[#5B8C5A]/8 border border-[#5B8C5A]/15 rounded-md p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5B8C5A]">Buys</p>
              <p className="text-lg font-bold tabular-nums text-[#5B8C5A]">{detail.totalBuys}</p>
              <p className="text-[11px] text-muted-foreground tabular-nums">{formatCurrency(detail.totalBuyVolume)}</p>
            </div>
            <div className="bg-[#E8634A]/8 border border-[#E8634A]/15 rounded-md p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E8634A]">Sells</p>
              <p className="text-lg font-bold tabular-nums text-[#E8634A]">{detail.totalSells}</p>
              <p className="text-[11px] text-muted-foreground tabular-nums">{formatCurrency(detail.totalSellVolume)}</p>
            </div>
            <div className={`border rounded-md p-3 ${
              netDirection === "net-buy"
                ? "bg-[#5B8C5A]/5 border-[#5B8C5A]/15"
                : "bg-[#E8634A]/5 border-[#E8634A]/15"
            }`}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Net Position</p>
              <p className={`text-lg font-bold tabular-nums flex items-center gap-1 ${
                netDirection === "net-buy" ? "text-[#5B8C5A]" : "text-[#E8634A]"
              }`}>
                {netDirection === "net-buy" ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {formatCurrency(Math.abs(detail.netVolume))}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {netDirection === "net-buy" ? "Net buyer" : "Net seller"}
              </p>
            </div>
            <div className="bg-secondary/50 border border-border rounded-md p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Total Volume</p>
              <p className="text-lg font-bold tabular-nums">{formatCurrency(detail.totalBuyVolume + detail.totalSellVolume)}</p>
              <p className="text-[11px] text-muted-foreground">Est. midpoint</p>
            </div>
          </div>
        </div>

        {/* Scrollable body */}
        <ScrollArea className="max-h-[calc(90vh-280px)]">
          <div className="p-6 space-y-6">
            {/* Nearby Policy Events */}
            {detail.nearbyEvents.length > 0 && (
              <div>
                <h4 className="text-sm font-bold uppercase tracking-[0.08em] text-muted-foreground mb-3 flex items-center gap-2">
                  <Globe size={14} />
                  Policy & Market Events Near Trade Dates
                </h4>
                <div className="space-y-2.5">
                  {detail.nearbyEvents.map((ev, i) => {
                    const IconComp = ICON_MAP[ev.icon] || Globe;
                    return (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-3 rounded-md border border-border bg-secondary/20 hover:bg-secondary/40 transition-colors"
                      >
                        <div
                          className="p-1.5 rounded-md shrink-0 mt-0.5"
                          style={{
                            backgroundColor: `${getEventColor(ev.category)}15`,
                            color: getEventColor(ev.category),
                          }}
                        >
                          <IconComp size={14} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold">{ev.title}</span>
                            <Badge
                              variant="outline"
                              className="text-[9px] px-1.5 py-0 h-4"
                              style={{
                                borderColor: getEventColor(ev.category),
                                color: getEventColor(ev.category),
                              }}
                            >
                              {ev.category}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                            {ev.description}
                          </p>
                          <p className="text-[10px] text-muted-foreground/70 mt-1 tabular-nums">
                            {formatDate(ev.date)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {detail.nearbyEvents.length > 0 && <Separator />}

            {/* Transaction List */}
            <div>
              <h4 className="text-sm font-bold uppercase tracking-[0.08em] text-muted-foreground mb-3 flex items-center gap-2">
                <FileText size={14} />
                All Transactions ({detail.trades.length})
              </h4>
              <div className="border border-border rounded-md overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-secondary/50 border-b border-border">
                      <th className="py-2 px-3 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Date</th>
                      <th className="py-2 px-3 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Type</th>
                      <th className="py-2 px-3 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Security</th>
                      <th className="py-2 px-3 text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Range</th>
                      <th className="py-2 px-3 text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Est.</th>
                      <th className="py-2 px-3 text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Src</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.trades.map((t, idx) => (
                      <tr
                        key={t.id}
                        className={`border-b border-border/30 ${idx % 2 === 1 ? "bg-muted/15" : ""}`}
                      >
                        <td className="py-2 px-3 tabular-nums text-xs whitespace-nowrap">{formatDateShort(t.date)}</td>
                        <td className="py-2 px-3">
                          <span className={`text-xs font-bold ${t.type === "Buy" ? "text-[#5B8C5A]" : "text-[#E8634A]"}`}>
                            {t.type}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-xs text-muted-foreground">{t.securityType}</td>
                        <td className="py-2 px-3 text-xs tabular-nums whitespace-nowrap">{t.range}</td>
                        <td className="py-2 px-3 text-right tabular-nums font-semibold text-xs">{formatCurrency(t.mid)}</td>
                        <td className="py-2 px-3 text-right">
                          <a
                            href={`${sourceUrl}#page=${t.page}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#2A7F8E] hover:underline text-xs inline-flex items-center gap-0.5"
                          >
                            p.{t.page} <ExternalLink size={9} />
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
