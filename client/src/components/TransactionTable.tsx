/*
 * Civic Ledger — Full Transaction Table
 * Sortable, filterable, paginated. Company names are clickable for drill-down.
 */
import { formatCurrency, formatDate, getSectorColor } from "@/lib/format";
import type { Transaction, SortField, SortDirection, DashboardData } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import { useCallback } from "react";

interface Props {
  data: DashboardData;
  paged: Transaction[];
  filtered: Transaction[];
  page: number;
  setPage: (p: number) => void;
  totalPages: number;
  pageSize: number;
  search: string;
  setSearch: (v: string) => void;
  sectorFilter: string;
  setSectorFilter: (v: string) => void;
  typeFilter: string;
  setTypeFilter: (v: string) => void;
  securityTypeFilter: string;
  setSecurityTypeFilter: (v: string) => void;
  over5mOnly: boolean;
  setOver5mOnly: (v: boolean) => void;
  sortField: SortField;
  sortDir: SortDirection;
  toggleSort: (field: SortField) => void;
  resetFilters: () => void;
  onCompanyClick: (company: string) => void;
}

function SortIcon({ field, current, dir }: { field: SortField; current: SortField; dir: SortDirection }) {
  if (field !== current) return <ArrowUpDown size={12} className="text-muted-foreground/40" />;
  return dir === "asc" ? (
    <ArrowUp size={12} className="text-[#2A7F8E]" />
  ) : (
    <ArrowDown size={12} className="text-[#2A7F8E]" />
  );
}

export default function TransactionTable(props: Props) {
  const {
    data,
    paged,
    filtered,
    page,
    setPage,
    totalPages,
    pageSize,
    search,
    setSearch,
    sectorFilter,
    setSectorFilter,
    typeFilter,
    setTypeFilter,
    securityTypeFilter,
    setSecurityTypeFilter,
    over5mOnly,
    setOver5mOnly,
    sortField,
    sortDir,
    toggleSort,
    resetFilters,
    onCompanyClick,
  } = props;

  const sectors = data.sectorSummary.map((s) => s.sector).sort();
  const secTypes = data.securityTypes.map((s) => s.securityType).sort();
  const hasFilters = search || sectorFilter !== "all" || typeFilter !== "all" || securityTypeFilter !== "all" || over5mOnly;

  const columns: { key: SortField; label: string; align?: string; minW?: string }[] = [
    { key: "id", label: "#", minW: "50px" },
    { key: "company", label: "Company", minW: "200px" },
    { key: "securityType", label: "Security", minW: "90px" },
    { key: "sector", label: "Sector", minW: "130px" },
    { key: "type", label: "Type", minW: "60px" },
    { key: "date", label: "Date", minW: "110px" },
    { key: "range", label: "Disclosed Range", minW: "180px" },
    { key: "mid", label: "Est. Value", align: "right", minW: "100px" },
  ];

  const handleExportCSV = useCallback(() => {
    const header = "Row,Company,Security Type,Sector,Type,Date,Disclosed Range,Est. Value (Mid),PDF Page\n";
    const rows = filtered.map((t) =>
      [
        t.id,
        `"${t.company.replace(/"/g, '""')}"`,
        t.securityType,
        t.sector,
        t.type,
        t.date,
        `"${t.range}"`,
        t.mid,
        t.page,
      ].join(",")
    );
    const blob = new Blob([header + rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trump_q1_2026_oge_transactions${hasFilters ? "_filtered" : ""}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filtered, hasFilters]);

  return (
    <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
      {/* Filters */}
      <div className="p-5 border-b border-border bg-card">
        <div className="flex flex-col lg:flex-row gap-3 items-start lg:items-end">
          <div className="flex-1 min-w-0">
            <Label className="text-[10px] text-muted-foreground uppercase tracking-[0.12em] mb-1.5 block font-semibold">
              Search
            </Label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Company name, sector, or tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
          </div>
          <div className="w-full lg:w-44">
            <Label className="text-[10px] text-muted-foreground uppercase tracking-[0.12em] mb-1.5 block font-semibold">
              Sector
            </Label>
            <Select value={sectorFilter} onValueChange={setSectorFilter}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sectors</SelectItem>
                {sectors.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full lg:w-32">
            <Label className="text-[10px] text-muted-foreground uppercase tracking-[0.12em] mb-1.5 block font-semibold">
              Type
            </Label>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Buy">Buy</SelectItem>
                <SelectItem value="Sell">Sell</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full lg:w-36">
            <Label className="text-[10px] text-muted-foreground uppercase tracking-[0.12em] mb-1.5 block font-semibold">
              Security
            </Label>
            <Select value={securityTypeFilter} onValueChange={setSecurityTypeFilter}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Securities</SelectItem>
                {secTypes.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 pt-1 lg:pt-0">
            <Switch id="over5m" checked={over5mOnly} onCheckedChange={setOver5mOnly} />
            <Label htmlFor="over5m" className="text-sm whitespace-nowrap font-medium">
              Over $5M only
            </Label>
          </div>
          {hasFilters && (
            <Button variant="outline" size="sm" onClick={resetFilters} className="h-9 gap-1.5">
              <X size={14} /> Clear
            </Button>
          )}
        </div>
        <div className="flex items-center justify-between mt-3">
          <p className="text-xs text-muted-foreground">
            Showing <strong className="text-foreground">{filtered.length.toLocaleString()}</strong> of{" "}
            {data.meta.totalTransactions.toLocaleString()} transactions
            <span className="hidden sm:inline text-muted-foreground/60 ml-2">
              — Click any company name to drill down
            </span>
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Download size={12} /> Export CSV
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="border-b-2 border-[#2A7F8E]/20 bg-[#F5F3EF]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-3 px-3 font-semibold text-[10px] uppercase tracking-[0.12em] text-muted-foreground cursor-pointer hover:text-foreground transition-colors select-none whitespace-nowrap ${
                    col.align === "right" ? "text-right" : "text-left"
                  }`}
                  style={{ minWidth: col.minW }}
                  onClick={() => toggleSort(col.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    <SortIcon field={col.key} current={sortField} dir={sortDir} />
                  </span>
                </th>
              ))}
              <th className="py-3 px-3 text-right font-semibold text-[10px] uppercase tracking-[0.12em] text-muted-foreground" style={{ minWidth: "60px" }}>
                Source
              </th>
            </tr>
          </thead>
          <tbody>
            {paged.map((t, idx) => (
              <tr
                key={t.id}
                className={`border-b border-border/30 row-hover hover:bg-[#2A7F8E]/[0.04] ${
                  idx % 2 === 1 ? "bg-muted/20" : ""
                }`}
              >
                <td className="py-2.5 px-3 tabular-nums text-muted-foreground text-xs">{t.id}</td>
                <td className="py-2.5 px-3 max-w-[240px]">
                  <button
                    onClick={() => onCompanyClick(t.company)}
                    className="font-medium text-left text-[#2A7F8E] hover:text-[#1B2A4A] hover:underline underline-offset-2 transition-colors truncate block max-w-full"
                    title={`View all trades for ${t.company}`}
                  >
                    {t.company}
                  </button>
                </td>
                <td className="py-2.5 px-3 text-xs text-muted-foreground">{t.securityType}</td>
                <td className="py-2.5 px-3">
                  <span
                    className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-sm text-white whitespace-nowrap"
                    style={{ backgroundColor: getSectorColor(t.sector) }}
                  >
                    {t.sector}
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  <span
                    className={`text-xs font-bold ${
                      t.type === "Buy" ? "text-[#5B8C5A]" : "text-[#E8634A]"
                    }`}
                  >
                    {t.type}
                  </span>
                </td>
                <td className="py-2.5 px-3 tabular-nums text-xs whitespace-nowrap">
                  {formatDate(t.date)}
                </td>
                <td className="py-2.5 px-3 tabular-nums text-xs whitespace-nowrap">{t.range}</td>
                <td className="py-2.5 px-3 text-right tabular-nums font-semibold whitespace-nowrap">
                  {formatCurrency(t.mid)}
                </td>
                <td className="py-2.5 px-3 text-right">
                  <a
                    href={`${data.meta.sourceUrl}#page=${t.page}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2A7F8E] hover:underline inline-flex items-center gap-0.5 text-xs"
                    title={`PDF page ${t.page}`}
                  >
                    p.{t.page}
                  </a>
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={9} className="py-16 text-center text-muted-foreground">
                  <p className="text-sm">No transactions match the current filters.</p>
                  <Button variant="outline" size="sm" onClick={resetFilters} className="mt-3 gap-1.5">
                    <X size={14} /> Clear all filters
                  </Button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-border bg-card">
          <p className="text-xs text-muted-foreground tabular-nums">
            Page <strong className="text-foreground">{page}</strong> of {totalPages} ({filtered.length.toLocaleString()} results)
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(1)}
              className="h-8 px-2.5 text-xs"
            >
              First
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft size={14} />
            </Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let p: number;
              if (totalPages <= 5) {
                p = i + 1;
              } else if (page <= 3) {
                p = i + 1;
              } else if (page >= totalPages - 2) {
                p = totalPages - 4 + i;
              } else {
                p = page - 2 + i;
              }
              return (
                <Button
                  key={p}
                  variant={p === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 p-0 text-xs ${p === page ? "bg-[#2A7F8E] hover:bg-[#2A7F8E]/90 border-[#2A7F8E]" : ""}`}
                >
                  {p}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="h-8 w-8 p-0"
            >
              <ChevronRight size={14} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage(totalPages)}
              className="h-8 px-2.5 text-xs"
            >
              Last
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
