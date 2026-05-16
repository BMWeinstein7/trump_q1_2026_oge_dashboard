export interface Transaction {
  id: number;
  company: string;
  securityType: string;
  sector: string;
  tags: string;
  type: "Buy" | "Sell";
  date: string;
  range: string;
  low: number;
  high: number;
  mid: number;
  over5m: boolean;
  page: number;
}

export interface SectorSummary {
  sector: string;
  count: number;
  totalLow: number;
  totalHigh: number;
  totalMid: number;
  buys: number;
  sells: number;
}

export interface TopHolding {
  company: string;
  count: number;
  totalMid: number;
  totalLow: number;
  totalHigh: number;
  sector: string;
  buys: number;
  sells: number;
}

export interface LargeTrade extends Transaction {}

export interface SecurityTypeSummary {
  securityType: string;
  count: number;
  totalMid: number;
}

export interface BuySellSummary {
  buys: number;
  sells: number;
  buyVolumeMid: number;
  sellVolumeMid: number;
}

export interface DashboardData {
  transactions: Transaction[];
  sectorSummary: SectorSummary[];
  topHoldings: TopHolding[];
  largeTrades: LargeTrade[];
  securityTypes: SecurityTypeSummary[];
  buySellSummary: BuySellSummary;
  meta: {
    totalTransactions: number;
    totalCompanies: number;
    totalSectors: number;
    filingDate: string;
    reportingPeriod: string;
    sourceUrl: string;
  };
}

export type SortDirection = "asc" | "desc";
export type SortField = keyof Transaction;
