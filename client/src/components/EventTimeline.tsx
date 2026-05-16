/*
 * Civic Ledger — Policy & Market Event Timeline
 * Shows major Q1 2026 events alongside daily trade volume.
 * Events are color-coded by category with contextual descriptions.
 */
import { useMemo, useState } from "react";
import type { Transaction, PolicyEvent } from "@/lib/types";
import { formatCurrency, formatDate, getEventColor } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  Cpu,
  Shield,
  Landmark,
  Globe,
  Scale,
  AlertTriangle,
  Search as SearchIcon,
  Handshake,
  ChevronDown,
  ChevronUp,
  Calendar,
} from "lucide-react";

interface Props {
  transactions: Transaction[];
  events: PolicyEvent[];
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

interface DayData {
  date: string;
  buys: number;
  sells: number;
  totalMid: number;
  events: PolicyEvent[];
}

export default function EventTimeline({ transactions, events }: Props) {
  const [expanded, setExpanded] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = useMemo(() => {
    const cats = new Set(events.map((e) => e.category));
    return ["all", ...Array.from(cats).sort()];
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === "all") return events;
    return events.filter((e) => e.category === selectedCategory);
  }, [events, selectedCategory]);

  // Build daily trade volume data
  const dailyData = useMemo(() => {
    const byDate: Record<string, { buys: number; sells: number; totalMid: number }> = {};
    transactions.forEach((t) => {
      if (!t.date) return;
      if (!byDate[t.date]) byDate[t.date] = { buys: 0, sells: 0, totalMid: 0 };
      if (t.type === "Buy") byDate[t.date].buys++;
      else byDate[t.date].sells++;
      byDate[t.date].totalMid += t.mid;
    });
    return byDate;
  }, [transactions]);

  // Merge events with nearby trade data
  const timelineItems = useMemo<DayData[]>(() => {
    const eventDates = new Set(filteredEvents.map((e) => e.date));
    const allDates = Array.from(eventDates).sort();
    return allDates.map((date) => {
      const dayTrades = dailyData[date] || { buys: 0, sells: 0, totalMid: 0 };
      const dayEvents = filteredEvents.filter((e) => e.date === date);
      return { date, ...dayTrades, events: dayEvents };
    });
  }, [filteredEvents, dailyData]);

  const maxVolume = useMemo(() => {
    return Math.max(...Object.values(dailyData).map((d) => d.buys + d.sells), 1);
  }, [dailyData]);

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-6 lg:p-8 pb-4 flex items-center justify-between text-left group"
      >
        <div className="flex items-center gap-3">
          <div className="bg-[#E8634A]/10 text-[#E8634A] p-2.5 rounded-md">
            <Calendar size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h3
              className="text-xl font-bold"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Policy & Market Context Timeline
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              {events.length} major events during Q1 2026 mapped against trade activity
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp size={20} className="text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown size={20} className="text-muted-foreground shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="px-6 lg:px-8 pb-6 lg:pb-8">
          {/* Category filter pills */}
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all ${
                  selectedCategory === cat
                    ? "border-foreground/30 bg-foreground/8 text-foreground"
                    : "border-border text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                }`}
                style={
                  selectedCategory === cat && cat !== "all"
                    ? { borderColor: getEventColor(cat), color: getEventColor(cat), backgroundColor: `${getEventColor(cat)}10` }
                    : undefined
                }
              >
                {cat === "all" ? "All Categories" : cat}
              </button>
            ))}
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[19px] top-0 bottom-0 w-px bg-border" />

            <div className="space-y-0">
              {timelineItems.map((item, idx) => (
                <div key={item.date} className="relative flex gap-4 group">
                  {/* Dot */}
                  <div className="relative z-10 shrink-0 mt-1">
                    <div
                      className="w-[10px] h-[10px] rounded-full border-2 border-card"
                      style={{
                        backgroundColor: item.events.length > 0
                          ? getEventColor(item.events[0].category)
                          : "#BDC3C7",
                        marginLeft: "14px",
                      }}
                    />
                  </div>

                  {/* Content */}
                  <div className={`flex-1 min-w-0 pb-5 ${idx === timelineItems.length - 1 ? "pb-0" : ""}`}>
                    {/* Date + trade activity bar */}
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-bold tabular-nums whitespace-nowrap" style={{ minWidth: "80px" }}>
                        {formatDate(item.date)}
                      </span>
                      {(item.buys > 0 || item.sells > 0) && (
                        <div className="flex items-center gap-2 flex-1">
                          <div className="flex h-2 flex-1 max-w-[200px] rounded-full overflow-hidden bg-muted">
                            <div
                              className="h-full bg-[#5B8C5A]"
                              style={{ width: `${(item.buys / maxVolume) * 100}%` }}
                            />
                            <div
                              className="h-full bg-[#E8634A]"
                              style={{ width: `${(item.sells / maxVolume) * 100}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-muted-foreground tabular-nums whitespace-nowrap">
                            {item.buys + item.sells} trades · {formatCurrency(item.totalMid)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Events */}
                    {item.events.map((ev, evIdx) => {
                      const IconComp = ICON_MAP[ev.icon] || Globe;
                      return (
                        <div
                          key={evIdx}
                          className="ml-0 p-3.5 rounded-md border border-border bg-secondary/20 hover:bg-secondary/40 transition-colors mb-2"
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className="p-1.5 rounded-md shrink-0"
                              style={{
                                backgroundColor: `${getEventColor(ev.category)}12`,
                                color: getEventColor(ev.category),
                              }}
                            >
                              <IconComp size={16} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-bold">{ev.title}</span>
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
                              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                {ev.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 pt-4 border-t border-border flex items-center gap-5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1.5 rounded-full bg-[#5B8C5A] inline-block" /> Buys
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1.5 rounded-full bg-[#E8634A] inline-block" /> Sells
            </span>
            <span className="italic">
              Events within 5 days of trades are highlighted in company drill-downs
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
