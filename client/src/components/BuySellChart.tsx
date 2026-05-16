/*
 * Civic Ledger Design — Buy/Sell Breakdown
 * Donut chart showing buy vs sell transaction count and volume.
 */
import { formatCurrency } from "@/lib/format";
import type { BuySellSummary } from "@/lib/types";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface Props {
  summary: BuySellSummary;
}

const COLORS = { Buy: "#5B8C5A", Sell: "#E8634A" };

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-sm">
      <p className="font-bold">{d.name}</p>
      <p className="tabular-nums">{d.value.toLocaleString()} transactions</p>
      <p className="tabular-nums">{formatCurrency(d.volume)} est. volume</p>
    </div>
  );
}

export default function BuySellChart({ summary }: Props) {
  const chartData = [
    { name: "Buy", value: summary.buys, volume: summary.buyVolumeMid },
    { name: "Sell", value: summary.sells, volume: summary.sellVolumeMid },
  ];
  const total = summary.buys + summary.sells;

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3
        className="text-lg font-bold mb-1"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        Buy vs. Sell
      </h3>
      <p className="text-xs text-muted-foreground mb-4">
        Transaction count and estimated volume
      </p>
      <div className="flex items-center gap-5">
        <div className="w-36 h-36 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={42}
                outerRadius={65}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={COLORS[entry.name as keyof typeof COLORS]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-lg font-bold tabular-nums" style={{ fontFamily: "var(--font-serif)" }}>
              {total.toLocaleString()}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#5B8C5A]" />
            <div>
              <p className="font-bold text-sm text-[#5B8C5A]">
                {summary.buys.toLocaleString()} Buys
              </p>
              <p className="text-[11px] text-muted-foreground tabular-nums">
                {formatCurrency(summary.buyVolumeMid)} est.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#E8634A]" />
            <div>
              <p className="font-bold text-sm text-[#E8634A]">
                {summary.sells.toLocaleString()} Sells
              </p>
              <p className="text-[11px] text-muted-foreground tabular-nums">
                {formatCurrency(summary.sellVolumeMid)} est.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
