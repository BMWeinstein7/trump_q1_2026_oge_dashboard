import { useState, useMemo } from "react";
import type { DashboardData, Transaction, SortField, SortDirection } from "@/lib/types";
import rawData from "@/data/transactions.json";

const data = rawData as unknown as DashboardData;

export function useTransactionData() {
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [securityTypeFilter, setSecurityTypeFilter] = useState<string>("all");
  const [over5mOnly, setOver5mOnly] = useState(false);
  const [sortField, setSortField] = useState<SortField>("id");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [page, setPage] = useState(1);
  const pageSize = 50;

  const filtered = useMemo(() => {
    let result = data.transactions as Transaction[];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.company.toLowerCase().includes(q) ||
          t.sector.toLowerCase().includes(q) ||
          t.tags?.toLowerCase().includes(q)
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
      return sortDir === "asc" ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
    });
    return arr;
  }, [filtered, sortField, sortDir]);

  const totalPages = Math.ceil(sorted.length / pageSize);
  const paged = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page]
  );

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
    setSearch: (v: string) => { setSearch(v); setPage(1); },
    sectorFilter,
    setSectorFilter: (v: string) => { setSectorFilter(v); setPage(1); },
    typeFilter,
    setTypeFilter: (v: string) => { setTypeFilter(v); setPage(1); },
    securityTypeFilter,
    setSecurityTypeFilter: (v: string) => { setSecurityTypeFilter(v); setPage(1); },
    over5mOnly,
    setOver5mOnly: (v: boolean) => { setOver5mOnly(v); setPage(1); },
    sortField,
    sortDir,
    toggleSort,
    resetFilters,
  };
}
