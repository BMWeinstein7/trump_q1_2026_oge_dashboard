/*
 * Civic Ledger Design — Sector Volume Chart
 * Horizontal bar chart showing estimated mid-range volume by sector.
 */
import { formatCurrency, getSectorColor } from "@/lib/format";
import type { SectorSummary } from "@/lib/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface Props {
  sectors: SectorSummary[];
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as SectorSummary;
  return (
    <div className="bg-card border border-border rounded-lg p-3.5 shadow-lg text-sm">
      <p className="font-bold mb-1.5" style={{ fontFamily: "var(--font-serif)" }}>
        {d.sector}
      </p>
      <div className="space-y-1">
        <p>
          <span className="text-muted-foreground">Transactions:</span>{" "}
          <span className="font-semibold tabular-nums">{d.count}</span>
        </p>
        <p>
          <span className="text-muted-foreground">Est. Volume:</span>{" "}
          <span className="font-semibold tabular-nums">{formatCurrency(d.totalMid)}</span>
        </p>
        <p className="pt-1 border-t border-border/50">
          <span className="text-[#5B8C5A] font-medium">Buys: {d.buys}</span>
          <span className="mx-2 text-border">|</span>
          <span className="text-[#E8634A] font-medium">Sells: {d.sells}</span>
        </p>
      </div>
    </div>
  );
}

export default function SectorChart({ sectors }: Props) {
  const sorted = [...sectors].sort((a, b) => b.totalMid - a.totalMid);

  return (
    <div className="bg-card border border-border rounded-lg p-6 lg:p-8">
      <h3
        className="text-xl font-bold mb-1"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        Transaction Volume by Sector
      </h3>
      <p className="text-sm text-muted-foreground mb-6">
        Estimated mid-range disclosed value across all buy and sell transactions
      </p>
      <div className="w-full" style={{ height: Math.max(400, sorted.length * 36) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sorted} layout="vertical" margin={{ left: 10, right: 30, top: 0, bottom: 0 }}>
            <XAxis
              type="number"
              tickFormatter={(v: number) => formatCurrency(v)}
              tick={{ fontSize: 11, fill: "#8892A0" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="sector"
              width={160}
              tick={{ fontSize: 12, fill: "#1B2A4A", fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(42,127,142,0.05)" }} />
            <Bar dataKey="totalMid" radius={[0, 4, 4, 0]} barSize={22}>
              {sorted.map((entry) => (
                <Cell key={entry.sector} fill={getSectorColor(entry.sector)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-[11px] text-muted-foreground mt-5 italic">
        Source: OGE Form 278-T filed 2026-05-08. Values represent midpoint of disclosed ranges.
      </p>
    </div>
  );
}
