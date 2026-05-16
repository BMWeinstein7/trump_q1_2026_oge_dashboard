/*
 * Civic Ledger Design — Home / Dashboard Page
 * Story-first layout: Hero → KPIs → Sector Chart → Buy/Sell + Security Type →
 * Event Timeline → Top Holdings → Large Trades → Full Table → Methodology
 * All cards and company names are clickable for drill-down.
 */
import { useTransactionData } from "@/hooks/useTransactionData";
import KPICards from "@/components/KPICards";
import SectorChart from "@/components/SectorChart";
import BuySellChart from "@/components/BuySellChart";
import SecurityTypeChart from "@/components/SecurityTypeChart";
import TopHoldings from "@/components/TopHoldings";
import LargeTradesSection from "@/components/LargeTrades";
import TransactionTable from "@/components/TransactionTable";
import EventTimeline from "@/components/EventTimeline";
import CompanyDetailModal from "@/components/CompanyDetailModal";
import { ExternalLink, ChevronDown, Shield } from "lucide-react";
import { useState, useCallback } from "react";

const HERO_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663244661162/Bi5bu2dNx4aKMs5AXnSoYJ/hero_civic_ledger-P8mEymX45gHFN4FyDeGfzY.webp";
const SECTOR_IMG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663244661162/Bi5bu2dNx4aKMs5AXnSoYJ/sector_illustration-hx5MFHouj3kPS4KPzdC7NE.webp";
const METHODOLOGY_BG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663244661162/Bi5bu2dNx4aKMs5AXnSoYJ/methodology_bg-jztifNozwswJYrdH5grABu.webp";

export default function Home() {
  const txData = useTransactionData();
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  // Sector click from chart → filter table and scroll to it
  const handleSectorClick = useCallback((sector: string) => {
    txData.setSectorFilter(sector);
    setTimeout(() => {
      document.getElementById("database")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, [txData]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border/60 shadow-sm">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-2.5">
            <div className="bg-[#2A7F8E] text-white p-1.5 rounded-md shadow-sm">
              <Shield size={16} strokeWidth={2.5} />
            </div>
            <span className="font-semibold text-sm tracking-tight" style={{ fontFamily: "var(--font-serif)" }}>
              OGE 278-T Disclosure Explorer
            </span>
          </div>
          <div className="flex items-center gap-5">
            {[
              { href: "#dashboard", label: "Dashboard" },
              { href: "#sectors", label: "Sectors" },
              { href: "#timeline", label: "Timeline" },
              { href: "#large-trades", label: "Large Trades" },
              { href: "#database", label: "Full Database" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-medium text-muted-foreground hover:text-[#2A7F8E] transition-colors hidden sm:block"
              >
                {link.label}
              </a>
            ))}
            <a
              href={txData.data.meta.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2A7F8E] hover:underline"
            >
              Source PDF <ExternalLink size={11} />
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-[0.15]"
          style={{ backgroundImage: `url(${HERO_IMG})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/75 to-background" />
        <div className="container relative py-16 lg:py-24 animate-fade-in-up">
          <div className="max-w-3xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#2A7F8E] mb-4">
              Financial Disclosure Analysis
            </p>
            <h1
              className="text-3xl sm:text-4xl lg:text-[3.25rem] font-bold leading-[1.1] mb-5"
              style={{ fontFamily: "var(--font-serif)", color: "#1B2A4A" }}
            >
              Trump Q1 2026 OGE
              <br />
              Form 278-T Transactions
            </h1>
            <p className="text-base lg:text-lg text-muted-foreground leading-relaxed max-w-2xl mb-7">
              A comprehensive, sortable database of{" "}
              <strong className="text-foreground">{txData.data.meta.totalTransactions.toLocaleString()}</strong>{" "}
              stock and bond transactions reported in the President's periodic transaction report,
              filed {txData.data.meta.filingDate} and covering{" "}
              <strong className="text-foreground">{txData.data.meta.reportingPeriod}</strong>.
              Every trade is categorized by company, security type, sector, and disclosed valuation range.
              Click any company name to explore its full trading history and nearby policy events.
            </p>
            <div className="flex flex-wrap gap-2.5 text-xs">
              {[
                { label: `${txData.data.meta.totalTransactions.toLocaleString()} Transactions`, color: "#2A7F8E" },
                { label: `${txData.data.meta.totalCompanies.toLocaleString()} Companies`, color: "#1B2A4A" },
                { label: `${txData.data.meta.totalSectors} Sectors`, color: "#5B8C5A" },
                { label: `${txData.data.events?.length || 0} Policy Events`, color: "#E8634A" },
                { label: `Filed ${txData.data.meta.filingDate}`, color: "#D4A843" },
              ].map((pill) => (
                <span
                  key={pill.label}
                  className="px-3 py-1.5 rounded-full font-semibold"
                  style={{
                    backgroundColor: `${pill.color}10`,
                    color: pill.color,
                    border: `1px solid ${pill.color}20`,
                  }}
                >
                  {pill.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="container flex flex-col gap-10 py-10">
        {/* KPI Cards */}
        <section id="dashboard">
          <KPICards data={txData.data} />
        </section>

        {/* Sector Analysis */}
        <section id="sectors" className="scroll-mt-20">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 min-w-0">
              <SectorChart sectors={txData.data.sectorSummary} onSectorClick={handleSectorClick} />
            </div>
            <div className="lg:w-80 flex flex-col gap-6">
              <BuySellChart summary={txData.data.buySellSummary} />
              <SecurityTypeChart types={txData.data.securityTypes} />
            </div>
          </div>
        </section>

        {/* Policy & Market Event Timeline */}
        <section id="timeline" className="scroll-mt-20">
          <EventTimeline
            transactions={txData.data.transactions}
            events={txData.data.events || []}
          />
        </section>

        {/* Sector illustration divider */}
        <div className="relative rounded-xl overflow-hidden h-48 lg:h-64 shadow-md">
          <img
            src={SECTOR_IMG}
            alt="Industry sectors illustration"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1B2A4A]/85 via-[#1B2A4A]/50 to-transparent flex items-center">
            <div className="pl-8 lg:pl-12">
              <h2
                className="text-2xl lg:text-3xl font-bold mb-2 text-white"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Explore the Data
              </h2>
              <p className="text-sm text-white/70 max-w-sm">
                Dive into the top holdings, largest positions, and the complete sortable transaction database below.
                Click any company name for a full drill-down.
              </p>
            </div>
          </div>
        </div>

        {/* Top Holdings */}
        <TopHoldings holdings={txData.data.topHoldings} onCompanyClick={txData.openCompany} />

        {/* Large Trades */}
        <section id="large-trades" className="scroll-mt-20">
          <LargeTradesSection trades={txData.data.largeTrades} onCompanyClick={txData.openCompany} />
        </section>

        {/* Full Transaction Database */}
        <section id="database" className="scroll-mt-20">
          <div className="mb-5">
            <h2
              className="text-2xl font-bold"
              style={{ fontFamily: "var(--font-serif)", color: "#1B2A4A" }}
            >
              Complete Transaction Database
            </h2>
            <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
              Search, filter, and sort all {txData.data.meta.totalTransactions.toLocaleString()} transactions.
              Click column headers to sort. Click any company name for a full drill-down with nearby policy events.
              Export filtered results as CSV.
            </p>
          </div>
          <TransactionTable
            data={txData.data}
            paged={txData.paged}
            filtered={txData.filtered}
            page={txData.page}
            setPage={txData.setPage}
            totalPages={txData.totalPages}
            pageSize={txData.pageSize}
            search={txData.search}
            setSearch={txData.setSearch}
            sectorFilter={txData.sectorFilter}
            setSectorFilter={txData.setSectorFilter}
            typeFilter={txData.typeFilter}
            setTypeFilter={txData.setTypeFilter}
            securityTypeFilter={txData.securityTypeFilter}
            setSecurityTypeFilter={txData.setSecurityTypeFilter}
            over5mOnly={txData.over5mOnly}
            setOver5mOnly={txData.setOver5mOnly}
            sortField={txData.sortField}
            sortDir={txData.sortDir}
            toggleSort={txData.toggleSort}
            resetFilters={txData.resetFilters}
            onCompanyClick={txData.openCompany}
          />
        </section>

        {/* Methodology */}
        <section className="relative rounded-xl overflow-hidden border border-border">
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: `url(${METHODOLOGY_BG})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div className="relative bg-card/95 p-6 lg:p-8">
            <button
              onClick={() => setMethodologyOpen(!methodologyOpen)}
              className="flex items-center gap-2 w-full text-left group"
            >
              <h3
                className="text-lg font-semibold"
                style={{ fontFamily: "var(--font-serif)", color: "#1B2A4A" }}
              >
                Methodology & Data Notes
              </h3>
              <ChevronDown
                size={18}
                className={`text-muted-foreground transition-transform duration-200 ${
                  methodologyOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {methodologyOpen && (
              <div className="mt-5 text-sm text-muted-foreground leading-relaxed space-y-4 max-w-3xl animate-fade-in-up">
                <p>
                  This database was constructed by extracting text from the official OGE Form 278-T
                  periodic transaction report (filed 2026-05-08) using coordinate-based PDF text
                  extraction. The source document is a scanned form with an OCR text layer, which
                  introduces occasional character-recognition artifacts in company names.
                </p>
                <p>
                  <strong className="text-foreground">Transaction type normalization:</strong> The
                  "Purchase" and "Sale" labels in the OCR layer frequently appear as variants
                  (e.g., "Purchose", "Salo", "DUrchOSO"). A pattern-matching pipeline normalizes
                  these to "Buy" or "Sell". Approximately 98% of rows were classified with high
                  confidence; the remainder were imputed based on surrounding-row context.
                </p>
                <p>
                  <strong className="text-foreground">Sector classification:</strong> Companies
                  were first classified using rule-based keyword matching (e.g., "NVIDIA" &rarr; AI /
                  Semiconductors). Remaining unclassified names were batch-classified using an LLM
                  with standard U.S. market sector knowledge.
                </p>
                <p>
                  <strong className="text-foreground">Valuation ranges:</strong> OGE Form 278-T
                  reports transactions in predefined ranges (e.g., "$1,001 - $15,000"). The
                  "estimated value" shown in charts uses the midpoint of each range. These are
                  not exact dollar amounts.
                </p>
                <p>
                  <strong className="text-foreground">Policy event timeline:</strong> Major Q1 2026
                  events (Fed decisions, trade deals, tariff actions, geopolitical developments,
                  SCOTUS rulings) were researched and mapped to trade dates. Events within 5 calendar
                  days of a company's trades are shown in the drill-down view.
                </p>
                <p>
                  <strong className="text-foreground">Source:</strong>{" "}
                  <a
                    href={txData.data.meta.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2A7F8E] hover:underline font-medium"
                  >
                    View original filing (PDF) &rarr;
                  </a>
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-6 bg-card/50">
        <div className="container py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Data extracted from public OGE Form 278-T filing. Not affiliated with or endorsed by
            any government agency.
          </p>
          <a
            href={txData.data.meta.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#2A7F8E] hover:underline"
          >
            View original filing <ExternalLink size={11} />
          </a>
        </div>
      </footer>

      {/* Company Drill-Down Modal */}
      <CompanyDetailModal
        detail={txData.companyDetail}
        open={!!txData.selectedCompany}
        onClose={txData.closeCompany}
        sourceUrl={txData.data.meta.sourceUrl}
      />
    </div>
  );
}
