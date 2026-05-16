import { useState, useMemo, useCallback } from "react";
import type {
  DashboardData,
  Transaction,
  SortField,
  SortDirection,
  CompanyDetail,
  PolicyEvent,
} from "@/lib/types";
import rawData from "@/data/transactions.json";

// Cast the JSON data directly — schema now matches interfaces
const data = rawData as unknown as DashboardData;

function daysDiff(a: string, b: string): number {
  return Math.abs(
    (new Date(a + "T00:00:00").getTime() - new Date(b + "T00:00:00").getTime()) / 86400000
  );
}

function findNearbyEvents(
  trades: Transaction[],
  events: PolicyEvent[],
  windowDays = 5
): PolicyEvent[] {
  const tradeDates = Array.from(
    new Set(trades.map((t) => t.date).filter(Boolean))
  );
  const matched: PolicyEvent[] = [];
  const seen = new Set<string>();
  for (const ev of events) {
    if (!ev.date) continue;
    const key = ev.date + "|" + ev.title;
    if (seen.has(key)) continue;
    for (const td of tradeDates) {
      if (daysDiff(ev.date, td) <= windowDays) {
        matched.push(ev);
        seen.add(key);
        break;
      }
    }
  }
  return matched.sort((a, b) => a.date.localeCompare(b.date));
}

export function useTransactionData() {
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [securityTypeFilter, setSecurityTypeFilter] = useState<string>("all");
  const [over5mOnly, setOver5mOnly] = useState(false);
  const [sortField, setSortField] = useState<SortField>("id");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [page, setPage] = useState(1);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const pageSize = 50;

  const filtered = useMemo(() => {
    let result = data.transactions;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.company.toLowerCase().includes(q) ||
          t.sector.toLowerCase().includes(q) ||
          (t.tags && t.tags.toLowerCase().includes(q))
      );
    }
    if (sectorFilter !== "all") {
      result = result.filter((t) => t.sector === sectorFilter);
    }
    if (typeFilter !== "all") {
      result = result.filter((t) => t.type === typeFilter);
    }
    if (securityTypeFilter !== "all") {
      result = result.filter((t) => t.securityType === securityTypeFilter);
    }
    if (over5mOnly) {
      result = result.filter((t) => t.over5m);
    }
    return result;
  }, [search, sectorFilter, typeFilter, securityTypeFilter, over5mOnly]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }
      const aStr = String(aVal ?? "");
      const bStr = String(bVal ?? "");
      return sortDir === "asc"
        ? aStr.localeCompare(bStr)
        : bStr.localeCompare(aStr);
    });
    return arr;
  }, [filtered, sortField, sortDir]);

  const totalPages = Math.ceil(sorted.length / pageSize);
  const paged = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page]
  );

  const companyDetail = useMemo<CompanyDetail | null>(() => {
    if (!selectedCompany) return null;
    const trades = data.transactions.filter(
      (t) => t.company === selectedCompany
    );
    if (trades.length === 0) return null;
    const buys = trades.filter((t) => t.type === "Buy");
    const sells = trades.filter((t) => t.type === "Sell");
    const dates = trades
      .map((t) => t.date)
      .filter(Boolean)
      .sort();
    const nearbyEvents = findNearbyEvents(trades, data.events, 5);
    return {
      company: selectedCompany,
      sector: trades[0].sector,
      trades,
      totalBuys: buys.length,
      totalSells: sells.length,
      totalBuyVolume: buys.reduce((s, t) => s + t.mid, 0),
      totalSellVolume: sells.reduce((s, t) => s + t.mid, 0),
      netVolume:
        buys.reduce((s, t) => s + t.mid, 0) -
        sells.reduce((s, t) => s + t.mid, 0),
      dateRange: {
        first: dates[0] || "",
        last: dates[dates.length - 1] || "",
      },
      nearbyEvents,
    };
  }, [selectedCompany]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setPage(1);
  }

  function resetFilters() {
    setSearch("");
    setSectorFilter("all");
    setTypeFilter("all");
    setSecurityTypeFilter("all");
    setOver5mOnly(false);
    setPage(1);
  }

  const openCompany = useCallback((company: string) => {
    setSelectedCompany(company);
  }, []);

  const closeCompany = useCallback(() => {
    setSelectedCompany(null);
  }, []);

  return {
    data,
    filtered,
    sorted,
    paged,
    page,
    setPage,
    totalPages,
    pageSize,
    search,
    setSearch: (v: string) => {
      setSearch(v);
      setPage(1);
    },
    sectorFilter,
    setSectorFilter: (v: string) => {
      setSectorFilter(v);
      setPage(1);
    },
    typeFilter,
    setTypeFilter: (v: string) => {
      setTypeFilter(v);
      setPage(1);
    },
    securityTypeFilter,
    setSecurityTypeFilter: (v: string) => {
      setSecurityTypeFilter(v);
      setPage(1);
    },
    over5mOnly,
    setOver5mOnly: (v: boolean) => {
      setOver5mOnly(v);
      setPage(1);
    },
    sortField,
    sortDir,
    toggleSort,
    resetFilters,
    selectedCompany,
    companyDetail,
    openCompany,
    closeCompany,
  };
}
